'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import TurnstileWidget from '@/components/TurnstileWidget';
import PregradeCustomerBriefing from './PregradeCustomerBriefing';
import PregradeCustomerConfirm from './PregradeCustomerConfirm';
import PregradeCustomerFrame from './PregradeCustomerFrame';
import PregradeCustomerLegal from './PregradeCustomerLegal';
import PregradeCustomerList from './PregradeCustomerList';
import PregradeCustomerPay from './PregradeCustomerPay';
import PregradeCustomerReceipt from './PregradeCustomerReceipt';
import PregradeCustomerSheet from './PregradeCustomerSheet';
import PregradeCustomerSignature from './PregradeCustomerSignature';
import PregradeCustomerTermsModal from './PregradeCustomerTermsModal';
import {
  clearGuideAck,
  fetchPublicPregrade,
  readPregradeSession,
  submitPublicPregrade,
  verifyPublicPregrade,
  writeGuideAck,
  writePregradeSession,
} from '@/lib/grading/pregrade-api';
import {
  customerCopy,
  customerErrorMessage,
  recommendedDecisionForCard,
  type CustomerDecision,
} from '@/lib/grading/pregrade-customer-copy';
import {
  BULK_ARM_MS,
  CARD_EXIT_MS,
  FACE_FLIP_MS,
  STAMP_ADVANCE_MS,
  STAMP_HIDE_MS,
  applyBulkGo,
  decisionCounts,
  decisionOf,
  nextPendingCard,
  sortedCards,
  viewStep,
  type DecisionMap,
} from '@/lib/grading/pregrade-customer-flow';
import { decodeImage, hapticTap, prefersReducedMotion, waitMs } from '@/lib/grading/pregrade-customer-motion';
import {
  loadPublicPregradeImage,
  peekPublicPregradeImage,
  revokePublicPregradeImages,
  type PregradeImageSize,
} from '@/lib/grading/pregrade-customer-image-cache';
import { normalizePublicCard, type PublicPregradeCard } from '@/lib/grading/pregrade-customer-payload';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';
const SHOP_WHATSAPP = '85292851189';

type PublicPayload = {
  needsVerification?: boolean;
  publicCode?: string;
  customerName?: string;
  status?: string;
  publishedAt?: string | null;
  confirmedAt?: string | null;
  evidenceHash?: string | null;
  paymentInstructions?: string;
  orders?: Array<{ orderId: number; batchReferenceCode: string }>;
  cards?: unknown[];
};

type CustomerView = 'briefing' | 'list' | 'confirm' | 'sign' | 'complete' | 'pay';

function imageKey(cardId: string, side: 'front' | 'back', size: PregradeImageSize) {
  return `${cardId}:${side}:${size}`;
}

function defaultFace(card: PublicPregradeCard): 'front' | 'back' {
  return card.pins.some((pin) => pin.side === 'back') && !card.pins.some((pin) => pin.side === 'front') ? 'back' : 'front';
}

export default function PregradeCustomerClient({ fontClass = '' }: { fontClass?: string }) {
  const search = useSearchParams();
  const pathname = usePathname();
  const token = search.get('t') || '';
  const [localHost, setLocalHost] = useState(false);
  const mockReceipt = localHost && search.get('mockReceipt') === '1';
  const zh = pathname.startsWith('/zh');
  const copy = customerCopy(zh);
  const [last4, setLast4] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [payload, setPayload] = useState<PublicPayload | null>(null);
  const [cards, setCards] = useState<PublicPregradeCard[]>([]);
  const [decisions, setDecisions] = useState<DecisionMap>({});
  const [images, setImages] = useState<Record<string, string>>({});
  const [view, setView] = useState<CustomerView>('briefing');
  const [sheetId, setSheetId] = useState('');
  const [face, setFace] = useState<'front' | 'back'>('front');
  const [selectedPinId, setSelectedPinId] = useState('');
  const [bulkArmed, setBulkArmed] = useState(false);
  const [decls, setDecls] = useState({ ownership: false, disclaimer: false, pickup: false, pdpo: false });
  const [ackAt, setAckAt] = useState('');
  const [signature, setSignature] = useState('');
  const [termsOpen, setTermsOpen] = useState(false);
  const [receipt, setReceipt] = useState<{ publicCode: string; confirmedAt: string; evidenceHash: string } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [stamp, setStamp] = useState<'' | 'GO' | 'NO-GO'>('');
  const [motion, setMotion] = useState('');
  const [completeArmed, setCompleteArmed] = useState(false);
  const lockRef = useRef(false);
  const bulkTimer = useRef<number>(0);
  const toastTimer = useRef<number>(0);
  const cardsRef = useRef(cards);
  const decisionsRef = useRef(decisions);
  cardsRef.current = cards;
  decisionsRef.current = decisions;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2400);
  }, []);

  const load = useCallback(async () => {
    if (!token) return;
    const data = (await fetchPublicPregrade(token)) as PublicPayload;
    setPayload(data);
    const nextCards = (data.cards || [])
      .map(normalizePublicCard)
      .filter((card): card is PublicPregradeCard => Boolean(card))
      .sort((a, b) => a.index - b.index);
    setCards(nextCards);
    if (nextCards.length) {
      const next: DecisionMap = {};
      nextCards.forEach((card) => {
        if (card.decision) next[card.id] = card.decision;
      });
      setDecisions((prev) => ({ ...next, ...prev }));
    }
  }, [token, setDecisions]);

  useEffect(() => {
    setLocalHost(window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  }, []);

  useEffect(() => {
    if (!token) return;
    clearGuideAck(token);
    setAckAt('');
    setDecls((d) => ({ ...d, disclaimer: false }));
  }, [token]);

  useEffect(() => {
    void load().catch((e) => setError(customerErrorMessage(e instanceof Error ? e.message : String(e), zh)));
  }, [load, zh]);

  useEffect(
    () => () => {
      revokePublicPregradeImages();
      window.clearTimeout(bulkTimer.current);
      window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const requestImages = useCallback(
    (card: PublicPregradeCard, sides: Array<'front' | 'back'>, size: PregradeImageSize) => {
      const session = readPregradeSession();
      sides.forEach((side) => {
        const url = side === 'back' ? card.backUrl : card.frontUrl;
        if (!url) return;
        const key = imageKey(card.id, side, size);
        const peeked = peekPublicPregradeImage(card.id, side, url, size);
        if (peeked) {
          setImages((prev) => (prev[key] === peeked ? prev : { ...prev, [key]: peeked }));
          return;
        }
        void loadPublicPregradeImage(card.id, side, url, token, session, size)
          .then((objectUrl) => {
            setImages((prev) => (prev[key] === objectUrl ? prev : { ...prev, [key]: objectUrl }));
          })
          .catch(() => undefined);
      });
    },
    [token],
  );

  const ensureCardImages = useCallback(
    async (card: PublicPregradeCard, sides: Array<'front' | 'back'>, size: PregradeImageSize = 'display') => {
      const session = readPregradeSession();
      await Promise.all(
        sides.map(async (side) => {
          const url = side === 'back' ? card.backUrl : card.frontUrl;
          if (!url) return;
          const key = imageKey(card.id, side, size);
          const peeked = peekPublicPregradeImage(card.id, side, url, size);
          const objectUrl = peeked || (await loadPublicPregradeImage(card.id, side, url, token, session, size));
          setImages((prev) => (prev[key] === objectUrl ? prev : { ...prev, [key]: objectUrl }));
          await decodeImage(objectUrl);
        }),
      );
    },
    [token],
  );

  const sheetCard = cards.find((card) => card.id === sheetId) || null;

  useEffect(() => {
    if (!sheetCard) return;
    void ensureCardImages(sheetCard, ['front', 'back'], 'display').catch(() => undefined);
    const ordered = sortedCards(cardsRef.current);
    const idx = ordered.findIndex((card) => card.id === sheetCard.id);
    const next = ordered[idx + 1];
    const prev = ordered[idx - 1];
    if (next) requestImages(next, ['front', 'back'], 'display');
    if (prev) requestImages(prev, ['front', 'back'], 'display');
  }, [ensureCardImages, requestImages, sheetCard]);

  const canSign = payload?.status === 'awaiting_customer';
  const receiptDecisions: DecisionMap = mockReceipt
    ? Object.fromEntries(cards.map((card) => [card.id, decisionOf(card, decisions) || recommendedDecisionForCard(card)]))
    : decisions;
  const counts = decisionCounts(cards, view === 'complete' || view === 'pay' ? receiptDecisions : decisions);
  const locked = payload?.status === 'confirmed' || payload?.status === 'converted' || Boolean(receipt) || mockReceipt;
  const orders = payload?.orders || [];

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await verifyPublicPregrade({ token, phoneLast4: last4, turnstileToken });
      writePregradeSession(result.session);
      await load();
    } catch (err) {
      setError(customerErrorMessage(err instanceof Error ? err.message : String(err), zh));
      setTurnstileToken('');
      setResetSignal((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  function setAcknowledgement(checked: boolean) {
    if (checked) {
      const iso = new Date().toISOString();
      writeGuideAck(token, iso);
      setAckAt(iso);
      setDecls((d) => ({ ...d, disclaimer: true }));
      return;
    }
    clearGuideAck(token);
    setAckAt('');
    setDecls((d) => ({ ...d, disclaimer: false }));
  }

  function disarmBulk() {
    setBulkArmed(false);
    window.clearTimeout(bulkTimer.current);
  }

  function openSheet(cardId: string) {
    const card = cards.find((item) => item.id === cardId);
    if (!card) return;
    hapticTap();
    setStamp('');
    setMotion('');
    setSelectedPinId('');
    setFace(defaultFace(card));
    setCompleteArmed(decisionCounts(cards, decisions).pend === 0);
    setSheetId(cardId);
  }

  const closeSheet = useCallback(() => {
    setSheetId('');
    setStamp('');
    setMotion('');
  }, []);

  async function moveSheet(nextId: string, dir: 'next' | 'prev') {
    if (lockRef.current) return;
    const next = cards.find((card) => card.id === nextId);
    if (!next) return;
    if (prefersReducedMotion()) {
      setSheetId(nextId);
      setSelectedPinId('');
      setFace(defaultFace(next));
      setStamp('');
      return;
    }
    lockRef.current = true;
    setStamp('');
    setMotion(dir === 'next' ? 'exit-next' : 'exit-prev');
    await waitMs(CARD_EXIT_MS);
    setSheetId(nextId);
    setSelectedPinId('');
    setFace(defaultFace(next));
    setMotion(dir === 'next' ? 'enter-next' : 'enter-prev');
    await waitMs(360);
    setMotion('');
    lockRef.current = false;
  }

  async function flipFace(next: 'front' | 'back') {
    if (next === face || lockRef.current) return;
    hapticTap();
    setStamp('');
    setSelectedPinId('');
    if (prefersReducedMotion()) {
      setFace(next);
      return;
    }
    lockRef.current = true;
    setMotion('flip-out');
    await waitMs(FACE_FLIP_MS);
    setFace(next);
    setMotion('flip-in pins-in');
    await waitMs(580);
    setMotion('');
    lockRef.current = false;
  }

  async function decide(choice: CustomerDecision) {
    if (!sheetCard || !canSign || lockRef.current) return;
    lockRef.current = true;
    hapticTap();
    const nextDecisions = { ...decisionsRef.current, [sheetCard.id]: choice };
    setDecisions(nextDecisions);
    setStamp(choice);
    const after = decisionCounts(cardsRef.current, nextDecisions);
    await waitMs(STAMP_ADVANCE_MS);
    const pending = nextPendingCard(cardsRef.current, nextDecisions, sheetCard.index);
    if (pending) {
      lockRef.current = false;
      await moveSheet(pending.id, 'next');
      return;
    }
    setCompleteArmed(true);
    lockRef.current = false;
    await waitMs(STAMP_HIDE_MS - STAMP_ADVANCE_MS);
    setStamp('');
    void after;
  }

  async function handleSubmit() {
    if (!cards.length || !ackAt || counts.pend > 0) return;
    setBusy(true);
    setError('');
    try {
      const result = (await submitPublicPregrade({
        token,
        publishedAt: payload?.publishedAt ?? null,
        decisions: cards.map((card) => ({ cardId: card.id, decision: decisionOf(card, decisions)! })),
        declarations: { ...decls, disclaimer: true },
        acknowledgedAt: ackAt,
        signatureDataUrl: signature,
        turnstileToken,
      })) as { publicCode: string; confirmedAt: string; evidenceHash: string };
      setReceipt(result);
      setView('complete');
      await load();
    } catch (err) {
      setError(customerErrorMessage(err instanceof Error ? err.message : String(err), zh));
      setTurnstileToken('');
      setResetSignal((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  const currentView: CustomerView = locked ? (view === 'pay' ? 'pay' : 'complete') : view;
  const step = viewStep(currentView);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [currentView, payload?.needsVerification]);
  const goCards = cards.filter((card) => decisionOf(card, receiptDecisions) === 'GO');
  const nogoCards = cards.filter((card) => decisionOf(card, receiptDecisions) === 'NO-GO');
  const whatsapp = copy.receipt(
    payload?.publicCode || '',
    goCards.length,
    nogoCards.length,
    goCards.map((card) => card.index),
    nogoCards.map((card) => card.index),
  );

  if (!token) {
    return (
      <div className={`pg-root ${fontClass}`}>
        <div className="pg-frame">
          <main className="pg-main">
            <p className="pg-error">{copy.invalidLink}</p>
          </main>
        </div>
      </div>
    );
  }

  if (!payload && !error) {
    return (
      <div className={`pg-root ${fontClass}`}>
        <PregradeCustomerFrame zh={zh} step={1} decided={0} total={0} toast="" showSteps={false}>
          <p>{copy.loading}</p>
        </PregradeCustomerFrame>
      </div>
    );
  }

  if (!payload) {
    return (
      <div className={`pg-root ${fontClass}`}>
        <PregradeCustomerFrame zh={zh} step={1} decided={0} total={0} toast="" showSteps={false}>
          <p className="pg-error">{error}</p>
        </PregradeCustomerFrame>
      </div>
    );
  }

  if (payload.needsVerification) {
    return (
      <div className={`pg-root ${fontClass}`}>
        <PregradeCustomerFrame zh={zh} step={1} decided={0} total={0} toast={toast} showSteps={false}>
          <section className="pg-screen">
            <h1>{copy.title}</h1>
            <p className="pg-lede">{copy.gateHint}</p>
            <form onSubmit={(e) => void handleVerify(e)}>
              <input
                className="pg-gate-input"
                inputMode="numeric"
                maxLength={4}
                value={last4}
                onChange={(e) => setLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="0000"
                aria-label={copy.gateHint}
              />
              {SITE_KEY ? (
                <div className="pg-turnstile">
                  <TurnstileWidget
                    siteKey={SITE_KEY}
                    onToken={setTurnstileToken}
                    onExpire={() => setTurnstileToken('')}
                    resetSignal={resetSignal}
                  />
                </div>
              ) : null}
              {error ? (
                <p className="pg-error" role="alert">
                  {error}
                </p>
              ) : null}
              <div className="pg-dock">
                <button type="submit" className="pg-cta pg-cta-primary" disabled={busy || last4.length !== 4 || Boolean(SITE_KEY && !turnstileToken)}>
                  {copy.continue}
                </button>
                <PregradeCustomerLegal zh={zh} />
              </div>
            </form>
          </section>
        </PregradeCustomerFrame>
      </div>
    );
  }

  return (
    <div className={`pg-root ${fontClass}`}>
      <PregradeCustomerFrame
        zh={zh}
        step={step}
        decided={counts.decided}
        total={cards.length}
        toast={toast}
        showSteps
      >
        {currentView === 'briefing' ? (
          <PregradeCustomerBriefing
            cards={cards}
            zh={zh}
            ack={Boolean(ackAt)}
            error={error}
            onAck={setAcknowledgement}
            onStart={() => {
              if (!ackAt) return;
              setView('list');
            }}
          />
        ) : null}
        {currentView === 'list' ? (
          <PregradeCustomerList
            cards={cards}
            decisions={decisions}
            zh={zh}
            canSign={Boolean(canSign)}
            bulkArmed={bulkArmed}
            error={error}
            onOpen={openSheet}
            onNextPending={() => {
              const next = nextPendingCard(cards, decisions);
              if (!next) {
                showToast(copy.allDecidedToast(cards.length));
                return;
              }
              openSheet(next.id);
            }}
            onBulk={() => {
              if (!bulkArmed) {
                setBulkArmed(true);
                hapticTap();
                window.clearTimeout(bulkTimer.current);
                bulkTimer.current = window.setTimeout(() => setBulkArmed(false), BULK_ARM_MS);
                return;
              }
              disarmBulk();
              const next = applyBulkGo(cards, decisions);
              setDecisions(next);
              hapticTap();
              showToast(copy.bulkDone(decisionCounts(cards, next).pend));
            }}
            onConfirm={() => {
              if (decisionCounts(cards, decisions).pend > 0) return;
              setView('confirm');
            }}
            onBack={() => setView('briefing')}
          />
        ) : null}
        {currentView === 'confirm' ? (
          <PregradeCustomerConfirm
            cards={cards}
            decisions={decisions}
            zh={zh}
            decls={decls}
            error={error}
            onDecl={(key, checked) => setDecls((d) => ({ ...d, [key]: checked }))}
            onTerms={() => setTermsOpen(true)}
            onSign={() => setView('sign')}
            onBack={() => setView('list')}
          />
        ) : null}
        {currentView === 'sign' ? (
          <section className="pg-screen pg-sign">
            <h1>{copy.signTitle}</h1>
            <div className="pg-tallies">
              <div className="pg-tally go">
                <div className="v pg-num">{counts.go}</div>
                <div className="k">{copy.goSubmit}</div>
              </div>
              <div className="pg-tally not">
                <div className="v pg-num">{counts.not}</div>
                <div className="k">{copy.nogoReturn}</div>
              </div>
            </div>
            <PregradeCustomerSignature hint={copy.signHint} value={signature} onChange={setSignature} />
            {error ? (
              <p className="pg-error" role="alert">
                {error}
              </p>
            ) : null}
            <div className="pg-dock">
              <button type="button" className="pg-sigclear" onClick={() => setSignature('')}>
                {copy.clear}
              </button>
              {SITE_KEY ? (
                <div className="pg-turnstile">
                  <TurnstileWidget
                    siteKey={SITE_KEY}
                    onToken={setTurnstileToken}
                    onExpire={() => setTurnstileToken('')}
                    resetSignal={resetSignal}
                  />
                </div>
              ) : null}
              <button
                type="button"
                className="pg-cta pg-cta-primary"
                disabled={busy || !signature || Boolean(SITE_KEY && !turnstileToken) || counts.pend > 0}
                onClick={() => void handleSubmit()}
              >
                {copy.confirmLock}
              </button>
              <button type="button" className="pg-backlink" onClick={() => setView('confirm')}>
                ← {copy.backToConfirm}
              </button>
              <PregradeCustomerLegal zh={zh} />
            </div>
          </section>
        ) : null}
        {currentView === 'complete' ? (
          <PregradeCustomerReceipt
            cards={cards}
            decisions={receiptDecisions}
            zh={zh}
            publicCode={payload.publicCode || receipt?.publicCode || ''}
            confirmedAt={payload.confirmedAt || receipt?.confirmedAt || ''}
            evidenceHash={payload.evidenceHash || receipt?.evidenceHash || ''}
            whatsappUrl={`https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(whatsapp)}`}
            whatsappText={whatsapp}
            hasOrders={orders.length > 0}
            allNoGo={counts.go === 0 && counts.pend === 0}
            onPay={() => setView('pay')}
          />
        ) : null}
        {currentView === 'pay' ? (
          <PregradeCustomerPay token={token} zh={zh} orders={orders} onBack={() => setView('complete')} onToast={showToast} />
        ) : null}
      </PregradeCustomerFrame>
      {currentView === 'list' ? (
        <PregradeCustomerSheet
          open={Boolean(sheetCard)}
          cards={cards}
          decisions={decisions}
          card={sheetCard}
          zh={zh}
          canSign={Boolean(canSign)}
          face={face}
          selectedPinId={selectedPinId}
          images={images}
          stamp={stamp}
          motion={motion}
          completeArmed={completeArmed}
          onClose={closeSheet}
          onPrev={() => {
            const ordered = sortedCards(cards);
            const idx = ordered.findIndex((card) => card.id === sheetId);
            const next = ordered[(idx - 1 + ordered.length) % ordered.length];
            if (next) void moveSheet(next.id, 'prev');
          }}
          onNext={() => {
            const ordered = sortedCards(cards);
            const idx = ordered.findIndex((card) => card.id === sheetId);
            const next = ordered[(idx + 1) % ordered.length];
            if (next) void moveSheet(next.id, 'next');
          }}
          onFace={(side) => void flipFace(side)}
          onSelectPin={setSelectedPinId}
          onNeedFull={(side) => {
            if (sheetCard) requestImages(sheetCard, [side], 'full');
          }}
          onDecide={(choice) => void decide(choice)}
          onBackList={closeSheet}
          onConfirm={() => {
            if (decisionCounts(cards, decisions).pend > 0) return;
            closeSheet();
            setView('confirm');
          }}
        />
      ) : null}
      <PregradeCustomerTermsModal open={termsOpen} zh={zh} onClose={() => setTermsOpen(false)} />
    </div>
  );
}
