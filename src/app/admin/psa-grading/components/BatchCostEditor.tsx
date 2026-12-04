'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  createBatchCost,
  deleteBatchCost,
  deleteBatchCostImage,
  fetchOpsImageObjectUrl,
  listBatchCosts,
  updateBatchCost,
  uploadBatchCostImages,
} from '@/lib/grading/admin-api';
import type { AdminBatchCost } from '@/lib/grading/admin-types';
import { formatHkd } from '@/lib/grading/admin-format';
import { COST_LABEL_PRESETS } from '@/lib/grading/hk-fy';

type Props = {
  referenceCode: string;
  benefitHkd: number;
  listedTotalHkd: number;
  onChanged?: () => void;
};

function fileToBase64(file: File): Promise<{ contentType: string; data: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      resolve({ contentType: file.type || 'image/jpeg', data: result });
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function OpsProofThumb({ url, alt }: { url: string; alt: string }) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    let revoked = false;
    let objectUrl: string | null = null;
    void fetchOpsImageObjectUrl(url)
      .then((u) => {
        if (revoked) {
          URL.revokeObjectURL(u);
          return;
        }
        objectUrl = u;
        setBlobUrl(u);
      })
      .catch(() => {
        if (!revoked) setBlobUrl(null);
      });
    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);

  if (!blobUrl) {
    return (
      <div className="h-16 w-16 border border-border-default bg-surface-bg text-[10px] text-text-muted flex items-center justify-center">
        …
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- blob: URL from ops fetch
    <img src={blobUrl} alt={alt} className="h-16 w-16 object-cover border border-border-default" />
  );
}

export default function BatchCostEditor({
  referenceCode,
  benefitHkd,
  listedTotalHkd,
  onChanged,
}: Props) {
  const [costs, setCosts] = useState<AdminBatchCost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [label, setLabel] = useState('PSA fee');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = useCallback(
    async (force = false) => {
      setError('');
      setLoading(true);
      try {
        const rows = await listBatchCosts(referenceCode, force);
        setCosts(rows);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    },
    [referenceCode],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const costTotal = costs.reduce((sum, c) => sum + c.amountHkd, 0);
  const profit = benefitHkd - costTotal;

  const notify = () => onChanged?.();

  const saveNew = async () => {
    setError('');
    const amountHkd = Number(amount);
    if (!label.trim()) {
      setError('Label required');
      return;
    }
    if (!Number.isInteger(amountHkd) || amountHkd < 0) {
      setError('Amount must be a non-negative integer HKD');
      return;
    }
    setSaving(true);
    try {
      await createBatchCost(referenceCode, {
        label: label.trim(),
        amountHkd,
        notes: notes.trim() || null,
      });
      setAmount('');
      setNotes('');
      await load(true);
      notify();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const saveEdit = async (cost: AdminBatchCost) => {
    setSaving(true);
    setError('');
    try {
      await updateBatchCost(
        cost.id,
        {
          label: cost.label,
          amountHkd: cost.amountHkd,
          notes: cost.notes ?? null,
        },
        referenceCode,
      );
      setEditingId(null);
      await load(true);
      notify();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (costId: string) => {
    if (!window.confirm('Delete this cost line and its proof images?')) return;
    setSaving(true);
    setError('');
    try {
      await deleteBatchCost(costId, referenceCode);
      await load(true);
      notify();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const onUpload = async (costId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setSaving(true);
    setError('');
    try {
      const images = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        images.push(await fileToBase64(file));
      }
      if (images.length === 0) {
        setError('Select image files (jpeg/png/webp/gif)');
        return;
      }
      await uploadBatchCostImages(costId, images, referenceCode);
      await load(true);
      notify();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const removeImage = async (costId: string, seq: number) => {
    setSaving(true);
    setError('');
    try {
      await deleteBatchCostImage(costId, seq, referenceCode);
      await load(true);
      notify();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 border-t border-border-default pt-4 mt-2">
      <div className="grid gap-2 sm:grid-cols-3 text-sm">
        <div>
          <p className="text-[10px] uppercase tracking-wide text-text-secondary">Benefit (received)</p>
          <p className="font-mono tabular-nums font-semibold text-accent-success">{formatHkd(benefitHkd)}</p>
          <p className="text-xs text-text-muted">Listed {formatHkd(listedTotalHkd)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-text-secondary">Costs</p>
          <p className="font-mono tabular-nums font-semibold">{formatHkd(costTotal)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-text-secondary">Profit</p>
          <p
            className={`font-mono tabular-nums font-semibold ${
              profit < 0 ? 'text-accent-danger' : 'text-text-primary'
            }`}
          >
            {formatHkd(profit)}
          </p>
        </div>
      </div>

      {loading ? <p className="text-sm text-text-muted">Loading costs…</p> : null}
      {error ? <p className="text-sm text-accent-danger">{error}</p> : null}

      <ul className="space-y-3">
        {costs.map((cost) => {
          const editing = editingId === cost.id;
          return (
            <li key={cost.id} className="border border-border-default bg-surface-bg p-3 space-y-2">
              {editing ? (
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    value={cost.label}
                    onChange={(e) =>
                      setCosts((prev) =>
                        prev.map((c) => (c.id === cost.id ? { ...c, label: e.target.value } : c)),
                      )
                    }
                    className="border border-border-default bg-surface-panel px-2 py-2 min-h-[40px] text-sm"
                  />
                  <input
                    inputMode="numeric"
                    value={String(cost.amountHkd)}
                    onChange={(e) => {
                      const n = Number(e.target.value.replace(/\D/g, '') || '0');
                      setCosts((prev) =>
                        prev.map((c) => (c.id === cost.id ? { ...c, amountHkd: n } : c)),
                      );
                    }}
                    className="border border-border-default bg-surface-panel px-2 py-2 min-h-[40px] text-sm font-mono"
                  />
                  <input
                    value={cost.notes ?? ''}
                    onChange={(e) =>
                      setCosts((prev) =>
                        prev.map((c) =>
                          c.id === cost.id ? { ...c, notes: e.target.value } : c,
                        ),
                      )
                    }
                    placeholder="Notes"
                    className="border border-border-default bg-surface-panel px-2 py-2 min-h-[40px] text-sm"
                  />
                  <div className="sm:col-span-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-primary text-sm min-h-[40px]"
                      disabled={saving}
                      onClick={() => void saveEdit(cost)}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary text-sm min-h-[40px]"
                      disabled={saving}
                      onClick={() => {
                        setEditingId(null);
                        void load(true);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-text-primary">{cost.label}</p>
                    <p className="font-mono text-sm tabular-nums">{formatHkd(cost.amountHkd)}</p>
                    {cost.notes ? (
                      <p className="text-xs text-text-muted mt-0.5 whitespace-pre-wrap">{cost.notes}</p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      className="btn btn-secondary text-xs min-h-[36px]"
                      disabled={saving}
                      onClick={() => setEditingId(cost.id)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary text-xs min-h-[36px] text-accent-danger"
                      disabled={saving}
                      onClick={() => void remove(cost.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {(cost.images ?? []).map((img) => (
                  <div key={`${cost.id}-${img.seq}`} className="relative group">
                    <OpsProofThumb url={img.url} alt={`${cost.label} proof ${img.seq}`} />
                    <button
                      type="button"
                      className="absolute -top-1 -right-1 h-5 w-5 text-[10px] bg-surface-panel border border-border-default"
                      disabled={saving}
                      title="Remove proof"
                      onClick={() => void removeImage(cost.id, img.seq)}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <label className="btn btn-secondary text-xs min-h-[36px] cursor-pointer inline-flex items-center">
                  Upload proof
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    multiple
                    className="sr-only"
                    disabled={saving}
                    onChange={(e) => {
                      void onUpload(cost.id, e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </li>
          );
        })}
        {!loading && costs.length === 0 ? (
          <li className="text-sm text-text-muted">No cost lines yet.</li>
        ) : null}
      </ul>

      <div className="border border-border-default bg-surface-panel p-3 space-y-3">
        <p className="text-sm font-semibold text-text-primary">Add cost line</p>
        <div className="flex flex-wrap gap-1.5">
          {COST_LABEL_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className="px-2 py-1 text-xs border border-border-default hover:border-accent-brand/50"
              onClick={() => setLabel(preset)}
            >
              {preset}
            </button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <div>
            <label className="text-xs text-text-secondary uppercase tracking-wide block mb-1">
              Label
            </label>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full border border-border-default bg-surface-bg px-2 py-2 min-h-[40px] text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-text-secondary uppercase tracking-wide block mb-1">
              Amount (HKD)
            </label>
            <input
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))}
              placeholder="0"
              className="w-full border border-border-default bg-surface-bg px-2 py-2 min-h-[40px] text-sm font-mono"
            />
          </div>
          <div>
            <label className="text-xs text-text-secondary uppercase tracking-wide block mb-1">
              Notes
            </label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-border-default bg-surface-bg px-2 py-2 min-h-[40px] text-sm"
            />
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary text-sm min-h-[40px]"
          disabled={saving}
          onClick={() => void saveNew()}
        >
          {saving ? 'Saving…' : 'Add cost'}
        </button>
      </div>
    </div>
  );
}
