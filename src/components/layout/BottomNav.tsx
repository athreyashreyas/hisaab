import { Link, useLocation } from 'react-router-dom';
import { Icon } from '../ui/Icon';
import { navItems, isNavItemActive } from './navItems';
import { cn } from '../../lib/cn';
import { softTick } from './softTick';

// The highlight takes 27% of the bar, the proportion Audible uses, so it reads as
// a wide, easy pill. With five tabs that is more than an even share: the current
// tab opens out to fit it and the others close up a little, on the same curve.
const PILL = 27;
const REST = (100 - PILL) / (navItems.length - 1);

/**
 * Phone bottom nav: five destinations, Settings on the right. The add
 * button is a floating button over the bottom-right corner (see Fab), so this
 * bar is purely for navigation.
 *
 * It floats: a rounded capsule clear of every screen edge, with the page
 * scrolling on underneath. One highlight slides between the tabs.
 *
 * Active state is computed from the location rather than left to NavLink,
 * because a tab can own screens that don't sit under its path — Money owns
 * Goals, Invest and Accounts — and NavLink only ever matches its own `to`.
 *
 * Not position:fixed — it's absolute inside the shell, so it can't drift during
 * iOS momentum scrolling. --nav-gap (index.css) keeps it off the home indicator.
 */
export function BottomNav() {
  const { pathname } = useLocation();
  const activeIndex = navItems.findIndex((item) => isNavItemActive(item, pathname));

  return (
    <nav
      aria-label="Primary"
      className="floating-nav pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 md:hidden"
    >
      <div className="pointer-events-auto mx-auto h-[var(--nav-h)] max-w-md rounded-full border border-parchment-300/80 bg-parchment-50/90 p-1 shadow-[0_12px_32px_-8px_rgba(35,25,15,0.30),0_2px_8px_rgba(35,25,15,0.08)] backdrop-blur-xl" onClick={softTick}>
        <div className="relative flex h-full">
          {activeIndex >= 0 && (
            <span
              aria-hidden
              className={cn(
                'absolute inset-y-0 left-0 rounded-full bg-teal-100/80 shadow-[inset_0_1px_3px_rgba(35,25,15,0.14)]',
                'transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none'
              )}
              style={{
                width: `${PILL}%`,
                transform: `translateX(${(activeIndex * REST * 100) / PILL}%)`,
              }}
            />
          )}
          {navItems.map((item, i) => {
            const active = i === activeIndex;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                style={{ flexGrow: active ? PILL : REST }}
                className={cn(
                  'relative flex min-w-0 basis-0 flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-semibold',
                  'tab-soft',
                  active ? 'text-teal-700' : 'text-ink-300 active:bg-parchment-200/60'
                )}
              >
                <Icon name={item.icon} size={21} strokeWidth={active ? 2.4 : 2} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
