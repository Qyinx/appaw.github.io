'use client';

import React, { useEffect, useState } from 'react';
import TurnstileWidget from '@/components/TurnstileWidget';
import { compressImage } from '@/lib/compress-image';
import {
  fetchPaymentInstructions,
  fileToBase64,
  uploadLookupPaymentProof,
  uploadPublicPaymentProof,
} from '@/lib/grading/pregrade-api';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';
const ACCEPT = 'image/jpeg,image/png,image/webp,application/pdf';

type PublicProps = {
  mode: 'pregrade';
  token: string;
  orderId: number;
  locale?: 'en' | 'zh';
};

type LookupProps = {
  mode: 'lookup';
  phoneNumber: string;
  referenceCode: string;
  locale?: 'en' | 'zh';
};

type Props = PublicProps | LookupProps;

export default function PaymentProofUpload(props: Props) {
  const zh = props.locale === 'zh';
  const [instructions, setInstructions] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetSignal, setResetSignal] = useState(0);

  useEffect(() => {
    void fetchPaymentInstructions()
      .then(setInstructions)
      .catch(() => setInstructions(zh ? '請上傳付款憑證。' : 'Please upload your payment proof.'));
  }, [zh]);

  async function handleSubmit() {
    if (!file) {
      setError(zh ? '請先選擇檔案。' : 'Choose a file first.');
      return;
    }
    if (props.mode === 'lookup' && !turnstileToken) {
      setError(zh ? '請完成人機驗證。' : 'Complete the human check.');
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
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
      if (props.mode === 'pregrade') {
        await uploadPublicPaymentProof({
          token: props.token,
          orderId: props.orderId,
          contentType,
          data,
        });
      } else {
        await uploadLookupPaymentProof({
          phoneNumber: props.phoneNumber,
          referenceCode: props.referenceCode,
          turnstileToken,
          contentType,
          data,
        });
      }
      setMessage(zh ? '已上傳。職員核對後才會確認入帳。' : 'Uploaded. Staff will confirm after review.');
      setFile(null);
      setTurnstileToken('');
      setResetSignal((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setTurnstileToken('');
      setResetSignal((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border border-border-default p-4 space-y-3">
      <p className="text-sm font-semibold text-text-primary">
        {zh ? '上傳付款憑證' : 'Upload payment proof'}
      </p>
      <p className="text-sm text-text-secondary whitespace-pre-wrap">{instructions}</p>
      <input
        type="file"
        accept={ACCEPT}
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="block w-full text-sm"
      />
      {props.mode === 'lookup' && SITE_KEY ? (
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
        disabled={busy}
        onClick={() => void handleSubmit()}
      >
        {busy ? (zh ? '上傳中…' : 'Uploading…') : zh ? '上傳' : 'Upload'}
      </button>
      {message ? <p className="text-sm text-text-secondary">{message}</p> : null}
      {error ? (
        <p className="text-sm text-accent-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
