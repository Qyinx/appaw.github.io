'use client';

import { useEffect, useState } from 'react';
import { fetchPaymentInstructions, fileToBase64, uploadPublicPaymentProof } from '@/lib/grading/pregrade-api';
import { compressImage } from '@/lib/compress-image';
import { customerCopy } from '@/lib/grading/pregrade-customer-copy';

type Order = { orderId: number; batchReferenceCode: string };

export default function PregradeCustomerPay({
  token,
  zh,
  orders,
  onBack,
  onToast,
}: {
  token: string;
  zh: boolean;
  orders: Order[];
  onBack: () => void;
  onToast: (msg: string) => void;
}) {
  const copy = customerCopy(zh);
  const [instructions, setInstructions] = useState('');
  const [orderIndex, setOrderIndex] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<Record<number, boolean>>({});
  const order = orders[orderIndex];

  useEffect(() => {
    void fetchPaymentInstructions()
      .then(setInstructions)
      .catch(() => setInstructions(''));
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function setReceipt(next: File | null) {
    if (preview) URL.revokeObjectURL(preview);
    if (!next) {
      setFile(null);
      setPreview('');
      return;
    }
    if (next.type && !next.type.startsWith('image/') && next.type !== 'application/pdf') {
      onToast(copy.payNeedImage);
      return;
    }
    setFile(next);
    setPreview(next.type.startsWith('image/') ? URL.createObjectURL(next) : '');
  }

  async function submit() {
    if (!file || !order) return;
    setBusy(true);
    setError('');
    try {
      let contentType = file.type || 'application/octet-stream';
      let data = '';
      if (file.type.startsWith('image/') || file.type === '') {
        const compressed = await compressImage(file, 1600, 0.82);
        contentType = compressed.mimeType;
        data = compressed.base64;
      } else {
        data = await fileToBase64(file);
      }
      await uploadPublicPaymentProof({ token, orderId: order.orderId, contentType, data });
      setDone((prev) => ({ ...prev, [order.orderId]: true }));
      setReceipt(null);
      onToast(copy.payPending);
      if (orderIndex < orders.length - 1) setOrderIndex((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : copy.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      onToast(copy.payCopied);
    } catch {
      onToast(text);
    }
  }

  const uploaded = order ? Boolean(done[order.orderId]) : false;

  return (
    <section className="pg-screen">
      <h1>{copy.payTitle}</h1>
      {instructions ? (
        <div className="pg-panel">
          <p className="pg-pre">{instructions}</p>
        </div>
      ) : null}
      {order ? (
        <div className="pg-panel">
          <h2>{copy.paySteps}</h2>
          <ol className="pg-paysteps">
            <li>
              <span>{copy.payStepBank}</span>
            </li>
            <li>
              <span>{copy.payStepNote(order.batchReferenceCode)}</span>
            </li>
            <li>
              <span>{copy.payStepUpload}</span>
            </li>
          </ol>
        </div>
      ) : null}
      {order ? (
        <div className="pg-panel">
          <h2>{copy.payNote}</h2>
          <div className="pg-fpsrow pg-fpsrow-last">
            <div className="t">
              <div className="k">{copy.payNote}</div>
              <div className="val pg-num">{order.batchReferenceCode}</div>
            </div>
            <button type="button" className="pg-copybtn" onClick={() => void copyText(order.batchReferenceCode)}>
              {copy.payCopy}
            </button>
          </div>
        </div>
      ) : null}
      <div className="pg-panel">
        <h2>{copy.payUpload}</h2>
        {uploaded ? (
          <div className="pg-paystatus">
            <b>{copy.payPending}</b>
          </div>
        ) : null}
        {!file ? (
          <label className="pg-uploadbox">
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setReceipt(e.target.files?.[0] ?? null)}
            />
            <div className="big">{copy.payChoose}</div>
            <div className="sm">{copy.payAlbum}</div>
          </label>
        ) : (
          <div className="pg-receiptprev on">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" />
            ) : null}
            <p className="fname">{file.name}</p>
            <div className="pg-prevbtns">
              <button type="button" onClick={() => document.getElementById('pg-receipt-replace')?.click()}>
                {copy.payReplace}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                }}
              >
                {copy.payRemove}
              </button>
            </div>
            <input
              id="pg-receipt-replace"
              type="file"
              accept="image/*,application/pdf"
              hidden
              onChange={(e) => setReceipt(e.target.files?.[0] ?? null)}
            />
          </div>
        )}
      </div>
      {orders.length > 1 ? (
        <p className="pg-meta">
          {orderIndex + 1} / {orders.length}
        </p>
      ) : null}
      {error ? (
        <p className="pg-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="pg-dock">
        <button type="button" className="pg-cta pg-cta-primary" disabled={!file || busy} onClick={() => void submit()}>
          {file ? copy.paySubmit : copy.payNeedReceipt}
        </button>
        <button type="button" className="pg-backlink" onClick={onBack}>
          ← {copy.stepDone}
        </button>
      </div>
    </section>
  );
}
