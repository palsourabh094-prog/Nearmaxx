'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  ClipboardList,
  Eye,
  IndianRupee,
  Plus,
  Sparkles,
  Star,
  Users,
  Wallet,
} from 'lucide-react';
import { newId, perform } from '@/lib/actions';
import { areas, categories, days, defaultSchedule } from '@/lib/catalog';
import { active, dateKey, metrics, mins, money, score } from '@/lib/logic';
import { repository, useDemo } from '@/lib/repository';
import type { Category, Professional, Schedule, Service } from '@/lib/types';
import { Trend } from './analytics';
import { BookingTable, Stat, WorkHeading } from './workspace-common';
import { Dialog, Field, Panel, Photo, Tag } from './ui';

export const useProfessional = () => {
  const state = useDemo();
  return (
    state.professionals.find((row) => row.id === state.professionalId) ??
    state.professionals[0]
  );
};

export function ProfessionalOverview({
  view = 'dashboard',
}: {
  view?: 'dashboard' | 'earnings' | 'analytics';
}) {
  const state = useDemo();
  const pro = useProfessional();
  const rows = state.bookings.filter((row) => row.professionalId === pro.id);
  const totals = metrics(rows);
  const rating = score(state.reviews, pro.id);
  const moneyView = view === 'earnings';
  const analytics = view === 'analytics';
  if (moneyView)
    return (
      <>
        <WorkHeading
          area="Professional workspace"
          title="Earnings"
          description="Completed bookings, illustrative commissions and what you keep."
        />
        <div className="stat-grid three">
          <Stat
            icon={IndianRupee}
            label="Gross service value"
            value={money(totals.gross)}
            detail="Completed bookings"
          />
          <Stat
            icon={Wallet}
            label="Platform commission"
            value={money(totals.fee)}
            detail="Illustrative fee withheld"
          />
          <Stat
            icon={Check}
            label="Net provider earnings"
            value={money(totals.net)}
            detail="After platform commission"
          />
        </div>
        <div className="stack top-gap">
          <Panel
            title="Net earnings over time"
            subtitle="Six weeks of simulated earnings"
          >
            <Trend rows={rows} field="net" />
          </Panel>
          <Panel
            title="Transaction history"
            subtitle="Only completed demo bookings appear here."
          >
            <BookingTable
              rows={rows.filter((row) => row.status === 'Completed')}
              role="professional"
              financial
            />
          </Panel>
        </div>
      </>
    );
  return (
    <>
      <WorkHeading
        area="Professional workspace"
        title={
          analytics ? 'Business analytics' : `Hello, ${pro.name.split(' ')[0]}.`
        }
        description={
          analytics
            ? 'Track demand, completion and customer retention from your bookings.'
            : 'Here is what’s happening with your local service business.'
        }
      />
      <div className="stat-grid">
        <Stat
          icon={Wallet}
          label="Net earnings"
          value={money(totals.net)}
          detail="Completed demo bookings"
        />
        <Stat
          icon={CalendarDays}
          label="Upcoming bookings"
          value={totals.upcoming}
          detail="Accepted, scheduled or in progress"
        />
        <Stat
          icon={ClipboardList}
          label="Pending requests"
          value={totals.pending}
          detail="Awaiting your response"
        />
        <Stat
          icon={Check}
          label="Completed jobs"
          value={totals.completed}
          detail="All-time demo services"
        />
      </div>
      <div className="stack top-gap">
        <div className="chart-grid">
          <Panel
            title={analytics ? 'Booking trends' : 'Earnings trend'}
            subtitle="Six-week view · Demo activity"
          >
            <Trend rows={rows} field={analytics ? 'count' : 'net'} />
          </Panel>
          <Panel
            title="Profile & customers"
            subtitle="Signals from your demo activity"
          >
            <div className="metric-list">
              <div>
                <span>
                  <Eye size={16} /> Profile views
                </span>
                <strong>{state.views[pro.id] ?? 0}</strong>
              </div>
              <div>
                <span>
                  <Star size={16} /> Average rating
                </span>
                <strong>
                  {rating.count ? rating.rating.toFixed(1) + ' / 5' : 'New'}
                </strong>
              </div>
              <div>
                <span>
                  <Users size={16} /> Repeat customers
                </span>
                <strong>{totals.repeat}</strong>
              </div>
              <div>
                <span>
                  <CalendarDays size={16} /> Completion rate
                </span>
                <strong>{totals.completeRate}%</strong>
              </div>
              <div>
                <span>
                  <Users size={16} /> Repeat customer rate
                </span>
                <strong>{totals.repeatRate}%</strong>
              </div>
            </div>
          </Panel>
        </div>
        {!analytics && (
          <Panel
            title="Requests & appointments"
            subtitle="Manage incoming bookings as they arrive."
            action={
              <Link className="text-link" href="/professional/bookings">
                All bookings <ArrowRight size={16} />
              </Link>
            }
          >
            <BookingTable
              rows={rows.filter((row) => active(row.status)).slice(0, 6)}
              role="professional"
            />
          </Panel>
        )}
      </div>
    </>
  );
}

function split(value: FormDataEntryValue | null) {
  return [
    ...new Set(
      String(value ?? '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}
function serviceFields(data: FormData, existing?: Service): Service {
  const name = String(data.get('service')).trim();
  const price = Number(data.get('price'));
  const duration = Number(data.get('duration'));
  const description = String(data.get('description') ?? '').trim();
  if (
    name.length < 3 ||
    !Number.isFinite(price) ||
    price < 50 ||
    price > 100000 ||
    !Number.isInteger(duration) ||
    duration < 15 ||
    duration > 480
  )
    throw Error(
      'Enter a service name, a valid INR price and a duration from 15 to 480 minutes.',
    );
  return {
    id: existing?.id ?? newId(),
    name,
    price,
    duration,
    description,
    enabled: existing?.enabled ?? true,
    package: data.get('package') === 'on',
  };
}
function ServiceInputs({ service }: { service?: Service }) {
  return (
    <>
      <Field title="Service name">
        <input
          name="service"
          minLength={3}
          required
          maxLength={80}
          defaultValue={service?.name}
        />
      </Field>
      <div className="form-duo">
        <Field title="Price (₹)">
          <input
            name="price"
            type="number"
            min={50}
            max={100000}
            step="0.01"
            required
            defaultValue={service?.price}
          />
        </Field>
        <Field title="Duration (minutes)">
          <input
            name="duration"
            type="number"
            min={15}
            max={480}
            step={1}
            required
            defaultValue={service?.duration ?? 60}
          />
        </Field>
      </div>
      <Field title="Service description">
        <textarea
          name="description"
          rows={3}
          maxLength={300}
          defaultValue={service?.description}
        />
      </Field>
      <label className="check">
        <input
          type="checkbox"
          name="package"
          defaultChecked={service?.package}
        />{' '}
        Offer as a package
      </label>
    </>
  );
}
export function ServicesManagement() {
  const pro = useProfessional();
  const [edit, setEdit] = useState<Service | 'new' | null>(null);
  return (
    <>
      <WorkHeading
        area="Professional workspace"
        title="Services"
        description="Update what customers can book and what each service costs."
        action={
          <button className="btn primary" onClick={() => setEdit('new')}>
            <Plus size={17} /> Add service
          </button>
        }
      />
      <Panel title="Service menu">
        <div className="data-list">
          {pro.services.map((service) => (
            <div className="between service-row" key={service.id}>
              <div>
                <strong>{service.name}</strong>
                <p>{service.description}</p>
                <small>
                  {money(service.price)} · {service.duration} min{' '}
                  {service.package ? ' · Package' : ''}
                </small>
              </div>
              <div className="actions">
                <Tag tone={service.enabled ? 'positive' : ''}>
                  {service.enabled ? 'Enabled' : 'Disabled'}
                </Tag>
                <button
                  className="btn secondary small"
                  onClick={() => setEdit(service)}
                >
                  Edit
                </button>
                <button
                  className="btn secondary small"
                  onClick={() =>
                    perform(
                      () =>
                        repository.transact((draft) => {
                          const row = draft.professionals
                            .find((item) => item.id === pro.id)
                            ?.services.find((item) => item.id === service.id);
                          if (row) row.enabled = !row.enabled;
                        }),
                      service.enabled ? 'Service disabled' : 'Service enabled',
                    )
                  }
                >
                  {service.enabled ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </Panel>
      {edit && (
        <Dialog
          title={edit === 'new' ? 'Add a service' : 'Edit service'}
          onClose={() => setEdit(null)}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              if (
                perform(() => {
                  const next = serviceFields(
                    data,
                    edit === 'new' ? undefined : edit,
                  );
                  repository.transact((draft) => {
                    const services = draft.professionals.find(
                      (row) => row.id === pro.id,
                    )!.services;
                    const index = services.findIndex(
                      (row) => row.id === next.id,
                    );
                    if (index < 0) services.push(next);
                    else services[index] = next;
                  });
                  return true;
                }, 'Service saved')
              )
                setEdit(null);
            }}
          >
            <ServiceInputs service={edit === 'new' ? undefined : edit} />
            <button className="btn primary top-gap-small" type="submit">
              Save service
            </button>
          </form>
        </Dialog>
      )}
    </>
  );
}

function ScheduleInputs({ schedule }: { schedule: Schedule }) {
  return (
    <>
      <fieldset className="radio-stack">
        <legend>Working days</legend>
        <div className="weekday-controls">
          {days.map((day, index) => (
            <label className="check" key={day}>
              <input
                type="checkbox"
                name="day"
                value={index}
                defaultChecked={schedule.days.includes(index)}
              />
              {day}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="form-duo">
        <Field title="Opens at (IST)">
          <input
            type="time"
            name="start"
            required
            defaultValue={schedule.start}
          />
        </Field>
        <Field title="Closes at (IST)">
          <input type="time" name="end" required defaultValue={schedule.end} />
        </Field>
      </div>
      <label className="check">
        <input
          name="immediate"
          type="checkbox"
          defaultChecked={schedule.immediate}
        />{' '}
        Accept earliest available same-day requests
      </label>
    </>
  );
}
function scheduleFields(data: FormData, blocked: string[]): Schedule {
  const start = String(data.get('start'));
  const end = String(data.get('end'));
  const weekly = data.getAll('day').map(Number);
  if (!weekly.length || mins(end) - mins(start) < 30)
    throw Error(
      'Select a working day and set closing at least 30 minutes after opening.',
    );
  return {
    start,
    end,
    days: weekly,
    blocked,
    immediate: data.get('immediate') === 'on',
  };
}
export function AvailabilityManagement() {
  const pro = useProfessional();
  const state = useDemo();
  const upcoming = state.bookings.filter(
    (row) =>
      row.professionalId === pro.id &&
      active(row.status) &&
      row.date >= dateKey(),
  );
  function update(next: Schedule) {
    if (
      upcoming.some(
        (row) =>
          next.blocked.includes(row.date) ||
          !next.days.includes(
            new Date(row.date + 'T12:00:00+05:30').getUTCDay(),
          ) ||
          mins(row.time) < mins(next.start) ||
          mins(row.time) + row.duration > mins(next.end),
      )
    ) {
      throw Error(
        'This change conflicts with an active booking. Reschedule or cancel it first.',
      );
    }
    repository.transact((draft) => {
      draft.professionals.find((row) => row.id === pro.id)!.schedule = next;
    });
  }
  return (
    <>
      <WorkHeading
        area="Professional workspace"
        title="Availability"
        description="Set a weekly schedule and protect time that isn’t bookable."
      />
      <div className="half-grid">
        <Panel
          title="Weekly schedule"
          subtitle="Times are shown in Indian Standard Time."
        >
          <form
            key={
              pro.id +
              pro.schedule.start +
              pro.schedule.end +
              pro.schedule.days.join('') +
              String(pro.schedule.immediate)
            }
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              perform(
                () => update(scheduleFields(data, pro.schedule.blocked)),
                'Working hours saved',
              );
            }}
          >
            <ScheduleInputs schedule={pro.schedule} />
            <button type="submit" className="btn primary top-gap-small">
              Save schedule
            </button>
          </form>
        </Panel>
        <Panel
          title="Blocked dates"
          subtitle="Appointments can’t be requested on these days."
        >
          <div className="data-list">
            {pro.schedule.blocked.map((date) => (
              <div className="between list-link" key={date}>
                <strong>{date}</strong>
                <button
                  className="link-button"
                  onClick={() =>
                    perform(
                      () =>
                        update({
                          ...pro.schedule,
                          blocked: pro.schedule.blocked.filter(
                            (value) => value !== date,
                          ),
                        }),
                      'Date unblocked',
                    )
                  }
                >
                  Unblock
                </button>
              </div>
            ))}
            {!pro.schedule.blocked.length && <p>No dates blocked.</p>}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const value = String(new FormData(form).get('blocked'));
              if (
                perform(() => {
                  if (pro.schedule.blocked.includes(value))
                    throw Error('This date is already blocked.');
                  update({
                    ...pro.schedule,
                    blocked: [...pro.schedule.blocked, value],
                  });
                  return true;
                }, 'Date blocked')
              )
                form.reset();
            }}
          >
            <Field title="Date to block">
              <input name="blocked" type="date" required min={dateKey()} />
            </Field>
            <button type="submit" className="btn secondary">
              Block date
            </button>
          </form>
        </Panel>
      </div>
    </>
  );
}

function readPhoto(file: File) {
  return new Promise<string>((resolve, reject) => {
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 500_000
    ) {
      reject(Error('Choose a JPEG, PNG or WebP under 500 KB.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(Error('The image could not be read.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}
function useImagePicker() {
  const [error, setError] = useState('');
  async function pick(file: File | undefined, onRead: (src: string) => void) {
    if (!file) return;
    try {
      onRead(await readPhoto(file));
      setError('');
    } catch (failure) {
      setError((failure as Error).message);
    }
  }
  return { error, pick };
}

function ProfileFields({
  pro,
  onboarding = false,
}: {
  pro: Professional;
  onboarding?: boolean;
}) {
  return (
    <>
      <div className="form-duo">
        <Field title="Professional name">
          <input
            name="name"
            defaultValue={pro.name}
            required
            minLength={2}
            maxLength={60}
          />
        </Field>
        <Field title="Occupation">
          <input
            name="occupation"
            defaultValue={pro.occupation}
            required
            minLength={2}
            maxLength={60}
          />
        </Field>
      </div>
      {onboarding && (
        <Field title="Primary category">
          <select name="category" defaultValue={pro.category}>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field title="Biography">
        <textarea
          name="bio"
          required
          minLength={12}
          maxLength={600}
          rows={3}
          defaultValue={pro.bio}
        />
      </Field>
      <Field title="Skills (comma separated)">
        <input
          name="skills"
          required
          maxLength={250}
          defaultValue={pro.skills.join(', ')}
        />
      </Field>
      <Field title="Qualifications (comma separated)">
        <input
          name="qualifications"
          maxLength={250}
          defaultValue={pro.qualifications.join(', ')}
        />
      </Field>
      <div className="form-duo">
        <Field title="Years of experience">
          <input
            type="number"
            name="experience"
            min={0}
            max={65}
            required
            defaultValue={pro.experience}
          />
        </Field>
        <Field title="Service radius (km)">
          <input
            type="number"
            name="radius"
            min={1}
            max={50}
            required
            defaultValue={pro.radius}
          />
        </Field>
      </div>
      <Field title="Service neighbourhood">
        <select name="area" defaultValue={pro.area}>
          {areas.map((area) => (
            <option key={area.label}>{area.label}</option>
          ))}
        </select>
      </Field>
    </>
  );
}
function updateProfile(pro: Professional, data: FormData) {
  const base =
    areas.find((area) => area.label === data.get('area')) ?? areas[0];
  const name = String(data.get('name')).trim();
  const occupation = String(data.get('occupation')).trim();
  const bio = String(data.get('bio')).trim();
  const skills = split(data.get('skills'));
  if (
    name.length < 2 ||
    occupation.length < 2 ||
    bio.length < 12 ||
    !skills.length
  )
    throw Error(
      'Complete your professional name, occupation, biography and skills.',
    );
  return {
    ...pro,
    name,
    bio,
    occupation,
    skills,
    category: (data.get('category') as Category | null) ?? pro.category,
    qualifications: split(data.get('qualifications')),
    experience: Number(data.get('experience')),
    area: base.label,
    lat: pro.lat && pro.area === base.label ? pro.lat : base.lat + 0.0035,
    lng: pro.lng && pro.area === base.label ? pro.lng : base.lng - 0.0041,
    radius: Number(data.get('radius')),
  };
}
export function ProfessionalSettings() {
  const pro = useProfessional();
  const { error, pick } = useImagePicker();
  function change(update: (current: Professional) => Professional) {
    repository.transact((draft) => {
      const index = draft.professionals.findIndex((row) => row.id === pro.id);
      draft.professionals[index] = update(draft.professionals[index]);
    });
  }
  return (
    <>
      <WorkHeading
        area="Professional workspace"
        title="Public profile"
        description="Help customers understand your work, availability and qualifications."
        action={
          <Link className="btn secondary" href={`/professionals/${pro.id}`}>
            Preview public profile <ArrowRight size={16} />
          </Link>
        }
      />
      <div className="detail-grid">
        <Panel title="Professional identity">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              perform(
                () =>
                  change((row) => {
                    const changed = updateProfile(row, data);
                    if (
                      changed.qualifications.join() !==
                      row.qualifications.join()
                    )
                      changed.qualificationVerified = false;
                    return changed;
                  }),
                'Public profile updated',
              );
            }}
            key={pro.id}
          >
            <ProfileFields pro={pro} />
            <button className="btn primary" type="submit">
              Save profile
            </button>
          </form>
        </Panel>
        <div className="stack">
          <Panel
            title="Photo & portfolio"
            subtitle="Upload sample JPEG, PNG or WebP images up to 500 KB."
          >
            <Photo
              src={pro.image}
              alt={pro.name}
              className="avatar profile-photo-edit"
              sizes="74px"
            />
            <Field title="Replace demo portrait">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  void pick(event.target.files?.[0], (src) =>
                    perform(
                      () => change((row) => ({ ...row, image: src })),
                      'Portrait updated',
                    ),
                  );
                }}
              />
            </Field>
            <div className="portfolio-grid">
              {pro.portfolio.map((src, index) => (
                <div key={index}>
                  <Photo
                    src={src}
                    alt={`Portfolio example ${index + 1}`}
                    sizes="260px"
                  />
                  <button
                    className="link-button"
                    onClick={() =>
                      perform(
                        () =>
                          change((row) => ({
                            ...row,
                            portfolio: row.portfolio.filter(
                              (_, i) => index !== i,
                            ),
                          })),
                        'Portfolio image removed',
                      )
                    }
                  >
                    Remove image
                  </button>
                </div>
              ))}
            </div>
            {pro.portfolio.length < 4 && (
              <Field title="Add portfolio image">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => {
                    void pick(event.target.files?.[0], (src) =>
                      perform(
                        () =>
                          change((row) => ({
                            ...row,
                            portfolio: [...row.portfolio, src],
                          })),
                        'Portfolio image added',
                      ),
                    );
                  }}
                />
              </Field>
            )}
            {error && <p role="alert">{error}</p>}
          </Panel>
          <Panel title="Demo verification">
            <p>
              Identity status:{' '}
              <Tag
                tone={
                  pro.verification === 'verified' ? 'positive' : 'attention'
                }
              >
                {pro.verification}
              </Tag>
            </p>
            <button
              className="btn secondary"
              disabled={pro.verification !== 'verified'}
              onClick={() =>
                perform(
                  () =>
                    change((row) => ({
                      ...row,
                      verification: 'pending',
                      qualificationVerified: false,
                    })),
                  'Verification request sent',
                )
              }
            >
              Request demo verification
            </button>
          </Panel>
        </div>
      </div>
    </>
  );
}

export function GrowthPage() {
  const state = useDemo();
  const pro = useProfessional();
  const proMetrics = metrics(
    state.bookings.filter((row) => row.professionalId === pro.id),
  );
  const suggestions = [
    {
      text: 'Show a work sample that matches your most requested service.',
      href: '/professional/profile',
      label: 'Edit portfolio',
    },
    {
      text: 'Set your real weekly availability so customers can choose confidently.',
      href: '/professional/availability',
      label: 'Edit availability',
    },
    {
      text: 'Use descriptions to explain what is included in every visit.',
      href: '/professional/services',
      label: 'Review services',
    },
  ];
  return (
    <>
      <WorkHeading
        area="Professional workspace"
        title="Growth tools"
        description="Improve your listing and see what brings customers back."
      />
      <div className="half-grid">
        <Panel title="Profile recommendations">
          <div className="data-list">
            {suggestions.map((item) => (
              <div key={item.href} className="list-link">
                <p>{item.text}</p>
                <Link className="text-link" href={item.href}>
                  {item.label} <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Customer insights">
          <div className="metric-list">
            <div>
              <span>Completed customers</span>
              <strong>{proMetrics.customers}</strong>
            </div>
            <div>
              <span>Repeat customers</span>
              <strong>{proMetrics.repeat}</strong>
            </div>
            <div>
              <span>Repeat customer rate</span>
              <strong>{proMetrics.repeatRate}%</strong>
            </div>
          </div>
        </Panel>
      </div>
      <div className="half-grid top-gap">
        <Panel
          title="Professional membership"
          action={<Tag tone="attention">Proposed</Tag>}
        >
          <p>
            A future plan could include richer customer insights and tools for
            repeat appointments.
          </p>
        </Panel>
        <Panel
          title="Promoted listings & qualified leads"
          action={<Tag tone="attention">Proposed</Tag>}
        >
          <p>
            Future paid visibility would carry a sponsored label. Qualified lead
            fees are a separate proposed model.
          </p>
        </Panel>
      </div>
    </>
  );
}

const initialProfile: Professional = {
  id: '',
  name: '',
  occupation: '',
  category: 'home-repair',
  area: 'Indiranagar',
  radius: 5,
  lat: 0,
  lng: 0,
  image: '/images/pro-1.webp',
  bio: '',
  skills: [],
  experience: 1,
  verification: 'pending',
  phoneVerified: false,
  qualificationVerified: false,
  qualifications: [],
  portfolio: [],
  responseMinutes: 60,
  services: [],
  schedule: defaultSchedule,
  published: false,
};
export function Onboarding() {
  const [step, setStep] = useState(0);
  const [pro, setPro] = useState(initialProfile);
  const [sample, setSample] = useState(false);
  const { error, pick } = useImagePicker();
  const router = useRouter();
  const titles = [
    'Professional identity',
    'Your first service',
    'Hours & verification',
    'Preview your profile',
  ];
  function next(data: FormData) {
    if (step === 0) return updateProfile(pro, data);
    if (step === 1)
      return { ...pro, services: [serviceFields(data, pro.services[0])] };
    return {
      ...pro,
      phoneVerified: data.get('phone') === 'on',
      schedule: scheduleFields(data, []),
    };
  }
  function publish() {
    const id = newId();
    perform(
      () =>
        repository.transact((state) => {
          const image =
            pro.image === initialProfile.image
              ? `/images/pro-${pro.category === 'home-repair' ? 7 : pro.category === 'fitness' ? 28 : 20}.webp`
              : pro.image;
          state.professionals.push({ ...pro, image, id, published: true });
          state.role = 'professional';
          state.professionalId = id;
          state.latestBooking = undefined;
        }),
      'Demo profile published',
    );
    router.push('/professional/dashboard');
  }
  return (
    <main id="main" className="wrap inner-page page-section booking-page">
      <div className="page-head">
        <Tag tone="positive">
          <BadgeCheck size={15} /> Demo onboarding
        </Tag>
        <h1>Make your skill discoverable.</h1>
        <p>
          Build a profile and preview your service before publishing in the
          Bengaluru demo.
        </p>
      </div>
      <ol className="booking-steps" aria-label="Onboarding progress">
        {titles.map((title, index) => (
          <li
            className={
              index === step ? 'active' : index < step ? 'complete' : ''
            }
            key={title}
          >
            <span>{index < step ? <Check size={15} /> : index + 1}</span>
            {title}
          </li>
        ))}
      </ol>
      <div className="booking-layout">
        <Panel
          title={titles[step]}
          action={
            step === 0 && !sample ? (
              <button
                className="btn secondary small"
                onClick={() => {
                  setPro((value) => ({
                    ...value,
                    name: 'Sonia Prasad',
                    occupation: 'Electrician',
                    bio: 'I help Bengaluru households with everyday installations and electrical safety checks.',
                    skills: ['Electrical repairs', 'Lighting installation'],
                    qualifications: ['Sample electrical training'],
                    experience: 6,
                  }));
                  setSample(true);
                }}
              >
                Use sample details
              </button>
            ) : undefined
          }
        >
          {step < 3 ? (
            <form
              key={step + String(sample)}
              onSubmit={(event) => {
                event.preventDefault();
                const values = new FormData(event.currentTarget);
                const result = perform(() => next(values));
                if (result) {
                  setPro(result);
                  setStep(step + 1);
                }
              }}
            >
              {step === 0 && (
                <>
                  <ProfileFields pro={pro} onboarding />
                  <Field title="Sample professional photo (optional)">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(event) => {
                        void pick(event.target.files?.[0], (image) =>
                          setPro((row) => ({ ...row, image })),
                        );
                      }}
                    />
                  </Field>
                </>
              )}
              {step === 1 && (
                <>
                  <ServiceInputs
                    service={
                      pro.services[0] ??
                      (sample
                        ? {
                            id: 'sample-service',
                            name: 'Electrical consultation',
                            price: 600,
                            duration: 60,
                            description: 'Assess everyday repair needs.',
                            enabled: true,
                          }
                        : undefined)
                    }
                  />
                  <Field title="Sample portfolio photo (optional)">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(event) => {
                        void pick(event.target.files?.[0], (image) =>
                          setPro((row) => ({ ...row, portfolio: [image] })),
                        );
                      }}
                    />
                  </Field>
                </>
              )}
              {step === 2 && (
                <>
                  <ScheduleInputs schedule={pro.schedule} />
                  <p>
                    Identity and qualifications go to a simulated admin review.
                  </p>
                  <label className="check">
                    <input
                      type="checkbox"
                      name="phone"
                      defaultChecked={pro.phoneVerified}
                    />{' '}
                    Simulate a successful phone check
                  </label>
                </>
              )}
              {error && <p role="alert">{error}</p>}
              <div className="between top-gap">
                <button
                  className="btn secondary"
                  type="button"
                  disabled={step === 0}
                  onClick={() => setStep(step - 1)}
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <button className="btn primary" type="submit">
                  {step === 2 ? 'Preview profile' : 'Continue'}{' '}
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="summary-person">
                <Photo
                  src={
                    pro.image === initialProfile.image
                      ? `/images/pro-${pro.category === 'home-repair' ? 7 : pro.category === 'fitness' ? 28 : 20}.webp`
                      : pro.image
                  }
                  alt=""
                  className="avatar"
                  sizes="54px"
                />
                <div>
                  <h3>{pro.name}</h3>
                  <p>
                    {pro.occupation} · {pro.area} · {pro.experience} years
                  </p>
                </div>
              </div>
              <p>{pro.bio}</p>
              <div className="chips">
                {pro.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
              <dl className="definition-list">
                <div>
                  <dt>{pro.services[0]?.name}</dt>
                  <dd>{money(pro.services[0]?.price ?? 0)}</dd>
                </div>
                <div>
                  <dt>Service radius</dt>
                  <dd>{pro.radius} km</dd>
                </div>
                <div>
                  <dt>Identity verification</dt>
                  <dd>Demo review pending</dd>
                </div>
              </dl>
              {pro.portfolio[0] && (
                <div className="portfolio-grid">
                  <Photo
                    src={pro.portfolio[0]}
                    alt="Sample portfolio preview"
                    sizes="260px"
                  />
                </div>
              )}
              <div className="between top-gap">
                <button className="btn secondary" onClick={() => setStep(2)}>
                  <ArrowLeft size={16} /> Back
                </button>
                <button className="btn primary" onClick={publish}>
                  Publish demo profile <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </Panel>
        <Panel title="Your business, discoverable">
          <span className="icon-tile">
            <Sparkles size={22} />
          </span>
          <p>
            Add what customers need to decide: a clear service, price, working
            hours and examples of your work.
          </p>
          <Tag tone="positive">Sample information only</Tag>
        </Panel>
      </div>
    </main>
  );
}
