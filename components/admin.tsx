'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  CircleAlert,
  IndianRupee,
  ShieldCheck,
  Star,
  Store,
  Users,
  Wallet,
} from 'lucide-react';
import { perform } from '@/lib/actions';
import { categories, categoryName } from '@/lib/catalog';
import {
  metrics,
  money,
  score,
  timestamp,
  visibleProfessionals,
} from '@/lib/logic';
import { repository, useDemo } from '@/lib/repository';
import type { Category, Dispute, Verification } from '@/lib/types';
import { Trend } from './analytics';
import { BookingTable, Stat, WorkHeading } from './workspace-common';
import { Dialog, Field, Panel, Photo, Tag } from './ui';

export function AdminOverview({ analytics = false }: { analytics?: boolean }) {
  const state = useDemo();
  const totals = metrics(state.bookings);
  const activeProviders = visibleProfessionals(state).length;
  const reviews = state.reviews.filter((review) => !review.hidden);
  const average = reviews.length
    ? (
        reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      ).toFixed(2) + ' / 5'
    : '—';
  const demand = categories.map((category) => ({
    id: category.id,
    label: state.settings.categoryNames[category.id] ?? category.name,
    count: state.bookings.filter((row) => row.category === category.id).length,
    active: visibleProfessionals(state).filter(
      (pro) => pro.category === category.id,
    ).length,
  }));
  const maxDemand = Math.max(1, ...demand.map((row) => row.count));
  const accepted = state.bookings.filter((row) =>
    row.history.some((item) =>
      ['Accepted', 'Scheduled', 'In Progress', 'Completed'].includes(
        item.status,
      ),
    ),
  ).length;
  const conversion = state.bookings.length
    ? Math.round((accepted / state.bookings.length) * 100)
    : 0;
  return (
    <>
      <WorkHeading
        area="Marketplace operations"
        title={analytics ? 'Marketplace analytics' : 'Marketplace overview'}
        description={
          analytics
            ? 'Demand, conversion and completed revenue from the shared demo ledger.'
            : 'See how the Bengaluru marketplace is performing across all three sides.'
        }
      />
      <div className="stat-grid">
        <Stat
          icon={IndianRupee}
          label="Gross merchandise value"
          value={money(totals.gross)}
          detail="Completed service value"
        />
        <Stat
          icon={Wallet}
          label="Platform fee revenue"
          value={money(totals.fee)}
          detail="Commission from completed bookings"
        />
        <Stat
          icon={Store}
          label="Provider net earnings"
          value={money(totals.net)}
          detail="GMV less commission"
        />
        <Stat
          icon={Check}
          label="Completed bookings"
          value={totals.completed}
          detail={`${totals.completeRate}% of all demo bookings`}
        />
      </div>
      <div className="stat-grid five top-gap-small">
        <Stat
          icon={Users}
          label="Customers"
          value={state.customers.length}
          detail="Demo accounts"
        />
        <Stat
          icon={Store}
          label="Professionals"
          value={state.professionals.length}
          detail={`${activeProviders} active in discovery`}
        />
        <Stat
          icon={CalendarDays}
          label="Total bookings"
          value={state.bookings.length}
          detail="All statuses"
        />
        <Stat
          icon={CircleAlert}
          label="Cancellation rate"
          value={`${totals.cancelRate}%`}
          detail={`${totals.cancelled} cancelled`}
        />
        <Stat
          icon={Star}
          label="Average rating"
          value={average}
          detail={`${reviews.length} public demo reviews`}
        />
      </div>
      <div className="stack top-gap">
        <div className="chart-grid">
          <Panel
            title="Marketplace revenue trend"
            subtitle="Six weeks · completed demo bookings"
          >
            <Trend rows={state.bookings} field="fee" />
          </Panel>
          <Panel
            title="Demand by category"
            subtitle="Booking volume and discoverable providers"
          >
            <div className="demand-list">
              {demand.map((row) => (
                <div key={row.id}>
                  <div className="between">
                    <strong>{row.label}</strong>
                    <span>{row.count} bookings</span>
                  </div>
                  <div className="bar-track">
                    <span
                      style={{ width: `${(row.count / maxDemand) * 100}%` }}
                    />
                  </div>
                  <small>{row.active} active providers</small>
                </div>
              ))}
            </div>
          </Panel>
        </div>
        <Panel title="Operations signals">
          <div className="metric-list four">
            <div>
              <span>
                <Activity size={16} /> Request conversion
              </span>
              <strong>{conversion}%</strong>
            </div>
            <div>
              <span>
                <Check size={16} /> Completion rate
              </span>
              <strong>{totals.completeRate}%</strong>
            </div>
            <div>
              <span>
                <Users size={16} /> Repeat-booking rate
              </span>
              <strong>{totals.repeatRate}%</strong>
            </div>
            <div>
              <span>
                <ShieldCheck size={16} /> Open or reviewing reports
              </span>
              <strong>
                {
                  state.disputes.filter((row) => row.status !== 'Resolved')
                    .length
                }
              </strong>
            </div>
          </div>
        </Panel>
        {analytics ? (
          <Panel
            title="Booking volume trend"
            subtitle="Six weeks of appointments by scheduled date"
          >
            <Trend rows={state.bookings} field="count" />
          </Panel>
        ) : (
          <Panel
            title="Recent marketplace bookings"
            action={
              <Link className="text-link" href="/admin/bookings">
                All bookings <ArrowRight size={15} />
              </Link>
            }
          >
            <BookingTable rows={state.bookings.slice(0, 6)} role="admin" />
          </Panel>
        )}
      </div>
    </>
  );
}

export function Providers({
  verification = false,
}: {
  verification?: boolean;
}) {
  const state = useDemo();
  const [status, setStatus] = useState(verification ? 'pending' : '');
  const [q, setQ] = useState('');
  const [flag, setFlag] = useState('');
  const rows = state.professionals.filter(
    (pro) =>
      (!status || pro.verification === status) &&
      `${pro.name} ${pro.occupation}`.toLowerCase().includes(q.toLowerCase()),
  );
  function update(id: string, value: Verification) {
    return perform(
      () =>
        repository.transact((draft) => {
          const pro = draft.professionals.find((row) => row.id === id)!;
          pro.verification = value;
          if (value !== 'verified') pro.qualificationVerified = false;
          return true;
        }),
      value === 'verified'
        ? 'Demo identity approved'
        : value === 'flagged'
          ? 'Professional flagged'
          : 'Verification moved to pending',
    );
  }
  return (
    <>
      <WorkHeading
        area="Marketplace operations"
        title={verification ? 'Verification queue' : 'Professionals'}
        description={
          verification
            ? 'Review fictional identity and qualification checks.'
            : 'Inspect profiles, verification and provider performance.'
        }
      />
      <Panel
        title={`${rows.length} professionals`}
        action={
          <div className="actions">
            <input
              aria-label="Search professionals"
              placeholder="Search professionals"
              value={q}
              onChange={(event) => setQ(event.target.value)}
            />
            <select
              aria-label="Verification status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All verification states</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="flagged">Flagged</option>
            </select>
          </div>
        }
      >
        <div className="table-scroll">
          <table className="basic-table">
            <thead>
              <tr>
                {[
                  'Professional',
                  'Category',
                  'Identity',
                  'Completed jobs',
                  'Net earnings',
                  'Rating',
                  'Review actions',
                ].map((value) => (
                  <th scope="col" key={value}>
                    {value}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((pro) => {
                const stats = metrics(
                  state.bookings.filter((row) => row.professionalId === pro.id),
                );
                const rating = score(state.reviews, pro.id);
                return (
                  <tr key={pro.id}>
                    <td>
                      <div className="summary-person">
                        <Photo
                          src={pro.image}
                          alt=""
                          className="avatar"
                          sizes="38px"
                        />
                        <div>
                          {pro.verification === 'flagged' ? (
                            <strong>{pro.name}</strong>
                          ) : (
                            <Link
                              className="text-link"
                              href={`/professionals/${pro.id}`}
                            >
                              {pro.name}
                            </Link>
                          )}
                          <small>
                            {pro.occupation} · {pro.area}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      {state.settings.categoryNames[pro.category] ??
                        categoryName(pro.category)}
                    </td>
                    <td>
                      <Tag
                        tone={
                          pro.verification === 'verified'
                            ? 'positive'
                            : pro.verification === 'flagged'
                              ? 'negative'
                              : 'attention'
                        }
                      >
                        {pro.verification}
                      </Tag>
                      <small>
                        {pro.phoneVerified ? 'Phone checked' : 'Phone pending'}{' '}
                        ·{' '}
                        {pro.qualificationVerified
                          ? 'Qualifications checked'
                          : 'Qualifications pending'}
                      </small>
                    </td>
                    <td>{stats.completed}</td>
                    <td>{money(stats.net)}</td>
                    <td>{rating.count ? rating.rating.toFixed(1) : 'New'}</td>
                    <td>
                      <div className="actions nowrap">
                        {pro.verification === 'pending' && (
                          <button
                            className="btn secondary small"
                            onClick={() => update(pro.id, 'verified')}
                          >
                            <BadgeCheck size={15} /> Approve identity
                          </button>
                        )}
                        {pro.verification === 'verified' &&
                          !!pro.qualifications.length &&
                          !pro.qualificationVerified && (
                            <button
                              className="btn secondary small"
                              onClick={() =>
                                perform(
                                  () =>
                                    repository.transact((draft) => {
                                      draft.professionals.find(
                                        (row) => row.id === pro.id,
                                      )!.qualificationVerified = true;
                                    }),
                                  'Demo qualifications approved',
                                )
                              }
                            >
                              Approve qualifications
                            </button>
                          )}
                        {pro.verification !== 'flagged' ? (
                          <button
                            className="btn secondary small"
                            onClick={() => setFlag(pro.id)}
                          >
                            Flag
                          </button>
                        ) : (
                          <button
                            className="btn secondary small"
                            onClick={() => update(pro.id, 'pending')}
                          >
                            Return to review
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <p>No professionals match these filters.</p>}
        </div>
      </Panel>
      {flag && (
        <Dialog title="Flag this professional?" onClose={() => setFlag('')}>
          <p>
            The demo profile will be hidden from discovery and new booking
            requests.
          </p>
          <div className="actions end">
            <button className="btn secondary" onClick={() => setFlag('')}>
              Keep profile
            </button>
            <button
              className="btn danger"
              onClick={() => {
                if (update(flag, 'flagged')) setFlag('');
              }}
            >
              Confirm flag
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}

export function AdminCustomers() {
  const state = useDemo();
  const [q, setQ] = useState('');
  const rows = state.customers.filter((row) =>
    `${row.name} ${row.email}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <WorkHeading
        area="Marketplace operations"
        title="Customers"
        description="View fictional accounts, neighbourhoods and booking activity."
      />
      <Panel
        title={`${rows.length} customers`}
        action={
          <input
            aria-label="Search customers"
            placeholder="Search customers"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
        }
      >
        <div className="table-scroll">
          <table className="basic-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Demo email</th>
                <th>Area</th>
                <th>Bookings</th>
                <th>Completed</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const bookings = state.bookings.filter(
                  (booking) => booking.customerId === row.id,
                );
                return (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.name}</strong>
                    </td>
                    <td>{row.email}</td>
                    <td>{row.area}</td>
                    <td>{bookings.length}</td>
                    <td>{metrics(bookings).completed}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <p>No customers match this search.</p>}
        </div>
      </Panel>
    </>
  );
}
export function TrustManagement() {
  const state = useDemo();
  const [view, setView] = useState<'reports' | 'reviews'>('reports');
  const [filter, setFilter] = useState('');
  const reports = state.disputes.filter(
    (row) => !filter || row.status === filter,
  );
  const reviews = state.reviews
    .filter((row) => filter !== 'visible' || !row.hidden)
    .filter((row) => filter !== 'hidden' || row.hidden);
  return (
    <>
      <WorkHeading
        area="Marketplace operations"
        title="Trust & disputes"
        description="Triage reports and moderate completed-booking reviews."
      />
      <div className="tab-row">
        {(['reports', 'reviews'] as const).map((item) => (
          <button
            key={item}
            className={view === item ? 'current' : ''}
            onClick={() => {
              setView(item);
              setFilter('');
            }}
          >
            {item === 'reports' ? 'Customer reports' : 'Review moderation'}
          </button>
        ))}
      </div>
      <div className="top-gap-small">
        {view === 'reports' ? (
          <Panel
            title={`${reports.length} reports`}
            action={
              <select
                aria-label="Report status"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option value="">All statuses</option>
                {['Open', 'Reviewing', 'Resolved'].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            }
          >
            <div className="data-list">
              {reports.map((row) => (
                <article className="between service-row" key={row.id}>
                  <div>
                    <strong>
                      {row.id} ·{' '}
                      {
                        state.professionals.find(
                          (pro) => pro.id === row.professionalId,
                        )?.name
                      }
                    </strong>
                    <p>{row.description}</p>
                    <small>
                      {
                        state.customers.find(
                          (customer) => customer.id === row.customerId,
                        )?.name
                      }{' '}
                      · {timestamp(row.at)} IST
                    </small>
                    {row.bookingId && (
                      <Link
                        className="text-link"
                        href={`/admin/bookings/${row.bookingId}`}
                      >
                        Inspect booking <ArrowRight size={14} />
                      </Link>
                    )}
                  </div>
                  <select
                    aria-label={`Update status for ${row.id}`}
                    value={row.status}
                    onChange={(event) => {
                      const status = event.target.value as Dispute['status'];
                      perform(
                        () =>
                          repository.transact((draft) => {
                            draft.disputes.find(
                              (item) => item.id === row.id,
                            )!.status = status;
                          }),
                        'Report status updated',
                      );
                    }}
                  >
                    {['Open', 'Reviewing', 'Resolved'].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </article>
              ))}
              {!reports.length && <p>No matching reports.</p>}
            </div>
          </Panel>
        ) : (
          <Panel
            title={`${reviews.length} reviews`}
            action={
              <select
                aria-label="Review visibility"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option value="">All reviews</option>
                <option value="visible">Public</option>
                <option value="hidden">Hidden</option>
              </select>
            }
          >
            <div className="data-list">
              {reviews.map((row) => (
                <article className="between service-row" key={row.id}>
                  <div>
                    <strong>
                      {
                        state.professionals.find(
                          (pro) => pro.id === row.professionalId,
                        )?.name
                      }{' '}
                      · {row.rating}/5
                    </strong>
                    <p>{row.comment}</p>
                    <Link
                      className="text-link"
                      href={`/admin/bookings/${row.bookingId}`}
                    >
                      {row.bookingId}
                    </Link>
                  </div>
                  <button
                    className="btn secondary small"
                    onClick={() =>
                      perform(
                        () =>
                          repository.transact((draft) => {
                            draft.reviews.find(
                              (item) => item.id === row.id,
                            )!.hidden = !row.hidden;
                          }),
                        row.hidden ? 'Review restored' : 'Review hidden',
                      )
                    }
                  >
                    {row.hidden ? 'Restore review' : 'Hide review'}
                  </button>
                </article>
              ))}
              {!reviews.length && <p>No matching reviews.</p>}
            </div>
          </Panel>
        )}
      </div>
    </>
  );
}
export function AdminSettings() {
  const state = useDemo();
  return (
    <>
      <WorkHeading
        area="Marketplace operations"
        title="Marketplace settings"
        description="Configure new demo transactions and public service categories."
      />
      <div className="half-grid">
        <Panel
          title="Commission & bookings"
          subtitle="Commission changes apply to future bookings."
        >
          <form
            key={
              String(state.settings.commission) + state.settings.requestsOpen
            }
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const commission = Number(data.get('commission'));
              perform(
                () =>
                  repository.transact((draft) => {
                    if (
                      !Number.isFinite(commission) ||
                      commission < 0 ||
                      commission > 50
                    )
                      throw Error('Enter a commission between 0% and 50%.');
                    draft.settings.commission = commission;
                    draft.settings.requestsOpen = data.get('requests') === 'on';
                  }),
                'Marketplace settings saved',
              );
            }}
          >
            <Field title="Illustrative commission (%)">
              <input
                type="number"
                required
                min={0}
                max={50}
                step={0.1}
                name="commission"
                defaultValue={state.settings.commission}
              />
            </Field>
            <label className="check">
              <input
                type="checkbox"
                name="requests"
                defaultChecked={state.settings.requestsOpen}
              />{' '}
              Accept new demo booking requests
            </label>
            <button className="btn primary top-gap-small" type="submit">
              Save settings
            </button>
          </form>
        </Panel>
        <Panel
          title="Service categories"
          subtitle="Rename or hide one of the three launch categories."
        >
          <form
            key={
              JSON.stringify(state.settings.categoryNames) +
              state.settings.enabledCategories.join()
            }
            onSubmit={(event) => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              perform(
                () =>
                  repository.transact((draft) => {
                    const enabled = values.getAll('enabled') as Category[];
                    if (!enabled.length)
                      throw Error('Leave at least one category visible.');
                    draft.settings.enabledCategories = enabled;
                    for (const category of categories) {
                      const name = String(values.get(category.id)).trim();
                      if (name.length < 2)
                        throw Error('Each category needs a display name.');
                      draft.settings.categoryNames[category.id] = name;
                    }
                  }),
                'Categories updated',
              );
            }}
          >
            {categories.map((category) => (
              <div key={category.id}>
                <Field title={category.name}>
                  <input
                    name={category.id}
                    defaultValue={
                      state.settings.categoryNames[category.id] ?? category.name
                    }
                    required
                    minLength={2}
                    maxLength={45}
                  />
                </Field>
                <label className="check">
                  <input
                    name="enabled"
                    type="checkbox"
                    value={category.id}
                    defaultChecked={state.settings.enabledCategories.includes(
                      category.id,
                    )}
                  />{' '}
                  Show in marketplace
                </label>
              </div>
            ))}
            <button type="submit" className="btn primary top-gap-small">
              Save categories
            </button>
          </form>
        </Panel>
      </div>
    </>
  );
}
