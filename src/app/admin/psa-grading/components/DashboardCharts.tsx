'use client';

import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AdminBatch, AdminCustomerOrder, AdminPaymentSummary } from '@/lib/grading/admin-types';
import {
  approximateThroughputMonths,
  stageHistogram,
  unsettledCountSplit,
  unsettledMoneySplit,
} from '@/lib/grading/admin-dashboard-stats';

type Props = {
  batches: AdminBatch[];
  orders: AdminCustomerOrder[];
  paymentMap: Record<string, AdminPaymentSummary>;
  /** false = grader: unpaid order/card counts instead of HKD. */
  showMoneyAmounts?: boolean;
};

const AXIS = { fill: 'var(--color-text-muted)', fontSize: 11 };
const GRID = { stroke: 'var(--color-border-default)', strokeOpacity: 0.5 };
const TOOLTIP_STYLE = {
  backgroundColor: 'var(--color-surface-panel)',
  border: '1px solid var(--color-border-default)',
  color: 'var(--color-text-primary)',
  fontSize: 12,
};

function ChartPanel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="panel p-4 space-y-3 min-h-[280px] min-w-0 overflow-hidden">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-text-primary truncate">{title}</h3>
        <p className="text-xs text-text-muted mt-0.5 truncate">{subtitle}</p>
      </div>
      {/* min-w-0 + absolute chart: ResponsiveContainer must get a real width on resize */}
      <div className="relative h-[220px] w-full min-w-0">
        <div className="absolute inset-0 min-w-0">{children}</div>
      </div>
    </section>
  );
}

export default function DashboardCharts({
  batches,
  orders,
  paymentMap,
  showMoneyAmounts = true,
}: Props) {
  const stageData = useMemo(() => stageHistogram(batches), [batches]);
  const money = useMemo(
    () => unsettledMoneySplit(orders, batches, paymentMap),
    [orders, batches, paymentMap],
  );
  const counts = useMemo(
    () => unsettledCountSplit(orders, batches, paymentMap),
    [orders, batches, paymentMap],
  );
  const moneyData = useMemo(
    () => [
      { key: 'Pre-pickup', amount: money.unpaidPrePickupHkd },
      { key: 'At pickup', amount: money.unsettledAtPickupHkd },
    ],
    [money],
  );
  const unpaidCountData = useMemo(
    () => [
      {
        key: 'Pre-pickup',
        orders: counts.unpaidPrePickupOrders,
        cards: counts.unpaidPrePickupCards,
      },
      {
        key: 'At pickup',
        orders: counts.unsettledAtPickupOrders,
        cards: counts.unsettledAtPickupCards,
      },
    ],
    [counts],
  );
  const throughput = useMemo(() => approximateThroughputMonths(orders), [orders]);

  return (
    <div className="grid gap-3 min-w-0 lg:grid-cols-3">
      <ChartPanel title="Batches by stage" subtitle="Current pipeline position">
        <ResponsiveContainer width="100%" height="100%" debounce={50}>
          <BarChart data={stageData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid {...GRID} vertical={false} />
            <XAxis dataKey="shortLabel" tick={AXIS} axisLine={false} tickLine={false} interval={0} />
            <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} width={28} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value) => [value ?? 0, 'Batches']}
              labelFormatter={(_, payload) => {
                const row = payload?.[0]?.payload as { label?: string } | undefined;
                return row?.label ?? '';
              }}
            />
            <Bar dataKey="count" fill="var(--color-accent-brand)" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      {showMoneyAmounts ? (
        <ChartPanel
          title="Unsettled money"
          subtitle="Outstanding HKD by unpaid-queue rules"
        >
          <ResponsiveContainer width="100%" height="100%" debounce={50}>
            <BarChart data={moneyData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid {...GRID} vertical={false} />
              <XAxis dataKey="key" tick={AXIS} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS} axisLine={false} tickLine={false} width={44} />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={(value) => [`HKD ${Number(value ?? 0).toLocaleString()}`, 'Outstanding']}
              />
              <Bar dataKey="amount" fill="var(--color-accent-warn)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
      ) : (
        <ChartPanel
          title="Still unpaid"
          subtitle="Orders / cards in unpaid queue (not HKD)"
        >
          <ResponsiveContainer width="100%" height="100%" debounce={50}>
            <BarChart data={unpaidCountData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid {...GRID} vertical={false} />
              <XAxis dataKey="key" tick={AXIS} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} width={28} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="orders" name="Orders" fill="var(--color-accent-warn)" radius={[2, 2, 0, 0]} />
              <Bar dataKey="cards" name="Cards" fill="var(--color-accent-brand)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
      )}

      <ChartPanel
        title="Throughput (~6 mo)"
        subtitle="Monthly intake — unique customers + cards (order created)"
      >
        <ResponsiveContainer width="100%" height="100%" debounce={50}>
          <LineChart data={throughput} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid {...GRID} vertical={false} />
            <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} width={28} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line
              type="monotone"
              dataKey="customers"
              name="Customers"
              stroke="var(--color-accent-brand)"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="cards"
              name="Cards"
              stroke="var(--color-accent-success)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartPanel>
    </div>
  );
}
