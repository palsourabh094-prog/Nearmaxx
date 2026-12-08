'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dateKey, money } from '@/lib/logic';
import type { Booking } from '@/lib/types';

export function Trend({
  rows,
  field = 'gross',
}: {
  rows: Booking[];
  field?: 'gross' | 'net' | 'fee' | 'count';
}) {
  const intervals = Array.from({ length: 6 }, (_, index) => {
    const first = dateKey((index - 5) * 7 - 6);
    return {
      first,
      last: dateKey((index - 5) * 7),
      label: new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        timeZone: 'Asia/Kolkata',
      }).format(new Date(first + 'T12:00:00+05:30')),
      value: 0,
    };
  });
  rows.forEach((row) => {
    if (field !== 'count' && row.status !== 'Completed') return;
    const key =
      field === 'count'
        ? row.date
        : dateKey(0, new Date(row.completedAt ?? row.date + 'T12:00:00+05:30'));
    const bucket = intervals.find(
      (item) => item.first <= key && item.last >= key,
    );
    if (bucket) {
      const fee = Math.round(row.price * row.commission) / 100;
      bucket.value +=
        field === 'net'
          ? row.price - fee
          : field === 'fee'
            ? fee
            : field === 'count'
              ? 1
              : row.price;
    }
  });
  return (
    <div className="trend" aria-label="Six-week trend" role="img">
      <ResponsiveContainer
        width="100%"
        height={246}
        minWidth={1}
        initialDimension={{ width: 480, height: 246 }}
      >
        <AreaChart
          data={intervals}
          margin={{ top: 12, right: 18, bottom: 0, left: 4 }}
        >
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 4"
            stroke="var(--line)"
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: 'var(--muted)' }}
            minTickGap={12}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--muted)' }}
            axisLine={false}
            tickLine={false}
            width={50}
            tickFormatter={(value) =>
              field === 'count'
                ? String(value)
                : value >= 1000
                  ? `₹${+(value / 1000).toFixed(1)}k`
                  : `₹${value}`
            }
            allowDecimals={false}
          />
          <Tooltip
            formatter={(value) => [
              field === 'count' ? Number(value) : money(Number(value)),
              field === 'count'
                ? 'Bookings'
                : field === 'net'
                  ? 'Net earnings'
                  : field === 'fee'
                    ? 'Platform fees'
                    : 'GMV',
            ]}
          />
          <Area
            dataKey="value"
            type="monotone"
            stroke="var(--ink)"
            strokeWidth={2.6}
            fill="var(--surface-selected)"
            fillOpacity={0.9}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
      <details className="chart-data">
        <summary>View chart values</summary>
        <dl className="definition-list">
          {intervals.map((point) => (
            <div key={point.first}>
              <dt>Week of {point.label}</dt>
              <dd>{field === 'count' ? point.value : money(point.value)}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}
