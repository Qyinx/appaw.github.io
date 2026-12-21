'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import TurnstileWidget from '@/components/TurnstileWidget';
import PaymentProofUpload from '../components/PaymentProofUpload';
import {
  fetchPublicPregrade,
  publicImageUrl,
  readPregradeSession,
  submitPublicPregrade,
  verifyPublicPregrade,
  writePregradeSession,
} from '@/lib/grading/pregrade-api';
import { PREGRADE_LEVELS, type PregradeCard, type PregradeLevel } from '@/lib/grading/pregrade-types';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';

type PublicPayload = {
  needsVerification?: boolean;
  publicCode?: string;
  status?: string;
  publishedAt?: string | null;
  confirmedAt?: string | null;
  evidenceHash?: string | null;
  paymentInstructions?: string;
  orders?: Array<{ orderId: number; batchReferenceCode: string }>;
  cards?: PregradeCard[];
};

function levelCopy(id: PregradeLevel | null, zh: boolean) {
  const hit = PREGRADE_LEVELS.find((row) => row.id === id);
  if (!hit) return '';
  if (!zh) return `${hit.label}. ${hit.desc}`;
  const map: Record<PregradeLevel, string> = {
    high_potential: '卡況良好，有機會高分。最終分數由 PSA 決定。',
    good_condition: '整體良好，適合送評或收藏。',
    noticeable_flaw: '有明顯瑕疵，可能影響分數。',
    not_recommended: '不建議送評。請到收卡店取回裸卡。',
  };
  return map[id!];
}

function SignaturePad({
  onChange,
}: {
  onChange: (dataUrl: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  function pos(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={480}
        height={160}
        className="w-full border border-border-default bg-white touch-none"
        onPointerDown={(e) => {
          drawing.current = true;
          const ctx = canvasRef.current?.getContext('2d');
          if (!ctx) return;
          const p = pos(e);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const ctx = canvasRef.current?.getContext('2d');
          if (!ctx) return;
          const p = pos(e);
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#111';
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }}
        onPointerUp={() => {
          drawing.current = false;
          const canvas = canvasRef.current;
          if (canvas) onChange(canvas.toDataURL('image/png'));
        }}
      />
      <button
        type="button"
        className="mt-2 text-sm text-accent-link"
        onClick={() => {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d');
          if (canvas && ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            onChange('');
          }
        }}
      >
        Clear
      </button>
    </div>
  );
}

export default function PregradeCustomerClient() {
  const search = useSearchParams();
  const pathname = usePathname();
  const token = search.get('t') || '';
  const zh = pathname.startsWith('/zh');
  const [last4, setLast4] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [payload, setPayload] = useState<PublicPayload | null>(null);
  const [decisions, setDecisions] = useState<Record<string, 'GO' | 'NO-GO'>>({});
  const [decls, setDecls] = useState({ ownership: false, disclaimer: false, pickup: false, pdpo: false });
  const [signature, setSignature] = useState('');
  const [receipt, setReceipt] = useState<{ publicCode: string; confirmedAt: string; evidenceHash: string } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    const data = (await fetchPublicPregrade(token)) as PublicPayload;
    setPayload(data);
    if (data.cards) {
      const next: Record<string, 'GO' | 'NO-GO'> = {};
      data.cards.forEach((card) => {
        if (card.decision) next[card.id] = card.decision;
      });
      setDecisions(next);
    }
  }, [token]);

  useEffect(() => {
    void load().catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, [load]);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await verifyPublicPregrade({ token, phoneLast4: last4, turnstileToken });
      writePregradeSession(result.session);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setTurnstileToken('');
      setResetSignal((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit() {
    if (!payload?.cards) return;
    setBusy(true);
    setError('');
    try {
      const result = (await submitPublicPregrade({
        token,
        publishedAt: payload.publishedAt ?? null,
        decisions: payload.cards.map((card) => ({ cardId: card.id, decision: decisions[card.id] })),
        declarations: decls,
        signatureDataUrl: signature,
        turnstileToken,
      })) as { publicCode: string; confirmedAt: string; evidenceHash: string };
      setReceipt(result);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setTurnstileToken('');
      setResetSignal((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return <p className="container-custom py-16 text-sm text-accent-danger">{zh ? '連結無效。' : 'This link is invalid.'}</p>;
  }

  const session = readPregradeSession();
  const gated = !payload || payload.needsVerification;

  if (gated) {
    return (
      <section className="container-custom max-w-lg py-16 space-y-4">
        <h1 className="text-2xl font-semibold">{zh ? '預評結果' : 'Pre-grade result'}</h1>
        <p className="text-sm text-text-secondary">
          {zh
            ? '請輸入收卡時登記電話的尾 4 位，並完成人機驗證。'
            : 'Enter the last 4 digits of the phone recorded at drop-off, then complete the human check.'}
        </p>
        <form onSubmit={(e) => void handleVerify(e)} className="space-y-3">
          <input
            inputMode="numeric"
            maxLength={4}
            className="w-full border border-border-default px-3 py-2 min-h-[44px]"
            value={last4}
            onChange={(e) => setLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="0000"
          />
          {SITE_KEY ? (
            <TurnstileWidget
              siteKey={SITE_KEY}
              onToken={setTurnstileToken}
              onExpire={() => setTurnstileToken('')}
              resetSignal={resetSignal}
            />
          ) : null}
          <button type="submit" className="btn btn-primary min-h-[44px]" disabled={busy || last4.length !== 4 || !turnstileToken}>
            {zh ? '繼續' : 'Continue'}
          </button>
        </form>
        {error ? (
          <p className="text-sm text-accent-danger" role="alert">
            {error}
          </p>
        ) : null}
      </section>
    );
  }

  const cards = payload.cards || [];
  const canSign = payload.status === 'awaiting_customer';
  const goCount = cards.filter((card) => (decisions[card.id] || card.decision) === 'GO').length;
  const nogoCount = cards.filter((card) => (decisions[card.id] || card.decision) === 'NO-GO').length;
  const whatsapp = zh
    ? `預評 ${payload.publicCode}\nGO ${goCount} 張\nNO-GO ${nogoCount} 張\nNO-GO 卡請於 30 日內到收卡店取回。`
    : `Pre-grade ${payload.publicCode}\nGO ${goCount}\nNO-GO ${nogoCount}\nCollect NO-GO cards at the drop-off shop within 30 days.`;

  return (
    <section className="container-custom max-w-3xl py-12 space-y-6">
      <div>
        <p className="text-xs uppercase tracking-wide text-text-muted">{zh ? '公開碼' : 'Public code'}</p>
        <h1 className="text-2xl font-semibold">{payload.publicCode}</h1>
        <p className="text-sm text-text-secondary mt-1">
          {zh ? '此頁只供確認預評。正式送評由職員轉單後開始。' : 'This page confirms the pre-grade only. A paid order starts after staff convert GO cards.'}
        </p>
      </div>

      {cards.map((card) => (
        <article key={card.id} className="border border-border-default p-4 space-y-3">
          <p className="font-semibold">
            {zh ? '卡' : 'Card'} {card.index}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {card.frontUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={publicImageUrl(card.frontUrl, token, session)} alt="" className="w-full" />
            ) : null}
            {card.backUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={publicImageUrl(card.backUrl, token, session)} alt="" className="w-full" />
            ) : null}
          </div>
          <p className="text-sm text-text-secondary">{levelCopy(card.pregradeLevel, zh)}</p>
          {card.overallIssues.length ? <p className="text-sm">{card.overallIssues.join(' · ')}</p> : null}
          {card.optionalNote ? <p className="text-sm">{card.optionalNote}</p> : null}
          {card.pins.length ? (
            <p className="text-xs text-text-muted">
              {card.pins.map((pin) => `${pin.side}: ${pin.label}`).join(' · ')}
            </p>
          ) : null}
          {canSign ? (
            <div className="flex gap-2">
              <button
                type="button"
                className={`btn min-h-[44px] ${decisions[card.id] === 'GO' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setDecisions((prev) => ({ ...prev, [card.id]: 'GO' }))}
              >
                GO
              </button>
              <button
                type="button"
                className={`btn min-h-[44px] ${decisions[card.id] === 'NO-GO' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setDecisions((prev) => ({ ...prev, [card.id]: 'NO-GO' }))}
              >
                NO-GO
              </button>
            </div>
          ) : (
            <p className="text-sm">{card.decision || '—'}</p>
          )}
          {card.decision === 'NO-GO' || payload.status === 'cancelled' ? (
            <p className="text-sm text-text-secondary">
              {card.pickedUp
                ? zh
                  ? '已取回。'
                  : 'Collected.'
                : zh
                  ? '請於收卡店取回此卡。'
                  : 'Collect this card at the drop-off shop.'}
            </p>
          ) : null}
        </article>
      ))}

      {canSign ? (
        <div className="space-y-3 border border-border-default p-4">
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={decls.ownership} onChange={(e) => setDecls((d) => ({ ...d, ownership: e.target.checked }))} />
            {zh ? '我確認這些卡屬我所有或已獲授權提交。' : 'I confirm I own these cards or am authorised to submit them.'}
          </label>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={decls.disclaimer} onChange={(e) => setDecls((d) => ({ ...d, disclaimer: e.target.checked }))} />
            {zh ? '我明白預評只供參考，最終分數由 PSA 決定。' : 'I understand the pre-grade is a visual reference. PSA decides the final grade.'}
          </label>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={decls.pickup} onChange={(e) => setDecls((d) => ({ ...d, pickup: e.target.checked }))} />
            {zh ? '我明白 NO-GO 卡須於 30 日內到收卡店取回。' : 'I understand NO-GO cards must be collected at the drop-off shop within 30 days.'}
          </label>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={decls.pdpo} onChange={(e) => setDecls((d) => ({ ...d, pdpo: e.target.checked }))} />
            {zh ? '我同意為預評儲存電話、相片、簽名及確認紀錄。' : 'I agree to storage of phone, photos, signature, and confirmation records for this pre-grade.'}
          </label>
          <SignaturePad onChange={setSignature} />
          {SITE_KEY ? (
            <TurnstileWidget
              siteKey={SITE_KEY}
              onToken={setTurnstileToken}
              onExpire={() => setTurnstileToken('')}
              resetSignal={resetSignal}
            />
          ) : null}
          <button
            type="button"
            className="btn btn-primary min-h-[44px]"
            disabled={
              busy ||
              !signature ||
              !turnstileToken ||
              cards.some((card) => !decisions[card.id]) ||
              !decls.ownership ||
              !decls.disclaimer ||
              !decls.pickup ||
              !decls.pdpo
            }
            onClick={() => void handleSubmit()}
          >
            {zh ? '確認並鎖定' : 'Confirm and lock'}
          </button>
        </div>
      ) : null}

      {payload.status === 'confirmed' || payload.status === 'converted' || receipt ? (
        <div className="border border-border-default p-4 space-y-2">
          <p className="font-semibold">{zh ? '已確認' : 'Confirmed'}</p>
          <p className="text-sm">
            {payload.publicCode} · {payload.confirmedAt || receipt?.confirmedAt}
          </p>
          <p className="text-xs font-mono break-all">{payload.evidenceHash || receipt?.evidenceHash || ''}</p>
          <button
            type="button"
            className="btn btn-secondary min-h-[40px] text-sm"
            onClick={() => void navigator.clipboard.writeText(whatsapp)}
          >
            {zh ? '複製 WhatsApp 收據' : 'Copy WhatsApp receipt'}
          </button>
        </div>
      ) : null}

      {(payload.orders || []).map((order) => (
        <PaymentProofUpload key={order.orderId} mode="pregrade" token={token} orderId={order.orderId} locale={zh ? 'zh' : 'en'} />
      ))}

      {error ? (
        <p className="text-sm text-accent-danger" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
