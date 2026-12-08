'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  Flag,
  MapPin,
  MessageSquare,
  Star,
  type LucideIcon,
} from 'lucide-react';
import { changeBooking, perform, submitReview } from '@/lib/actions';
import { categories, categoryName, statusNames } from '@/lib/catalog';
import {
  active,
  clockLabel,
  money,
  nextStatuses,
  prettyDate,
  timestamp,
  totals,
} from '@/lib/logic';
import { useDemo } from '@/lib/repository';
import type { Booking, Role, Status } from '@/lib/types';
import { RescheduleDialog } from './booking';
import { ReportButton } from './profile';
import { Dialog, Empty, Field, Panel, Photo, StatusTag, Tag } from './ui';

export function WorkHeading({
  area,
  title,
  description,
  action,
}: {
  area: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="work-heading">
      <div>
        <span className="eyebrow">
          <span className="line-mark" /> {area}
        </span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action ?? <Tag tone="positive">Demo data</Tag>}
    </div>
  );
}
export function Stat({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: ReactNode;
  detail: string;
  icon: LucideIcon;
}) {
  return (
    <article className="stat">
      <div>
        <span>{label}</span>
        <span className="stat-icon">
          <Icon size={18} />
        </span>
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}
export function BookingTable({
  rows,
  role,
  financial = false,
}: {
  rows: Booking[];
  role: Role;
  financial?: boolean;
}) {
  const state = useDemo();
  if (!rows.length)
    return (
      <Empty
        icon={CalendarDays}
        title="No bookings to show"
        text="Requests and appointments will appear here."
        href={role === 'customer' ? '/explore' : undefined}
        label="Find a professional"
      />
    );
  return (
    <div className="table-scroll">
      <table className="basic-table">
        <thead>
          <tr>
            <th scope="col">Service / ID</th>
            <th scope="col">
              {role === 'professional' ? 'Customer' : 'Professional'}
            </th>
            <th scope="col">Appointment</th>
            <th scope="col">Status</th>
            <th scope="col">{financial ? 'GMV' : 'Value'}</th>
            {financial && (
              <>
                <th scope="col">Platform fee</th>
                <th scope="col">Net earnings</th>
              </>
            )}
            <th scope="col">
              <span className="sr-only">Details</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <strong>{row.serviceName}</strong>
                <small>{row.id}</small>
              </td>
              <td>
                {role === 'professional'
                  ? state.customers.find(
                      (customer) => customer.id === row.customerId,
                    )?.name
                  : state.professionals.find(
                      (pro) => pro.id === row.professionalId,
                    )?.name}
              </td>
              <td>
                {prettyDate(row.date)}
                <small>{clockLabel(row.time)} IST</small>
              </td>
              <td>
                <StatusTag status={row.status} />
              </td>
              <td>{money(row.price)}</td>
              {financial && (
                <>
                  <td>{money(totals(row).fee)}</td>
                  <td>{money(totals(row).net)}</td>
                </>
              )}
              <td>
                <Link
                  className="text-link nowrap"
                  href={`/${role}/bookings/${row.id}`}
                >
                  View booking <ArrowRight size={14} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function BookingsWorkspace({ role }: { role: Role }) {
  const state = useDemo();
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const records = state.bookings.filter(
    (row) =>
      role === 'admin' ||
      (role === 'customer'
        ? row.customerId === state.customerId
        : row.professionalId === state.professionalId),
  );
  const rows = records.filter(
    (row) =>
      (!status ||
        (status === 'active' ? active(row.status) : row.status === status)) &&
      (!category || row.category === category),
  );
  return (
    <>
      <WorkHeading
        area={role + ' workspace'}
        title={role === 'customer' ? 'Your bookings' : 'Manage bookings'}
        description="Follow requests, appointments and completed services."
      />
      <Panel
        title={`${rows.length} ${rows.length === 1 ? 'booking' : 'bookings'}`}
        action={
          <div className="actions">
            <select
              aria-label="Booking status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All statuses</option>
              <option value="active">Active requests</option>
              {statusNames.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            {role === 'admin' && (
              <select
                aria-label="Booking category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="">All categories</option>
                {categories.map((cat) => (
                  <option value={cat.id} key={cat.id}>
                    {state.settings.categoryNames[cat.id] ?? cat.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        }
      >
        <BookingTable rows={rows} role={role} />
      </Panel>
    </>
  );
}
const buttonNames: Partial<Record<Status, string>> = {
  Accepted: 'Accept request',
  Scheduled: 'Mark scheduled',
  'In Progress': 'Start service',
  Completed: 'Mark completed',
  Cancelled: 'Reject request',
};
export function BookingDetail({ id, role }: { id: string; role: Role }) {
  const state = useDemo();
  const [cancel, setCancel] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [rating, setRating] = useState(0);
  const row = state.bookings.find(
    (item) =>
      item.id === id &&
      (role === 'admin' ||
        (role === 'customer'
          ? item.customerId === state.customerId
          : item.professionalId === state.professionalId)),
  );
  if (!row)
    return (
      <Empty
        icon={CalendarDays}
        title="Booking unavailable"
        text="This booking does not belong to the selected fictional account."
        href={`/${role}/bookings`}
        label="Back to bookings"
      />
    );
  const pro = state.professionals.find(
    (item) => item.id === row.professionalId,
  )!;
  const customer = state.customers.find((item) => item.id === row.customerId)!;
  const review = state.reviews.find((item) => item.bookingId === id);
  const breakdown = totals(row);
  const changes =
    role === 'professional' ? (nextStatuses[row.status] ?? []) : [];
  const editable =
    role !== 'admin' && active(row.status) && row.status !== 'In Progress';
  return (
    <>
      <Link className="text-link back-link" href={`/${role}/bookings`}>
        <ArrowLeft size={16} /> All bookings
      </Link>
      <WorkHeading
        area={row.id}
        title={row.serviceName}
        description={`${state.settings.categoryNames[row.category] ?? categoryName(row.category)} · Demonstration booking`}
        action={<StatusTag status={row.status} />}
      />
      <div className="detail-grid">
        <div className="stack">
          <Panel title="Appointment details">
            <div className="summary-person">
              <Photo src={pro.image} alt="" className="avatar" sizes="52px" />
              <div>
                <strong>{pro.name}</strong>
                <p>
                  {role === 'customer'
                    ? pro.occupation
                    : `Customer · ${customer.name}`}
                </p>
              </div>
            </div>
            <div className="pro-meta detail-meta">
              <span>
                <CalendarDays size={17} /> {prettyDate(row.date)}
              </span>
              <span>
                <Clock3 size={17} /> {clockLabel(row.time)} IST · {row.duration}{' '}
                min
              </span>
              <span>
                <MapPin size={17} /> {row.address}
              </span>
            </div>
            {row.notes && <p>{row.notes}</p>}
            <div className="actions top-gap-small">
              {changes
                .filter((value) => value !== 'Cancelled')
                .map((value) => (
                  <button
                    key={value}
                    className={`btn ${value === 'Scheduled' ? 'secondary' : 'primary'}`}
                    onClick={() =>
                      perform(
                        () => changeBooking(id, value, 'professional'),
                        buttonNames[value]
                          ? `Booking updated · ${value}`
                          : 'Booking updated',
                      )
                    }
                  >
                    {buttonNames[value]}
                  </button>
                ))}
              {editable && (
                <button
                  className="btn secondary"
                  onClick={() => setScheduling(true)}
                >
                  Reschedule
                </button>
              )}
              {(editable || changes.includes('Cancelled')) && (
                <button
                  className="btn secondary"
                  onClick={() => setCancel(true)}
                >
                  {role === 'professional' && row.status === 'Pending'
                    ? 'Reject request'
                    : 'Cancel booking'}
                </button>
              )}
              {role !== 'admin' && (
                <Link
                  className="btn secondary"
                  href={
                    role === 'customer'
                      ? `/customer/messages?pro=${pro.id}`
                      : `/professional/messages?customer=${customer.id}`
                  }
                >
                  <MessageSquare size={16} /> Message
                </Link>
              )}
              {role === 'customer' && !active(row.status) && (
                <Link
                  className="btn secondary"
                  href={`/booking/${pro.id}?service=${row.serviceId}`}
                >
                  Book again <ArrowRight size={16} />
                </Link>
              )}
            </div>
            {role === 'customer' && <ReportButton id={pro.id} bookingId={id} />}
          </Panel>
          <Panel title="Booking timeline">
            <ol className="timeline">
              {row.history.map((event, index) => (
                <li key={index}>
                  <span />
                  <div>
                    <strong>{event.note ?? event.status}</strong>
                    <small>{timestamp(event.at)} IST</small>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
          {role === 'customer' && row.status === 'Completed' && (
            <Panel
              title={review ? 'Your review' : 'Rate your service'}
              subtitle="Reviews are linked to completed demo bookings."
            >
              {review ? (
                <>
                  <div className="rating">
                    <Star size={17} fill="currentColor" />
                    {review.rating} / 5
                  </div>
                  <p>{review.comment}</p>
                  {review.hidden && (
                    <Tag tone="attention">Hidden from public profile</Tag>
                  )}
                </>
              ) : (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    perform(
                      () =>
                        submitReview(id, rating, String(data.get('review'))),
                      'Review published',
                    );
                  }}
                >
                  <div
                    className="star-buttons"
                    role="group"
                    aria-label="Rating"
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                        aria-pressed={rating === value}
                        type="button"
                        key={value}
                        onClick={() => setRating(value)}
                      >
                        <Star
                          size={25}
                          fill={rating >= value ? 'currentColor' : 'none'}
                        />
                      </button>
                    ))}
                  </div>
                  <Field title="Tell us about the appointment">
                    <textarea
                      required
                      minLength={10}
                      maxLength={600}
                      name="review"
                      rows={3}
                    />
                  </Field>
                  <button
                    className="btn primary"
                    type="submit"
                    disabled={!rating}
                  >
                    Submit review
                  </button>
                </form>
              )}
            </Panel>
          )}
        </div>
        <div className="stack">
          <Panel
            title="Transaction"
            subtitle={
              row.status === 'Completed'
                ? 'Included in demo marketplace totals.'
                : 'Recognised as revenue after completion.'
            }
          >
            <dl className="definition-list">
              <div>
                <dt>Service value</dt>
                <dd>{money(breakdown.gross)}</dd>
              </div>
              <div>
                <dt>Platform fee ({row.commission}%)</dt>
                <dd>{money(breakdown.fee)}</dd>
              </div>
              <div>
                <dt>Professional net</dt>
                <dd>{money(breakdown.net)}</dd>
              </div>
              <div className="total">
                <dt>Payment</dt>
                <dd>{row.payment}</dd>
              </div>
            </dl>
          </Panel>
          {role === 'admin' &&
            state.disputes
              .filter((item) => item.bookingId === id)
              .map((dispute) => (
                <Link
                  className="panel text-link"
                  key={dispute.id}
                  href="/admin/disputes"
                >
                  <Flag size={17} /> {dispute.status} report · {dispute.id}
                </Link>
              ))}
        </div>
      </div>
      {scheduling && role !== 'admin' && (
        <RescheduleDialog
          row={row}
          pro={pro}
          actor={role}
          onClose={() => setScheduling(false)}
        />
      )}
      {cancel && role !== 'admin' && (
        <Dialog
          title={
            role === 'professional' && row.status === 'Pending'
              ? 'Reject this request?'
              : 'Cancel this booking?'
          }
          onClose={() => setCancel(false)}
        >
          <p>
            The other party will receive a notification. This booking will be
            removed from your upcoming appointments.
          </p>
          <div className="actions end">
            <button className="btn secondary" onClick={() => setCancel(false)}>
              Keep booking
            </button>
            <button
              className="btn danger"
              onClick={() => {
                if (
                  perform(() => {
                    changeBooking(id, 'Cancelled', role);
                    return true;
                  }, 'Booking cancelled')
                )
                  setCancel(false);
              }}
            >
              Confirm cancellation
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
