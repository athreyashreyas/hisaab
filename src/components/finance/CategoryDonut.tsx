import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { formatINR, formatCompactINR } from '../../lib/money';

export interface CategoryArc {
  key: string;
  name: string;
  color: string;
  total: number; // paise
  share: number; // 0..1
}

/**
 * The month's spending as a ring, sitting above the category list it shares its
 * data with.
 *
 * The list answers "how much did Food take"; the ring answers "how much of the
 * month was Food", which a column of amounts makes you work out for yourself.
 * It is a ring rather than a full pie so the month total can sit in the hole,
 * the same way Home's "Where it went" strip reads. Colours come from the
 * categories themselves, so a slice and its row match without a legend.
 */
export function CategoryDonut({ data, total }: { data: CategoryArc[]; total: number }) {
  const lead = data[0];
  return (
    <div className="relative h-[196px] w-full pt-3">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="name"
            innerRadius="62%"
            outerRadius="94%"
            startAngle={90}
            endAngle={-270}
            paddingAngle={1}
            // A category worth a few rupees still deserves a sliver you can see
            // and tap; without this it collapses to a hairline.
            minAngle={3}
            stroke="none"
            isAnimationActive={false}
          >
            {data.map((d) => (
              <Cell key={d.key} fill={d.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: '1px solid #E0DCD2',
              background: '#FDFCF9',
              fontSize: 12,
              boxShadow: '0 4px 6px -1px rgba(35,25,15,0.08)',
            }}
            itemStyle={{ color: '#1A1A18' }}
            formatter={(value: number, name: string) => [
              `${formatINR(value)} · ${Math.round((value / Math.max(1, total)) * 100)}%`,
              name,
            ]}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* The hole carries the figure the ring is a breakdown of. pointer-events
          are off so it never steals a tap meant for a slice. */}
      <div
        className="pointer-events-none absolute inset-0 grid place-content-center text-center"
        role="img"
        aria-label={
          lead
            ? `Spending by category. ${lead.name} is the largest at ${Math.round(lead.share * 100)} percent.`
            : 'Spending by category'
        }
      >
        <span className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ink-500">
          Spent
        </span>
        <span className="mt-0.5 font-serif text-[19px] tabular-nums text-ink-900">
          {formatCompactINR(total)}
        </span>
      </div>
    </div>
  );
}
