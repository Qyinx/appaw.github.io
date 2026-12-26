'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  createOpsPartner,
  listOpsPartnersAdmin,
  updateOpsPartner,
  type OpsPartnerAdmin,
} from '@/lib/grading/admin-api';
import { normalizeHttpsUrl } from '@/lib/grading/safe-url';

const emptyForm = {
  name: '',
  slug: '',
  addressLine: '',
  mapsUrl: '',
  instagramUrl: '',
};

export default function StoresAdminClient() {
  const [partners, setPartners] = useState<OpsPartnerAdmin[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    setError('');
    setPartners(await listOpsPartnersAdmin());
  }, []);

  useEffect(() => {
    void reload().catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, [reload]);

  const onCreate = async () => {
    setBusy(true);
    setError('');
    try {
      const mapsUrl = form.mapsUrl.trim() ? normalizeHttpsUrl(form.mapsUrl) : null;
      if (form.mapsUrl.trim() && !mapsUrl) {
        throw new Error('Maps URL must be a valid https:// link');
      }
      const instagramUrl = form.instagramUrl.trim()
        ? normalizeHttpsUrl(form.instagramUrl)
        : null;
      if (form.instagramUrl.trim() && !instagramUrl) {
        throw new Error('Instagram URL must be a valid https:// link');
      }
      await createOpsPartner({
        name: form.name,
        slug: form.slug || undefined,
        addressLine: form.addressLine || undefined,
        mapsUrl: mapsUrl || undefined,
        instagramUrl: instagramUrl || undefined,
      });
      setForm(emptyForm);
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (partner: OpsPartnerAdmin) => {
    setBusy(true);
    setError('');
    try {
      await updateOpsPartner(partner.id, { isActive: !partner.isActive });
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <header>
        <h1 className="text-2xl font-semibold">Stores / Partners</h1>
        <p className="text-sm text-text-muted mt-1">Create and activate intake locations.</p>
      </header>

      {error && (
        <p className="admin-banner admin-banner--danger" role="alert">
          {error}
        </p>
      )}

      <section className="border border-border-default bg-surface-panel p-4 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">New store</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="store-name" className="admin-field-label">Name</label>
            <input
              id="store-name"
              className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
              placeholder="e.g. POKU"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="store-slug" className="admin-field-label">Slug (optional)</label>
            <input
              id="store-slug"
              className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
              placeholder="Auto from name if blank"
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="store-address" className="admin-field-label">Address</label>
            <input
              id="store-address"
              className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
              value={form.addressLine}
              onChange={(e) => setForm((f) => ({ ...f, addressLine: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="store-maps-url" className="admin-field-label">Maps URL</label>
            <input
              id="store-maps-url"
              className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
              placeholder="https://…"
              value={form.mapsUrl}
              onChange={(e) => setForm((f) => ({ ...f, mapsUrl: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="store-instagram-url" className="admin-field-label">Instagram URL</label>
            <input
              id="store-instagram-url"
              className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
              placeholder="https://…"
              value={form.instagramUrl}
              onChange={(e) => setForm((f) => ({ ...f, instagramUrl: e.target.value }))}
            />
          </div>
        </div>
        <button type="button" className="btn btn-primary min-h-[44px]" disabled={busy || !form.name.trim()} onClick={() => void onCreate()}>
          {busy ? 'Saving…' : 'Create store'}
        </button>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">All stores</h2>
        <ul className="divide-y divide-border-default border border-border-default">
          {partners.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4 bg-surface-panel">
              <div>
                <p className="font-medium">{p.name}</p>
                <p className="text-xs text-text-muted font-mono">{p.slug}</p>
                {p.addressLine && <p className="text-sm text-text-secondary mt-1">{p.addressLine}</p>}
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs uppercase tracking-wide ${p.isActive ? 'text-accent-brand' : 'text-text-muted'}`}>
                  {p.isActive ? 'Active' : 'Inactive'}
                </span>
                <button
                  type="button"
                  className="px-3 py-2 text-sm border border-border-default min-h-[40px]"
                  disabled={busy}
                  onClick={() => void toggleActive(p)}
                >
                  {p.isActive ? 'Disable' : 'Enable'}
                </button>
              </div>
            </li>
          ))}
          {!partners.length && <li className="p-4 text-sm text-text-muted">No stores yet.</li>}
        </ul>
      </section>
    </div>
  );
}
