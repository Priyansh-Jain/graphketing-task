import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMoney } from '@/lib/format';

// Chart colours (Tailwind values): one hue for the single series, quiet greys for the frame.
const BAR_COLOR = '#4f46e5'; // brand-600
const BAR_HOVER_COLOR = '#6366f1'; // brand-500
const GRID_COLOR = '#e2e8f0'; // slate-200
const AXIS_TEXT_COLOR = '#475569'; // slate-600

// The API reports days in UTC ("2026-12-21"), so they are formatted in UTC too.
const dayFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const formatDay = (dateKey) => dayFormatter.format(new Date(dateKey));

const compactMoney = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const formatAxisMoney = (cents) => compactMoney.format(cents / 100);

/**
 * Revenue per day as a column chart, with the same numbers available as a table
 * underneath (for screen readers, and for anyone who wants the exact values).
 *
 * @param {{ days: { date: string, revenue: number, orders: number }[] }} props Amounts in cents
 */
export function RevenueChart({ days }) {
  return (
    <figure>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={days} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={GRID_COLOR} />
            <XAxis
              dataKey="date"
              tickFormatter={formatDay}
              tick={{ fill: AXIS_TEXT_COLOR, fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: GRID_COLOR }}
              minTickGap={16}
            />
            <YAxis
              tickFormatter={formatAxisMoney}
              tick={{ fill: AXIS_TEXT_COLOR, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={56}
            />
            <Tooltip content={<DayTooltip />} cursor={{ fill: '#f1f5f9' }} />
            <Bar
              dataKey="revenue"
              fill={BAR_COLOR}
              activeBar={{ fill: BAR_HOVER_COLOR }}
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium text-brand-700">Show as table</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-600">
              <th scope="col" className="py-2 font-semibold">
                Day (UTC)
              </th>
              <th scope="col" className="py-2 text-right font-semibold">
                Paid orders
              </th>
              <th scope="col" className="py-2 text-right font-semibold">
                Revenue
              </th>
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day.date} className="border-b border-slate-100">
                <td className="py-1.5">{formatDay(day.date)}</td>
                <td className="py-1.5 text-right tabular-nums">{day.orders}</td>
                <td className="py-1.5 text-right tabular-nums">{formatMoney(day.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** Shown when a column is hovered or reached with the keyboard: the amount first, then the context. */
function DayTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const day = payload[0].payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md">
      <p className="text-sm font-semibold text-slate-900">{formatMoney(day.revenue)}</p>
      <p className="text-xs text-slate-600">
        {formatDay(day.date)} · {day.orders} {day.orders === 1 ? 'order' : 'orders'}
      </p>
    </div>
  );
}
