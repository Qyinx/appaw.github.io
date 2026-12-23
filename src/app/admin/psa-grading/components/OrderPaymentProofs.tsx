'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  fetchPaymentProofBlob,
  listOrderPaymentProofs,
  reviewPaymentProof,
} from '@/lib/grading/pregrade-api';

type Proof = {
  id: string;
  content_type: string;
  uploaded_at: string;
  reviewed_at: string | null;
};

export default function OrderPaymentProofs({ orderId }: { orderId: number }) {
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const rows = await listOrderPaymentProofs(orderId);
      setProofs(rows);
      const next: Record<string, string> = {};
      for (const row of rows) {
        if (row.content_type.startsWith('image/')) {
          next[row.id] = await fetchPaymentProofBlob(row.id);
        }
      }
      setUrls((prev) => {
        Object.values(prev).forEach((url) => URL.revokeObjectURL(url));
        return next;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [orderId]);

  useEffect(() => {
    void load();
    return () => {
      setUrls((prev) => {
        Object.values(prev).forEach((url) => URL.revokeObjectURL(url));
        return {};
      });
    };
  }, [load]);

  if (!proofs.length && !error) {
    return (
      <div className="border border-border-default p-4">
        <p className="text-xs text-text-secondary uppercase tracking-wide mb-1">Payment proofs</p>
        <p className="text-sm text-text-muted">No customer upload yet.</p>
      </div>
    );
  }

  return (
    <div className="border border-border-default p-4 space-y-3">
      <p className="text-xs text-text-secondary uppercase tracking-wide">Payment proofs</p>
      {error ? (
        <p className="text-sm text-accent-danger" role="alert">
          {error}
        </p>
      ) : null}
      {proofs.map((proof) => (
        <div key={proof.id} className="border border-border-default p-3 space-y-2">
          <p className="text-xs text-text-muted">
            {proof.uploaded_at}
            {proof.reviewed_at ? ` · reviewed ${proof.reviewed_at}` : ' · not reviewed'}
          </p>
          {urls[proof.id] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={urls[proof.id]} alt="Payment proof" className="max-h-64" />
          ) : (
            <p className="text-sm text-text-secondary">{proof.content_type}</p>
          )}
          {!proof.reviewed_at ? (
            <button
              type="button"
              className="btn btn-secondary min-h-[40px] text-sm"
              onClick={() => {
                void reviewPaymentProof(proof.id)
                  .then(load)
                  .catch((e) => setError(e instanceof Error ? e.message : String(e)));
              }}
            >
              Mark reviewed
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}
