import { useMemo, useState } from 'react';
import { format, startOfWeek, addDays, subMonths } from 'date-fns';
import { ArrowUp, ArrowDown, Check, X, Plus, ChevronRight } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, SectionHeader } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';
import { Money } from '../components/ui/Money';
import { Badge } from '../components/ui/Badge';
import { TrendChart, type TrendPoint } from '../components/finance/TrendChart';
import { CategoryDonut, type CategoryArc } from '../components/finance/CategoryDonut';
import { PaceBar } from '../components/finance/PaceBar';
import { Segmented } from '../components/add/Pickers';
import {
  useTransactions,
  useCategories,
  useCategoryMap,
  useAccountMap,
  useRecurringRules,
} from '../hooks/useData';
import { categoryBreakdown, categoryPace } from '../lib/budget';
import {
  anchorFor,
  cadenceLabel,
  detectRecurring,
  firstDueFromToday,
  merchantKey,
  monthlyEquivalent,
  rollForward,
  ruleType,
  type DetectedRule,
} from '../lib/recurrence';
import { monthBounds } from '../lib/dates';
import { formatINR, formatCompactINR } from '../lib/money';
import { createRecurringRule } from '../lib/repo';
import { RecurringSheet } from '../components/finance/RecurringSheet';
import type { RecurringRule, Transaction } from '../types';

type Granularity = 'day' | 'week' | 'month';

export function InsightsPage() {
  const txns = useTransactions();
  const categories = useCategories();
  const categoryMap = useCategoryMap();
  const accountMap = useAccountMap();
  const rules = useRecurringRules();
  const [gran, setGran] = useState<Granularity>('day');
  const [recurringSheet, setRecurringSheet] = useState<{ open: boolean; editing: RecurringRule | null }>({
    open: false,
    editing: null,
  });

  const now = new Date();
  const { start, end } = monthBounds(now);
  const prev = monthBounds(subMonths(now, 1));

  const thisMonth = useMemo(
    () => txns.filter((t) => t.date >= start && t.date < end),
    [txns, start, end]
  );
  const lastMonth = useMemo(
    () => txns.filter((t) => t.date >= prev.start && t.date < prev.end),
    [txns, prev.start, prev.end]
  );

  const trend = useMemo(() => buildTrend(txns, gran, now), [txns, gran]);

  const slices = categoryBreakdown(txns, start, end, new Set(categoryMap.keys()));
  const spentTotal = slices.reduce((s, x) => s + x.total, 0);

  // The ring and the list read from the same slices, so a colour, a name and an
  // amount can never disagree between them.
  const arcs: CategoryArc[] = slices.map((s) => {
    const cat = s.categoryId ? categoryMap.get(s.categoryId) : undefined;
    return {
      key: s.categoryId ?? 'none',
      name: cat?.name ?? 'Uncategorised',
      color: cat?.color ?? '#6B6960',
      total: s.total,
      share: s.share,
    };
  });

  // Answer-first figures for the hero: month total (above), its month-over-month
  // change, and the running daily average.
  const lastSpent = useMemo(
    () => lastMonth.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [lastMonth]
  );
  const momDelta = lastSpent > 0 ? (spentTotal - lastSpent) / lastSpent : null;
  const dailyAvg = Math.round(spentTotal / Math.max(1, now.getDate()));

  // Month-over-month per category.
  const lastByCat = new Map<string | null, number>();
  for (const t of lastMonth) {
    if (t.type !== 'expense') continue;
    lastByCat.set(t.category_id, (lastByCat.get(t.category_id) ?? 0) + t.amount);
  }

  // Budget pacing for categories that have a budget set.
  const spentByCat = new Map<string, number>();
  for (const t of thisMonth) {
    if (t.type !== 'expense' || !t.category_id) continue;
    spentByCat.set(t.category_id, (spentByCat.get(t.category_id) ?? 0) + t.amount);
  }
  const budgeted = categories.filter((c) => c.monthly_budget && c.monthly_budget > 0);

  // Recurring: confirmed rules + fresh detections not yet a rule.
  const detected = useMemo(() => detectRecurring(txns), [txns]);
  const confirmed = rules.filter((r) => r.confirmed && r.active);
  const knownMerchants = new Set(rules.map((r) => merchantKey(r.merchant)));
  const suggestions = detected.filter((d) => !knownMerchants.has(merchantKey(d.merchant)));
  // What goes out every month, so a salary set to repeat doesn't read as a
  // commitment.
  const bills = confirmed.filter((r) => ruleType(r) === 'expense');
  const monthlyCommitted = bills.reduce(
    (s, r) => s + monthlyEquivalent(r.amount, r.cadence, r.interval),
    0
  );

  if (txns.length === 0) {
    return (
      <div>
        <PageHeader kicker="Patterns & pacing" title="Insights" />
        <Card className="mt-4">
          <EmptyState
            icon="pie-chart"
            title="Insights arrive with your entries"
            body="Log a few expenses and this fills with trends, breakdowns, and budget pacing."
          />
        </Card>
        <SectionHeader title="Recurring" subtle action={<AddRecurringButton onClick={() => setRecurringSheet({ open: true, editing: null })} />} />
        <Card>
          <EmptyState
            icon="repeat"
            title="Add a recurring payment"
            body="Rent, subscriptions, SIPs: add them here and they'll count toward “Bills to come”."
          />
        </Card>
        <RecurringSheet
          open={recurringSheet.open}
          editing={recurringSheet.editing}
          onClose={() => setRecurringSheet({ open: false, editing: null })}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader kicker="Patterns & pacing" title="Insights" />

      {/* Answer-first: the month total, its MoM change and daily average lead,
          before any chart or breakdown. */}
      <div className="relative mt-3 overflow-hidden rounded-sheet bg-gradient-to-br from-teal-600 to-teal-500 p-5 text-[color:var(--on-primary)] shadow">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/[0.06]" />
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] opacity-80">
              Spent in {format(now, 'MMMM')}
            </div>
            <Money paise={spentTotal} className="mt-1 block text-[34px] leading-none" />
          </div>
          <div className="shrink-0 text-right">
            {momDelta !== null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.16] px-2.5 py-1 text-[12px] font-semibold">
                {momDelta >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                {Math.round(Math.abs(momDelta) * 100)}% vs {format(subMonths(now, 1), 'MMM')}
              </span>
            )}
            <div className="mt-1.5 text-[11.5px] tabular-nums opacity-85">
              {formatINR(dailyAvg)} / day avg
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3">
        <Segmented
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
          value={gran}
          onChange={(v) => setGran(v as Granularity)}
        />
      </div>

      <Card className="mt-3">
        <div className="flex items-baseline justify-between px-4 pt-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-500">
            Spending over time
          </span>
          <span className="text-[12px] tabular-nums text-ink-500">
            {formatCompactINR(trend.reduce((s, p) => s + p.spent, 0))} total
          </span>
        </div>
        <TrendChart data={trend} />
      </Card>

      {spentTotal > 0 && (
        <>
          <SectionHeader title="By category" subtle />
          {/* One card: the ring, then the same categories as rows under it, so
              the list doubles as the legend. */}
          <Card className="overflow-hidden">
            <CategoryDonut data={arcs} total={spentTotal} />
            <div className="mt-2 divide-y divide-parchment-200 border-t border-parchment-200">
              {slices.map((s) => {
                const cat = s.categoryId ? categoryMap.get(s.categoryId) : undefined;
                const lastVal = lastByCat.get(s.categoryId) ?? 0;
                const delta = lastVal > 0 ? (s.total - lastVal) / lastVal : null;
                return (
                  <div key={s.categoryId ?? 'none'} className="flex items-center gap-3 px-4 py-3">
                    <span
                      className="grid h-8 w-8 place-items-center rounded-[9px]"
                      style={{ backgroundColor: `${cat?.color ?? '#6B6960'}22`, color: cat?.color ?? '#6B6960' }}
                    >
                      <Icon name={cat?.icon ?? 'circle-dashed'} size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[13.5px] font-semibold text-ink-900">
                          {cat?.name ?? 'Uncategorised'}
                        </span>
                        {delta !== null && Math.abs(delta) >= 0.01 && <DeltaChip delta={delta} />}
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-parchment-200">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.round(s.share * 100)}%`, backgroundColor: cat?.color ?? '#6B6960' }}
                        />
                      </div>
                    </div>
                    <Money paise={s.total} className="text-[13.5px] font-semibold text-ink-900" />
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}

      {budgeted.length > 0 && (
        <>
          <SectionHeader title="Budget pacing" subtle />
          <Card className="divide-y divide-parchment-200 overflow-hidden">
            {budgeted.map((c) => (
              <PaceBar
                key={c.id}
                category={c}
                pace={categoryPace(c.id, c.monthly_budget!, spentByCat.get(c.id) ?? 0, now)}
              />
            ))}
          </Card>
        </>
      )}

      <SectionHeader
        title="Recurring"
        subtle
        action={
          <div className="flex items-center gap-3">
            {bills.length > 0 && (
              <span className="text-[12px] tabular-nums text-ink-500">
                {formatINR(monthlyCommitted)}/mo committed
              </span>
            )}
            <AddRecurringButton onClick={() => setRecurringSheet({ open: true, editing: null })} />
          </div>
        }
      />
      {confirmed.length === 0 && suggestions.length === 0 ? (
        <Card>
          <EmptyState
            icon="repeat"
            title="No recurring bills yet"
            body="Add rent, subscriptions or SIPs with the “Add” button, or let Hisaab suggest one once a merchant repeats on a regular cadence."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {suggestions.length > 0 && (
            <Card className="overflow-hidden">
              <div className="border-b border-parchment-200 bg-teal-50 px-4 py-2 text-[12px] font-semibold text-teal-700">
                Detected, confirm to track
              </div>
              <div className="divide-y divide-parchment-200">
                {suggestions.map((d) => (
                  <div key={d.merchant} className="flex items-center gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-semibold text-ink-900">{d.merchant}</div>
                      <div className="text-[11.5px] capitalize text-ink-500">
                        {d.cadence} · {d.occurrences} times · ~{formatINR(d.amount)}
                      </div>
                    </div>
                    <button
                      onClick={() => void saveDetected(d, true)}
                      aria-label={`Track ${d.merchant} as recurring`}
                      className="grid h-8 w-8 place-items-center rounded-full bg-moss-100 text-moss-600"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      onClick={() => void saveDetected(d, false)}
                      aria-label={`Dismiss ${d.merchant}`}
                      className="grid h-8 w-8 place-items-center rounded-full bg-parchment-200 text-ink-500"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {confirmed.length > 0 && (
            <Card className="divide-y divide-parchment-200 overflow-hidden">
              {confirmed.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRecurringSheet({ open: true, editing: r })}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-parchment-100"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-amber-100 text-amber-600">
                    <Icon name="repeat" size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13.5px] font-semibold text-ink-900">{r.merchant}</div>
                    <div className="text-[11.5px] text-ink-500">
                      {cadenceLabel(r.cadence, r.interval)} · next {format(r.next_due, 'd MMM')} ·{' '}
                      {accountMap.get(r.account_id)?.name ?? '-'}
                    </div>
                  </div>
                  <Money paise={r.amount} className="text-[13.5px] font-semibold text-ink-900" />
                  <ChevronRight size={16} className="shrink-0 text-ink-250" />
                </button>
              ))}
            </Card>
          )}
        </div>
      )}

      <RecurringSheet
        open={recurringSheet.open}
        editing={recurringSheet.editing}
        onClose={() => setRecurringSheet({ open: false, editing: null })}
      />
    </div>
  );
}

function AddRecurringButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[12px] font-semibold text-teal-700 transition-colors hover:bg-teal-100"
    >
      <Plus size={13} />
      Add
    </button>
  );
}

function DeltaChip({ delta }: { delta: number }) {
  const up = delta > 0;
  return (
    <Badge tone={up ? 'over' : 'ok'} className="shrink-0">
      {up ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
      {Math.round(Math.abs(delta) * 100)}%
    </Badge>
  );
}

/**
 * Turn a detection into a rule. Accepting tracks it; dismissing still writes an
 * inactive rule, which is what stops the same suggestion coming back on every
 * visit. Either way the anchor has to follow the cadence: a weekly rule pins to
 * a day of the week, everything else to a day of the month.
 */
function saveDetected(d: DetectedRule, confirmed: boolean) {
  const next_due = rollForward(firstDueFromToday(d.cadence), d.cadence);
  return createRecurringRule({
    merchant: d.merchant,
    amount: d.amount,
    category_id: d.category_id,
    account_id: d.account_id,
    cadence: d.cadence,
    anchor: anchorFor(d.cadence, next_due),
    next_due,
    confirmed,
    active: confirmed,
  });
}

/** Build a spend-over-time series at the chosen granularity. */
function buildTrend(txns: Transaction[], gran: Granularity, ref: Date): TrendPoint[] {
  const expenses = txns.filter((t) => t.type === 'expense');
  const bucket = new Map<string, { label: string; spent: number; order: number }>();

  if (gran === 'day') {
    const { start } = monthBounds(ref);
    const days = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(i + 1);
      // Real date stamps ("1 Jul") rather than bare day numbers; the axis thins
      // them to start/mid/end via preserveStartEnd + minTickGap.
      bucket.set(format(d, 'yyyy-MM-dd'), { label: format(d, 'd MMM'), spent: 0, order: i });
    }
    for (const t of expenses) {
      const key = format(t.date, 'yyyy-MM-dd');
      const b = bucket.get(key);
      if (b) b.spent += t.amount;
    }
  } else if (gran === 'week') {
    // Key by the week-start date, not 'yyyy-ww': calendar year + week-of-year
    // disagree near a year boundary (a late-Dec week can format as "2026-01"),
    // and the week-start date is both unambiguous and self-sorting.
    for (let i = 7; i >= 0; i--) {
      const ws = startOfWeek(addDays(ref, -i * 7), { weekStartsOn: 1 });
      bucket.set(format(ws, 'yyyy-MM-dd'), { label: format(ws, 'd MMM'), spent: 0, order: 7 - i });
    }
    for (const t of expenses) {
      const ws = startOfWeek(new Date(t.date), { weekStartsOn: 1 });
      const b = bucket.get(format(ws, 'yyyy-MM-dd'));
      if (b) b.spent += t.amount;
    }
  } else {
    for (let i = 5; i >= 0; i--) {
      const m = subMonths(ref, i);
      bucket.set(format(m, 'yyyy-MM'), { label: format(m, 'MMM'), spent: 0, order: 5 - i });
    }
    for (const t of expenses) {
      const b = bucket.get(format(new Date(t.date), 'yyyy-MM'));
      if (b) b.spent += t.amount;
    }
  }

  return [...bucket.values()].sort((a, b) => a.order - b.order).map((b) => ({ label: b.label, spent: b.spent }));
}
