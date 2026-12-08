'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  BarChart3,
  Bell,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Compass,
  FlaskConical,
  Heart,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Settings2,
  Shield,
  Store,
  UserRound,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { perform, switchRole } from '@/lib/actions';
import { repository, useDemo } from '@/lib/repository';
import type { Role } from '@/lib/types';
import { Brand, Dialog, Photo, Tag } from './ui';

const labels = {
  customer: 'Customer',
  professional: 'Professional',
  admin: 'Admin',
};
const routes = {
  customer: [
    ['dashboard', 'Overview', LayoutDashboard],
    ['bookings', 'Bookings', CalendarDays],
    ['saved', 'Saved professionals', Heart],
    ['messages', 'Messages', MessageSquare],
    ['notifications', 'Notifications', Bell],
    ['profile', 'Profile & addresses', UserRound],
  ],
  professional: [
    ['dashboard', 'Overview', LayoutDashboard],
    ['bookings', 'Bookings', CalendarDays],
    ['services', 'Services', Store],
    ['availability', 'Availability', CalendarDays],
    ['messages', 'Messages', MessageSquare],
    ['notifications', 'Notifications', Bell],
    ['profile', 'Public profile', UserRound],
    ['earnings', 'Earnings', Wallet],
    ['analytics', 'Analytics', BarChart3],
    ['growth', 'Growth tools', ArrowDownRight],
  ],
  admin: [
    ['dashboard', 'Overview', LayoutDashboard],
    ['providers', 'Professionals', Store],
    ['customers', 'Customers', Users],
    ['bookings', 'Bookings', ClipboardList],
    ['verification', 'Verification', Shield],
    ['disputes', 'Trust & disputes', CircleHelp],
    ['analytics', 'Analytics', BarChart3],
    ['settings', 'Settings', Settings2],
  ],
} as const;

function DemoMenu() {
  const state = useDemo();
  const router = useRouter();
  const details = useRef<HTMLDetailsElement>(null);
  const [reset, setReset] = useState(false);
  function activate(role: Role) {
    switchRole(role);
    if (details.current) details.current.open = false;
    router.push(`/${role}/dashboard`);
  }
  return (
    <div className="demo-menu">
      <details
        ref={details}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && details.current) {
            details.current.open = false;
            details.current.querySelector('summary')?.focus();
          }
        }}
      >
        <summary className="demo-trigger">
          <FlaskConical size={15} />
          <span>Demo mode</span>
          <ChevronDown size={13} />
        </summary>
        <div className="demo-drop">
          <strong>Explore the prototype</strong>
          <p>Switch between fictional accounts.</p>
          {(Object.keys(labels) as Role[]).map((role) => (
            <button key={role} onClick={() => activate(role)}>
              <span>Explore as {labels[role]}</span>
              {state.role === role ? (
                <span className="live-dot" />
              ) : (
                <ArrowRight size={14} />
              )}
            </button>
          ))}
          <button
            className="demo-reset"
            onClick={() => {
              if (details.current) details.current.open = false;
              setReset(true);
            }}
          >
            Reset demo
          </button>
        </div>
      </details>
      {reset && (
        <Dialog title="Reset the demo?" onClose={() => setReset(false)}>
          <p>
            Restore sample profiles, bookings and messages. Changes in this
            browser will be erased.
          </p>
          <div className="actions end">
            <button className="btn secondary" onClick={() => setReset(false)}>
              Keep changes
            </button>
            <button
              className="btn danger"
              onClick={() => {
                perform(() => repository.reset(), 'Demo reset');
                setReset(false);
                router.push('/');
              }}
            >
              Reset demo
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

export function SiteHeader({ workspace }: { workspace?: Role }) {
  const [menu, setMenu] = useState(false);
  const state = useDemo();
  const customer = state.customers.find(
    (item) => item.id === state.customerId,
  )!;
  const recipient =
    workspace === 'professional' ? state.professionalId : state.customerId;
  const notices = state.notices.filter(
    (item) => item.recipient === recipient && !item.read,
  ).length;
  return (
    <header className="site-header">
      <div className={`header-inner ${workspace ? 'wide' : 'wrap'}`}>
        <Brand />
        {!workspace && (
          <nav
            className={`public-nav ${menu ? 'mobile-open' : ''}`}
            aria-label="Main navigation"
          >
            <Link onClick={() => setMenu(false)} href="/categories">
              Explore Services
            </Link>
            <Link onClick={() => setMenu(false)} href="/explore">
              Find Professionals
            </Link>
            <Link onClick={() => setMenu(false)} href="/how-it-works">
              How It Works
            </Link>
            <Link onClick={() => setMenu(false)} href="/become-a-professional">
              Become a Professional
            </Link>
            <Link
              className="mobile-only"
              onClick={() => setMenu(false)}
              href="/login"
            >
              Sign In
            </Link>
            <Link
              className="mobile-only"
              onClick={() => setMenu(false)}
              href="/register"
            >
              Get Started
            </Link>
          </nav>
        )}
        <div className="header-actions">
          <DemoMenu />
          {workspace ? (
            <>
              <Link className="text-link desktop-only" href="/explore">
                Marketplace <ArrowRight size={14} />
              </Link>
              {workspace !== 'admin' && (
                <Link
                  className="icon-btn notice-btn"
                  href={`/${workspace}/notifications`}
                  aria-label={`Notifications (${notices} unread)`}
                >
                  <Bell size={18} />
                  {notices > 0 && <i />}
                </Link>
              )}
            </>
          ) : (
            <>
              <Link className="signin desktop-only" href="/login">
                Sign In
              </Link>
              <Link className="btn primary header-cta" href="/register">
                Get Started <ArrowRight size={15} />
              </Link>
              <button
                className="icon-btn mobile-only"
                aria-label={menu ? 'Close navigation' : 'Open navigation'}
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X size={21} /> : <Menu size={21} />}
              </button>
            </>
          )}
          {workspace === 'customer' && (
            <span className="avatar letters" aria-label={customer.name}>
              {customer.name
                .split(' ')
                .map((value) => value[0])
                .slice(0, 2)
                .join('')}
            </span>
          )}
          {workspace === 'professional' && (
            <Photo
              src={
                state.professionals.find(
                  (item) => item.id === state.professionalId,
                )?.image ?? '/images/pro-1.webp'
              }
              alt="Selected professional"
              className="avatar"
              sizes="36px"
            />
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Brand full />
            <p>Making every local skill discoverable.</p>
          </div>
          <div>
            <strong>Marketplace</strong>
            <Link href="/explore">Find professionals</Link>
            <Link href="/categories">Explore categories</Link>
            <Link href="/compare">Compare professionals</Link>
          </div>
          <div>
            <strong>NEARMAXX</strong>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/become-a-professional">Become a professional</Link>
            <Link href="/customer/dashboard">Customer dashboard</Link>
          </div>
          <div>
            <strong>Launch city</strong>
            <p>Bengaluru, India</p>
            <Tag tone="dark">
              <FlaskConical size={14} /> Marketplace prototype
            </Tag>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} NEARMAXX</span>
          <span>
            Profiles, reviews and transactions are fictional demo data.
          </span>
        </div>
      </div>
    </footer>
  );
}

export function Workspace({
  role,
  children,
}: {
  role: Role;
  children: ReactNode;
}) {
  const path = usePathname();
  const state = useDemo();
  const router = useRouter();
  useEffect(() => {
    if (repository.getSnapshot().role !== role)
      repository.transact((draft) => {
        draft.role = role;
      });
  }, [role]);
  return (
    <>
      <SiteHeader workspace={role} />
      <div className="workspace">
        <aside className="sidebar">
          <div className="side-title">
            <span className="eyebrow">{labels[role]} workspace</span>
            {role === 'professional' && (
              <select
                aria-label="Demo professional"
                value={state.professionalId}
                onChange={(event) => {
                  switchRole('professional', event.target.value);
                  router.push('/professional/dashboard');
                }}
              >
                {state.professionals.map((pro) => (
                  <option key={pro.id} value={pro.id}>
                    {pro.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          <nav aria-label={`${labels[role]} workspace navigation`}>
            {routes[role].map(([section, label, Icon]) => {
              const href = `/${role}/${section}`;
              const active =
                path === href ||
                path.startsWith(href + '/') ||
                (section === 'dashboard' && path === `/${role}`);
              return (
                <Link
                  key={section}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon size={17} />
                  {label}
                </Link>
              );
            })}
          </nav>
          <Link className="sidebar-market" href="/explore">
            <Compass size={17} /> Open marketplace <ArrowRight size={14} />
          </Link>
        </aside>
        <main id="main" className="workspace-main">
          {children}
        </main>
      </div>
    </>
  );
}
