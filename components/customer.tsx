'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Heart,
  LogIn,
  MapPin,
  MessageSquare,
  Sparkles,
  Star,
  UserRound,
} from 'lucide-react';
import { newId, perform } from '@/lib/actions';
import { areas, categories } from '@/lib/catalog';
import { active, visibleProfessionals } from '@/lib/logic';
import { repository, useDemo } from '@/lib/repository';
import type { Category } from '@/lib/types';
import { ProCard } from './marketplace';
import { BookingTable, Stat, WorkHeading } from './workspace-common';
import { Empty, Field, Panel, Photo, Tag } from './ui';

export function CustomerOverview() {
  const state = useDemo();
  const customer = state.customers.find((row) => row.id === state.customerId)!;
  const bookings = state.bookings.filter(
    (row) => row.customerId === customer.id,
  );
  const current = bookings.filter((row) => active(row.status));
  const completed = bookings.filter((row) => row.status === 'Completed');
  const recent = customer.viewed
    .flatMap((id) => visibleProfessionals(state).filter((row) => row.id === id))
    .slice(0, 3);
  const reviews = state.reviews.filter((row) => row.customerId === customer.id);
  return (
    <>
      <WorkHeading
        area="Customer workspace"
        title={`Hello, ${customer.name.split(' ')[0]}.`}
        description="Manage your bookings and keep local favourites close."
        action={
          <Link className="btn primary" href="/explore">
            Find professionals <ArrowRight size={16} />
          </Link>
        }
      />
      <div className="stat-grid">
        <Stat
          icon={CalendarDays}
          label="Active bookings"
          value={current.length}
          detail="Requests and upcoming visits"
        />
        <Stat
          icon={CheckCircle2}
          label="Completed services"
          value={completed.length}
          detail="Completed demo appointments"
        />
        <Stat
          icon={Heart}
          label="Saved professionals"
          value={customer.saved.length}
          detail="Your shortlist"
        />
        <Stat
          icon={Star}
          label="Reviews"
          value={reviews.length}
          detail="Feedback you’ve shared"
        />
      </div>
      <div className="stack top-gap">
        <Panel
          title="Upcoming & active"
          action={
            <Link className="text-link" href="/customer/bookings">
              All bookings <ArrowRight size={15} />
            </Link>
          }
        >
          <BookingTable rows={current.slice(0, 5)} role="customer" />
        </Panel>
        <div className="half-grid">
          <Panel
            title="Past services"
            subtitle="Revisit a booking or book a service again."
          >
            {completed.length ? (
              <div className="data-list">
                {completed.slice(0, 4).map((row) => (
                  <Link
                    className="between list-link"
                    key={row.id}
                    href={`/customer/bookings/${row.id}`}
                  >
                    <span>
                      {row.serviceName}
                      <small>{row.id}</small>
                    </span>
                    <ArrowRight size={15} />
                  </Link>
                ))}
              </div>
            ) : (
              <p>No completed services yet.</p>
            )}
          </Panel>
          <Panel title="Messages & updates">
            <div className="data-list">
              {[
                [MessageSquare, 'Messages', '/customer/messages'],
                [Sparkles, 'Notifications', '/customer/notifications'],
                [UserRound, 'Profile and saved addresses', '/customer/profile'],
              ].map(([Icon, label, href]) => {
                const RowIcon = Icon as typeof UserRound;
                return (
                  <Link
                    className="between list-link"
                    key={String(href)}
                    href={String(href)}
                  >
                    <span className="inline-icon">
                      <RowIcon size={17} />
                      {String(label)}
                    </span>
                    <ArrowRight size={15} />
                  </Link>
                );
              })}
            </div>
          </Panel>
        </div>
        <Panel title="Recently viewed professionals">
          {recent.length ? (
            <div className="recent-pros">
              {recent.map((pro) => (
                <Link
                  className="summary-person"
                  key={pro.id}
                  href={`/professionals/${pro.id}`}
                >
                  <Photo
                    src={pro.image}
                    className="avatar"
                    alt=""
                    sizes="44px"
                  />
                  <div>
                    <strong>{pro.name}</strong>
                    <p>{pro.occupation}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p>Profiles you open will appear here.</p>
          )}
        </Panel>
        <Panel title="Your recent reviews">
          <div className="data-list">
            {reviews.slice(0, 3).map((review) => (
              <Link
                className="between list-link"
                key={review.id}
                href={`/customer/bookings/${review.bookingId}`}
              >
                <span>{review.comment}</span>
                <span className="rating">
                  <Star size={15} fill="currentColor" />
                  {review.rating}/5
                </span>
              </Link>
            ))}
            {!reviews.length && (
              <p>You can review a service after it’s completed.</p>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
export function SavedPage() {
  const state = useDemo();
  const ids =
    state.customers.find((row) => row.id === state.customerId)?.saved ?? [];
  const pros = visibleProfessionals(state).filter((row) =>
    ids.includes(row.id),
  );
  return (
    <>
      <WorkHeading
        area="Customer workspace"
        title="Saved professionals"
        description="A shortlist of people you’d like to work with."
      />
      {pros.length ? (
        <div className="pro-grid">
          {pros.map((pro) => (
            <ProCard key={pro.id} pro={pro} />
          ))}
        </div>
      ) : (
        <Empty
          icon={Heart}
          title="Your shortlist is empty"
          text="Save professionals while exploring the marketplace."
          href="/explore"
          label="Find professionals"
        />
      )}
    </>
  );
}
export function CustomerSettings() {
  const state = useDemo();
  const customer = state.customers.find((row) => row.id === state.customerId)!;
  return (
    <>
      <WorkHeading
        area="Customer workspace"
        title="Profile & addresses"
        description="Set your default area, interests and booking addresses."
      />
      <div className="half-grid">
        <Panel title="Profile details">
          <form
            key={
              customer.id +
              customer.name +
              customer.area +
              customer.email +
              customer.preferences.join('')
            }
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const name = String(data.get('name')).trim();
              perform(
                () =>
                  repository.transact((draft) => {
                    if (name.length < 2) throw Error('Enter a display name.');
                    const row = draft.customers.find(
                      (item) => item.id === draft.customerId,
                    )!;
                    row.name = name;
                    row.email = String(data.get('email')).trim();
                    row.area = String(data.get('area'));
                    row.preferences = data.getAll('preferences') as Category[];
                    draft.area = row.area;
                  }),
                'Profile updated',
              );
            }}
          >
            <Field title="Display name">
              <input
                name="name"
                required
                minLength={2}
                maxLength={60}
                defaultValue={customer.name}
              />
            </Field>
            <Field title="Demo email">
              <input
                name="email"
                type="email"
                required
                maxLength={100}
                defaultValue={customer.email}
              />
            </Field>
            <Field title="Default neighbourhood">
              <select defaultValue={customer.area} name="area">
                {areas.map((area) => (
                  <option key={area.label}>{area.label}</option>
                ))}
              </select>
            </Field>
            <fieldset className="radio-stack">
              <legend>Service preferences</legend>
              {categories.map((category) => (
                <label className="check" key={category.id}>
                  <input
                    name="preferences"
                    value={category.id}
                    type="checkbox"
                    defaultChecked={customer.preferences.includes(category.id)}
                  />
                  {category.name}
                </label>
              ))}
            </fieldset>
            <button className="btn primary top-gap-small" type="submit">
              Save profile
            </button>
          </form>
        </Panel>
        <Panel title="Saved addresses">
          <div className="data-list">
            {customer.addresses.map((address) => (
              <div className="between list-link" key={address}>
                <span className="inline-icon">
                  <MapPin size={17} />
                  {address}
                </span>
                <button
                  className="link-button"
                  onClick={() =>
                    perform(
                      () =>
                        repository.transact((draft) => {
                          const row = draft.customers.find(
                            (item) => item.id === draft.customerId,
                          )!;
                          row.addresses = row.addresses.filter(
                            (item) => item !== address,
                          );
                        }),
                      'Address removed',
                    )
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <form
            className="top-gap-small"
            onSubmit={(event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const address = String(new FormData(form).get('address')).trim();
              if (
                perform(
                  () =>
                    repository.transact((draft) => {
                      const row = draft.customers.find(
                        (item) => item.id === draft.customerId,
                      )!;
                      if (address.length < 8 || row.addresses.includes(address))
                        throw Error(
                          'Enter a full address that is not already saved.',
                        );
                      row.addresses.push(address);
                      return true;
                    }),
                  'Address saved',
                )
              )
                form.reset();
            }}
          >
            <Field title="Add address">
              <input
                name="address"
                required
                minLength={8}
                maxLength={250}
                placeholder="24, Demo Residency, Bengaluru"
              />
            </Field>
            <button className="btn secondary" type="submit">
              Add address
            </button>
          </form>
        </Panel>
      </div>
    </>
  );
}

export function DemoAccount({ register }: { register: boolean }) {
  const state = useDemo();
  const router = useRouter();
  const [account, setAccount] = useState('customer-1');
  function activateAccount(id: string) {
    repository.transact((draft) => {
      draft.role = 'customer';
      draft.compare = [];
      draft.customerId = id;
      draft.area = draft.customers.find((row) => row.id === id)!.area;
    });
    router.push('/customer/dashboard');
  }
  return (
    <main id="main" className="wrap account-layout">
      <div className="account-art">
        <Photo src="/images/home-repair.webp" alt="" sizes="520px" />
        <div>
          <span className="eyebrow">The Bengaluru demo</span>
          <h1>
            Good help.
            <br />
            Close to home.
          </h1>
        </div>
      </div>
      <div className="panel account-form">
        <Tag tone="positive">
          <LogIn size={14} /> Demo accounts
        </Tag>
        <h2>{register ? 'Get started.' : 'Welcome back.'}</h2>
        <p>
          {register
            ? 'Create a local demo profile or start with a sample account.'
            : 'Choose a fictional account to explore the customer workspace.'}
        </p>
        {register ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const fields = new FormData(event.currentTarget);
              const name = String(fields.get('name')).trim();
              const email = String(fields.get('email')).trim();
              const area = String(fields.get('area'));
              const id = newId();
              if (
                perform(
                  () =>
                    repository.transact((draft) => {
                      if (
                        name.length < 2 ||
                        draft.customers.some(
                          (row) =>
                            row.email.toLowerCase() === email.toLowerCase(),
                        )
                      )
                        throw Error(
                          'Enter a name and a unique demo email address.',
                        );
                      draft.customers.push({
                        id,
                        name,
                        email,
                        area,
                        addresses: [],
                        saved: [],
                        viewed: [],
                        preferences: fields.getAll('preferences') as Category[],
                      });
                      return true;
                    }),
                  'Demo profile created',
                )
              )
                activateAccount(id);
            }}
          >
            <Field title="Name">
              <input
                name="name"
                required
                minLength={2}
                maxLength={60}
                placeholder="Ananya Rao"
              />
            </Field>
            <Field title="Demo email">
              <input
                name="email"
                type="email"
                required
                maxLength={100}
                placeholder="name@example.test"
              />
            </Field>
            <Field title="Neighbourhood">
              <select name="area">
                {areas.map((area) => (
                  <option key={area.label}>{area.label}</option>
                ))}
              </select>
            </Field>
            <fieldset className="radio-stack">
              <legend>Service preferences</legend>
              {categories.map((cat) => (
                <label className="check" key={cat.id}>
                  <input name="preferences" type="checkbox" value={cat.id} />
                  {cat.name}
                </label>
              ))}
            </fieldset>
            <button className="btn primary block top-gap-small" type="submit">
              Create demo profile <ArrowRight size={17} />
            </button>
          </form>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              activateAccount(account);
            }}
          >
            <Field title="Choose a demo customer">
              <select
                value={account}
                onChange={(event) => setAccount(event.target.value)}
              >
                {state.customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} · {customer.email}
                  </option>
                ))}
              </select>
            </Field>
            <button className="btn primary block" type="submit">
              Sign in to demo <ArrowRight size={16} />
            </button>
          </form>
        )}
        {register && (
          <button
            className="btn secondary block top-gap-small"
            onClick={() => activateAccount('customer-1')}
          >
            Continue as Ananya Rao
          </button>
        )}
        <p>
          {register ? 'Already have a demo profile?' : 'New to NEARMAXX?'}{' '}
          <Link className="text-link" href={register ? '/login' : '/register'}>
            {register ? 'Sign in' : 'Get started'}
          </Link>
        </p>
      </div>
    </main>
  );
}
