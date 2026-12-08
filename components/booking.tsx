'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  CreditCard,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { book, perform, reschedule } from '@/lib/actions';
import {
  clockLabel,
  dateKey,
  money,
  prettyDate,
  slots,
  totals,
  visibleProfessionals,
} from '@/lib/logic';
import { useDemo } from '@/lib/repository';
import type { Booking, Payment, Professional } from '@/lib/types';
import { Rating } from './marketplace';
import {
  Breadcrumb,
  Dialog,
  Empty,
  Field,
  Panel,
  Photo,
  StatusTag,
  Tag,
} from './ui';

const steps = ['Service', 'Appointment', 'Address', 'Review', 'Payment'];
export function Appointments({
  pro,
  duration,
  day,
  time,
  setDay,
  setTime,
  except,
}: {
  pro: Professional;
  duration: number;
  day: string;
  time: string;
  setDay: (value: string) => void;
  setTime: (value: string) => void;
  except?: string;
}) {
  const state = useDemo();
  const options = slots(pro, day, duration, state.bookings, except);
  const quickDays = Array.from({ length: 7 }, (_, index) => dateKey(index));
  return (
    <div>
      <div className="date-strip">
        {quickDays.map((date) => (
          <button
            key={date}
            type="button"
            className={`btn small ${day === date ? 'primary' : 'secondary'}`}
            aria-pressed={day === date}
            onClick={() => setDay(date)}
          >
            {prettyDate(date)}
          </button>
        ))}
      </div>
      <Field title="Appointment date">
        <input
          type="date"
          min={dateKey()}
          max={dateKey(60)}
          value={day}
          onChange={(event) => setDay(event.target.value)}
        />
      </Field>
      <strong>
        Available times <small className="muted">· IST</small>
      </strong>
      <div className="slot-grid">
        {options.length ? (
          options.map((option) => (
            <button
              type="button"
              key={option}
              aria-pressed={time === option}
              className={`btn small ${time === option ? 'primary' : 'secondary'}`}
              onClick={() => setTime(option)}
            >
              {clockLabel(option)}
            </button>
          ))
        ) : (
          <p className="muted">
            No open appointments on this day. Choose another date.
          </p>
        )}
      </div>
    </div>
  );
}
export function RescheduleDialog({
  row,
  pro,
  onClose,
  actor = 'customer',
}: {
  row: Booking;
  pro: Professional;
  onClose: () => void;
  actor?: 'customer' | 'professional';
}) {
  const [day, setDay] = useState(row.date < dateKey() ? dateKey(1) : row.date);
  const [time, setTime] = useState('');
  return (
    <Dialog title="Reschedule appointment" onClose={onClose}>
      <p>Choose a new date and time for {row.serviceName}.</p>
      <Appointments
        pro={pro}
        duration={row.duration}
        day={day}
        time={time}
        setDay={(value) => {
          setDay(value);
          setTime('');
        }}
        setTime={setTime}
        except={row.id}
      />
      <div className="actions end top-gap-small">
        <button className="btn secondary" onClick={onClose}>
          Keep appointment
        </button>
        <button
          className="btn primary"
          disabled={!time}
          onClick={() => {
            if (
              perform(() => {
                reschedule(row.id, day, time, actor);
                return true;
              }, 'Appointment rescheduled')
            )
              onClose();
          }}
        >
          Confirm new time
        </button>
      </div>
    </Dialog>
  );
}

export function BookingFlow({
  id,
  preferred = '',
}: {
  id: string;
  preferred?: string;
}) {
  const state = useDemo();
  const router = useRouter();
  const pro = visibleProfessionals(state).find((row) => row.id === id);
  const customer = state.customers.find((row) => row.id === state.customerId)!;
  const enabled = pro?.services.filter((service) => service.enabled) ?? [];
  const [step, setStep] = useState(0);
  const [serviceId, setService] = useState(preferred);
  const [day, setDay] = useState(dateKey(1));
  const [time, setTime] = useState('');
  const [immediate, setImmediate] = useState(false);
  const [address, setAddress] = useState(customer.addresses[0] ?? '');
  const [notes, setNotes] = useState('');
  const [payment, setPayment] = useState<Payment>('Demo UPI');
  const [submitting, setSubmitting] = useState(false);
  const service = enabled.find((row) => row.id === serviceId);
  if (!pro || !enabled.length)
    return (
      <main id="main" className="wrap standalone-empty">
        <Empty
          icon={CalendarDays}
          title="Booking unavailable"
          text="This professional has no bookable service right now."
          href="/explore"
          label="Find another professional"
        />
      </main>
    );
  const first = slots(
    pro,
    dateKey(),
    service?.duration ?? 60,
    state.bookings,
  )[0];
  const scheduleValid = !!(
    service &&
    time &&
    slots(pro, day, service.duration, state.bookings).includes(time)
  );
  const price = service
    ? totals({ price: service.price, commission: state.settings.commission })
    : null;
  function confirm() {
    if (submitting || !service) return;
    setSubmitting(true);
    const confirmation = perform(
      () =>
        book({
          professionalId: id,
          serviceId: service.id,
          date: day,
          time,
          address,
          notes,
          payment,
          immediate,
        }),
      'Booking request submitted',
    );
    if (confirmation) router.push(`/booking/confirmation?id=${confirmation}`);
    else {
      setSubmitting(false);
      setStep(1);
    }
  }
  function back() {
    setStep((value) => Math.max(0, value - 1));
  }
  return (
    <main id="main" className="wrap inner-page page-section booking-page">
      <Breadcrumb
        items={[
          { label: 'Find professionals', href: '/explore' },
          { label: pro.name, href: `/professionals/${id}` },
          { label: 'Book service' },
        ]}
      />
      <div className="page-head">
        <span className="eyebrow">
          <CalendarDays size={16} /> Demo booking
        </span>
        <h1>Book a service.</h1>
        <p>Request an appointment with {pro.name.split(' ')[0]}.</p>
      </div>
      <ol className="booking-steps" aria-label="Booking progress">
        {steps.map((label, index) => (
          <li
            className={
              index === step ? 'active' : index < step ? 'complete' : ''
            }
            aria-current={index === step ? 'step' : undefined}
            key={label}
          >
            <span>{index < step ? <Check size={15} /> : index + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      <div className="booking-layout">
        <Panel
          title={
            [
              'Select a service',
              'Choose an appointment',
              'Where should we come?',
              'Review your booking',
              'Choose a demo payment method',
            ][step]
          }
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (step === 4) confirm();
              else setStep(step + 1);
            }}
          >
            {step === 0 && (
              <fieldset className="radio-stack">
                <legend className="sr-only">Services</legend>
                {enabled.map((row) => (
                  <label
                    className={`radio-card ${serviceId === row.id ? 'current' : ''}`}
                    key={row.id}
                  >
                    <input
                      type="radio"
                      name="service"
                      value={row.id}
                      checked={serviceId === row.id}
                      onChange={() => {
                        setService(row.id);
                        setTime('');
                        setImmediate(false);
                      }}
                    />
                    <span>
                      <strong>{row.name}</strong>
                      <small>
                        {row.description} · {row.duration} min
                      </small>
                    </span>
                    <b>{money(row.price)}</b>
                  </label>
                ))}
              </fieldset>
            )}
            {step === 1 && service && (
              <>
                {pro.schedule.immediate && first && (
                  <div className="tab-row top-gap-small">
                    <button
                      type="button"
                      className={!immediate ? 'current' : ''}
                      onClick={() => {
                        setImmediate(false);
                        setDay(dateKey(1));
                        setTime('');
                      }}
                    >
                      Schedule appointment
                    </button>
                    <button
                      type="button"
                      className={immediate ? 'current' : ''}
                      onClick={() => {
                        setImmediate(true);
                        setDay(dateKey());
                        setTime(first);
                      }}
                    >
                      Request earliest today
                    </button>
                  </div>
                )}
                {immediate ? (
                  <div className="info-box">
                    <Clock3 size={20} />
                    <div>
                      <strong>Earliest request today</strong>
                      <p>
                        {clockLabel(time)} IST · Pending professional approval
                      </p>
                    </div>
                  </div>
                ) : (
                  <Appointments
                    pro={pro}
                    duration={service.duration}
                    day={day}
                    time={time}
                    setDay={(value) => {
                      setDay(value);
                      setTime('');
                    }}
                    setTime={setTime}
                  />
                )}
              </>
            )}
            {step === 2 && (
              <>
                {customer.addresses.length > 0 && (
                  <Field title="Use a saved address">
                    <select
                      value={
                        customer.addresses.includes(address) ? address : ''
                      }
                      onChange={(event) => setAddress(event.target.value)}
                    >
                      <option value="">Enter another address</option>
                      {customer.addresses.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                  </Field>
                )}
                <Field title="Service address">
                  <input
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    minLength={8}
                    maxLength={250}
                    required
                    placeholder="Street address, area, Bengaluru"
                  />
                </Field>
                <Field title="Requirements or arrival details (optional)">
                  <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    maxLength={600}
                    rows={4}
                    placeholder="Describe the work or add an arrival instruction."
                  />
                </Field>
              </>
            )}
            {step === 3 && price && service && (
              <>
                <dl className="definition-list">
                  <div>
                    <dt>Professional</dt>
                    <dd>{pro.name}</dd>
                  </div>
                  <div>
                    <dt>Service</dt>
                    <dd>{service.name}</dd>
                  </div>
                  <div>
                    <dt>Appointment</dt>
                    <dd>
                      {prettyDate(day)} · {clockLabel(time)} IST
                    </dd>
                  </div>
                  <div>
                    <dt>Service address</dt>
                    <dd>{address}</dd>
                  </div>
                  {notes && (
                    <div>
                      <dt>Requirements</dt>
                      <dd>{notes}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Platform commission included</dt>
                    <dd>
                      {money(price.fee)} ({state.settings.commission}%)
                    </dd>
                  </div>
                  <div>
                    <dt>Professional earnings after commission</dt>
                    <dd>{money(price.net)}</dd>
                  </div>
                  <div className="total">
                    <dt>Customer total</dt>
                    <dd>{money(price.gross)}</dd>
                  </div>
                </dl>
              </>
            )}
            {step === 4 && (
              <>
                <div className="info-box">
                  <ShieldCheck size={21} />
                  <div>
                    <strong>Simulated payment</strong>
                    <p>
                      Choose a sample method. No payment credentials or real
                      charges are involved.
                    </p>
                  </div>
                </div>
                <fieldset className="radio-stack top-gap-small">
                  <legend className="sr-only">Payment methods</legend>
                  {(['Demo UPI', 'Pay after service'] as const).map((value) => (
                    <label
                      className={`radio-card ${payment === value ? 'current' : ''}`}
                      key={value}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={payment === value}
                        onChange={() => setPayment(value)}
                      />
                      <CreditCard size={19} />
                      <span>
                        <strong>{value}</strong>
                        <small>
                          {value === 'Demo UPI'
                            ? 'Simulated payment on booking'
                            : 'Simulated payment on completion'}
                        </small>
                      </span>
                    </label>
                  ))}
                </fieldset>
              </>
            )}
            <div className="between top-gap">
              <button
                type="button"
                className="btn secondary"
                onClick={back}
                disabled={step === 0}
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                type="submit"
                className="btn primary"
                disabled={
                  (!service && step === 0) ||
                  (!scheduleValid && step === 1) ||
                  submitting
                }
              >
                {step === 4
                  ? submitting
                    ? 'Confirming…'
                    : 'Confirm booking'
                  : 'Continue'}{' '}
                <ArrowRight size={17} />
              </button>
            </div>
          </form>
        </Panel>
        <Panel title="Booking summary">
          <div className="summary-person">
            <Photo src={pro.image} alt="" className="avatar" sizes="54px" />
            <div>
              <strong>{pro.name}</strong>
              <p>{pro.occupation}</p>
            </div>
          </div>
          <Rating id={pro.id} />
          <p className="inline-icon">
            <MapPin size={15} /> {pro.area}, Bengaluru
          </p>
          {service && (
            <dl className="definition-list">
              <div>
                <dt>{service.name}</dt>
                <dd>{money(service.price)}</dd>
              </div>
              {day && time && (
                <div>
                  <dt>Appointment</dt>
                  <dd>
                    {prettyDate(day)} · {clockLabel(time)}
                  </dd>
                </div>
              )}
              <div className="total">
                <dt>Total</dt>
                <dd>{money(service.price)}</dd>
              </div>
            </dl>
          )}
          <Tag tone="positive">
            <ShieldCheck size={14} /> Demonstration only
          </Tag>
        </Panel>
      </div>
    </main>
  );
}
export function BookingConfirmation({ id }: { id?: string }) {
  const state = useDemo();
  const row = state.bookings.find(
    (item) =>
      item.id === (id || state.latestBooking) &&
      item.customerId === state.customerId,
  );
  if (!row)
    return (
      <main id="main" className="wrap standalone-empty">
        <Empty
          icon={CalendarDays}
          title="No booking to display"
          text="Your confirmed requests are in the bookings workspace."
          href="/customer/bookings"
          label="View bookings"
        />
      </main>
    );
  const pro = state.professionals.find(
    (item) => item.id === row.professionalId,
  );
  return (
    <main id="main" className="wrap confirmation">
      <div className="confirm-card">
        <span className="confirm-icon">
          <CheckCircle2 size={42} />
        </span>
        <Tag tone="positive">Demo booking</Tag>
        <h1>Booking requested.</h1>
        <p>
          {pro?.name} can accept the request from their professional workspace.
        </p>
        <dl className="definition-list">
          <div>
            <dt>Booking ID</dt>
            <dd>{row.id}</dd>
          </div>
          <div>
            <dt>Service</dt>
            <dd>{row.serviceName}</dd>
          </div>
          <div>
            <dt>Appointment</dt>
            <dd>
              {prettyDate(row.date)} · {clockLabel(row.time)} IST
            </dd>
          </div>
          <div>
            <dt>Customer total</dt>
            <dd>{money(row.price)}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <StatusTag status={row.status} />
            </dd>
          </div>
        </dl>
        <div className="actions">
          <Link className="btn primary" href={`/customer/bookings/${row.id}`}>
            View booking <ArrowRight size={17} />
          </Link>
          <Link className="btn secondary" href="/explore">
            Continue exploring
          </Link>
        </div>
      </div>
    </main>
  );
}
