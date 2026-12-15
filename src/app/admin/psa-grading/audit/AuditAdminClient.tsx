'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { listOpsAuditLogs, type OpsAuditLog } from '@/lib/grading/admin-api';

export default function AuditAdminClient() {
  const [logs, setLogs] = useState<OpsAuditLog[]>([]);
  const [action, setAction] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      setLogs(await listOpsAuditLogs({ action: action || undefined, limit: 100 }));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [action]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <div className="space-y-6 max-w-5xl">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Audit log</h1>
          <p className="text-sm text-text-muted mt-1">Price, payment, and permission changes.</p>
        </div>
        <div className="flex gap-2">
          <input
            className="border border-border-default bg-surface-bg px-3 py-2 min-h-[44px] text-sm"
            placeholder="Filter action"
            value={action}
            onChange={(e) => setAction(e.target.value)}
          />
          <button type="button" className="btn btn-primary min-h-[44px]" disabled={busy} onClick={() => void reload()}>
            Refresh
          </button>
        </div>
      </header>

      {error && <p className="text-accent-danger text-sm">{error}</p>}

      <ul className="divide-y divide-border-default border border-border-default">
        {logs.map((log) => (
          <li key={log.id} className="p-4 bg-surface-panel space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-sm text-accent-brand">{log.action}</p>
              <p className="text-xs text-text-muted font-mono">{log.createdAt}</p>
            </div>
            <p className="text-sm">
              {log.actorDisplayName || log.actorEmail || log.actorId}
              <span className="text-text-muted"> · </span>
              {log.targetType}/{log.targetId}
            </p>
            {(log.beforeData != null || log.afterData != null) && (
              <pre className="text-xs text-text-secondary overflow-x-auto mt-2 whitespace-pre-wrap">
                {JSON.stringify({ before: log.beforeData, after: log.afterData }, null, 2)}
              </pre>
            )}
          </li>
        ))}
        {!logs.length && !busy && <li className="p-4 text-sm text-text-muted">No audit rows yet.</li>}
      </ul>
    </div>
  );
}
