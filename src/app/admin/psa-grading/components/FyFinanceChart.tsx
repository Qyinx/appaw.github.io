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
import { formatHkd } from '@/lib/grading/admin-format';
import type { AdminFyMonthRow } from '@/lib/grading/admin-types';

type ExtremeValue = {
  label: string;
  series: 'Benefit' | 'Cost';
  value: number;
  basis: string;
};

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

  // A single huge month (often an extra-zero keying error) rescales the axis
  // and flattens every other bar. Flag values far above the typical month so
  // the compression is explained instead of looking like the rest vanished.
  const extremes = useMemo<ExtremeValue[]>(() => {
    const peaks = data
      .map((row) => Math.max(row.benefitHkd, row.costHkd))
      .filter((v) => v > 0)
      .sort((a, b) => a - b);
    if (peaks.length < 2) return [];
    const mid = Math.floor(peaks.length / 2);
    const median =
      peaks.length % 2 ? peaks[mid] : (peaks[mid - 1] + peaks[mid]) / 2;
    const highest = peaks[peaks.length - 1];
    const secondHighest = peaks[peaks.length - 2];
    return data.flatMap((row) =>
      (
        [
          { label: row.label, series: 'Benefit' as const, value: row.benefitHkd },
          { label: row.label, series: 'Cost' as const, value: row.costHkd },
        ] satisfies Array<Omit<ExtremeValue, 'basis'>>
      )
        .filter(
          (e) =>
            e.value > 0 &&
            ((median > 0 && e.value >= 4 * median) ||
              (e.value === highest && secondHighest > 0 && e.value >= 5 * secondHighest)),
        )
        .map((e) => ({
          ...e,
          basis:
            median > 0 && e.value >= 4 * median
              ? `${(e.value / median).toFixed(1)}× the median monthly peak`
              : `${(e.value / secondHighest).toFixed(1)}× the next-highest month`,
        })),
    );
  }, [data]);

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
              <YAxis
                tick={AXIS}
                axisLine={false}
                tickLine={false}
                width={56}
                tickFormatter={(value: number) =>
                  new Intl.NumberFormat('en-HK', {
                    notation: 'compact',
                    maximumFractionDigits: 1,
                  }).format(value)
                }
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={(value, name) => [formatHkd(Number(value ?? 0)), name]}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="benefitHkd" name="Benefit" fill="var(--color-accent-success)" radius={[2, 2, 0, 0]} />
              <Bar dataKey="costHkd" name="Cost" fill="var(--color-accent-warn)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      {extremes.length > 0 ? (
        <div
          className="border border-accent-warn/40 bg-accent-warn/10 px-3 py-2 text-xs text-accent-warn"
          role="status"
        >
          {extremes.map((e) => (
            <p key={`${e.label}-${e.series}`}>
              <span aria-hidden="true">⚠ </span>
              <span className="font-semibold">Extreme value:</span> {e.label} {e.series}{' '}
              {formatHkd(e.value)} is {e.basis}. The axis is scaled to it, so other
              months look compressed — check for a keying error (e.g. an extra zero)
              before reading the rest of the chart.
            </p>
          ))}
        </div>
      ) : null}
    </section>
  );
}
