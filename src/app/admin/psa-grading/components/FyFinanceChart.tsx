'use client';

import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AdminFyMonthRow } from '@/lib/grading/admin-types';

type Props = {
  monthly: AdminFyMonthRow[];
};

const AXIS = { fill: 'var(--color-text-muted)', fontSize: 11 };
const GRID = { stroke: 'var(--color-border-default)', strokeOpacity: 0.5 };
const TOOLTIP_STYLE = {
  backgroundColor: 'var(--color-surface-panel)',
  border: '1px solid var(--color-border-default)',
  color: 'var(--color-text-primary)',
  fontSize: 12,
};

function monthLabel(ym: string): string {
  const [y, m] = ym.split('-');
  if (!y || !m) return ym;
  const d = new Date(Date.UTC(Number(y), Number(m) - 1, 1));
  return d.toLocaleDateString(undefined, { month: 'short', year: '2-digit', timeZone: 'UTC' });
}

export default function FyFinanceChart({ monthly }: Props) {
  const data = useMemo(
    () =>
      monthly.map((row) => ({
        ...row,
        label: monthLabel(row.month),
      })),
    [monthly],
  );

  if (data.length === 0) {
    return (
      <section className="panel p-4 min-w-0">
        <h3 className="text-sm font-semibold text-text-primary">Monthly benefit vs cost</h3>
        <p className="text-xs text-text-muted mt-2">No batches in this FY yet.</p>
      </section>
    );
  }

  return (
    <section className="panel p-4 space-y-3 min-w-0 overflow-hidden">
      <div>
        <h3 className="text-sm font-semibold text-text-primary">Monthly benefit vs cost</h3>
        <p className="text-xs text-text-muted mt-0.5">
          Benefit = customer received; cost = manual lines (by batch create month)
        </p>
      </div>
      <div className="relative h-[260px] w-full min-w-0">
        <div className="absolute inset-0 min-w-0">
          <ResponsiveContainer width="100%" height="100%" debounce={50}>
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid {...GRID} vertical={false} />
              <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS} axisLine={false} tickLine={false} width={48} />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={(value) => [`HKD ${Number(value ?? 0).toLocaleString()}`, '']}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="benefitHkd" name="Benefit" fill="var(--color-accent-success)" radius={[2, 2, 0, 0]} />
              <Bar dataKey="costHkd" name="Cost" fill="var(--color-accent-warn)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
