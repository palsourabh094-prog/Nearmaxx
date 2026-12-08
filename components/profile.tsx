'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  Flag,
  GitCompareArrows,
  Heart,
  MapPin,
  MessageSquare,
  Phone,
  Share2,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  perform,
  recordView,
  submitDispute,
  toggleCompare,
  toggleSaved,
} from '@/lib/actions';
import { categoryName } from '@/lib/catalog';
import {
  clockLabel,
  dateKey,
  distance,
  money,
  prettyDate,
  slots,
  visibleProfessionals,
} from '@/lib/logic';
import { useDemo } from '@/lib/repository';
import { Rating } from './marketplace';
import {
  Breadcrumb,
  Dialog,
  Empty,
  Field,
  Panel,
  Photo,
  Tag,
  Verified,
} from './ui';

export function ReportButton({
  id,
  bookingId,
}: {
  id: string;
  bookingId?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="text-link" onClick={() => setOpen(true)}>
        <Flag size={16} />{' '}
        {bookingId ? 'Report a booking issue' : 'Report professional'}
      </button>
      {open && (
        <Dialog
          title={
            bookingId ? 'Report a booking issue' : 'Report this professional'
          }
          onClose={() => setOpen(false)}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              if (
                perform(() => {
                  submitDispute(id, String(data.get('description')), bookingId);
                  return true;
                }, 'Report submitted for demo review')
              )
                setOpen(false);
            }}
          >
            <Field title="Describe what happened">
              <textarea
                name="description"
                required
                minLength={10}
                maxLength={800}
                rows={4}
                placeholder="Include the details that will help review this case."
              />
            </Field>
            <button type="submit" className="btn primary">
              Submit report
            </button>
          </form>
        </Dialog>
      )}
    </>
  );
}

export function ProfessionalProfile({ id }: { id: string }) {
  const state = useDemo();
  const pro = visibleProfessionals(state).find((row) => row.id === id);
  const full = state.professionals.find((row) => row.id === id);
  const [day, setDay] = useState(dateKey(1));
  useEffect(() => {
    if (id) recordView(id);
  }, [id]);
  if (
    !pro &&
    !(full && state.role === 'professional' && full.id === state.professionalId)
  ) {
    return (
      <main id="main" className="wrap standalone-empty">
        <Empty
          icon={BriefcaseBusiness}
          title="Profile unavailable"
          text="This professional is currently unavailable in the marketplace."
          href="/explore"
          label="Find another professional"
        />
      </main>
    );
  }
  const person = pro ?? full!;
  const customer = state.customers.find((row) => row.id === state.customerId)!;
  const services = person.services.filter((service) => service.enabled);
  const reviews = state.reviews.filter(
    (row) => row.professionalId === id && !row.hidden,
  );
  const jobs = state.bookings.filter(
    (row) => row.professionalId === id && row.status === 'Completed',
  );
  const saved = customer.saved.includes(id);
  const compared = state.compare.includes(id);
  const prices = services.map((service) => service.price);
  const shortest = Math.min(...services.map((service) => service.duration));
  const availableSlots = slots(person, day, shortest, state.bookings);
  async function share() {
    try {
      if (navigator.share)
        await navigator.share({
          title: person.name + ' on NEARMAXX',
          url: window.location.href,
        });
      else {
        await navigator.clipboard.writeText(window.location.href);
        perform(() => true, 'Profile link copied');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      perform(() => {
        throw Error('Copy this profile’s URL from your browser address bar.');
      });
    }
  }
  return (
    <main id="main" className="wrap inner-page page-section public-profile">
      <Breadcrumb
        items={[
          { label: 'Find professionals', href: '/explore' },
          { label: person.name },
        ]}
      />
      <div className="profile-banner">
        <Photo
          src={
            id === 'pro-1'
              ? '/images/hero-electrician.webp'
              : `/images/${person.category}.webp`
          }
          alt=""
          className={id === 'pro-1' ? 'electrician-cover' : ''}
          priority
          sizes="1100px"
        />
        <Tag tone="dark">Fictional demo profile</Tag>
      </div>
      <div className="profile-intro">
        <Photo
          className="profile-avatar"
          src={person.image}
          alt={person.name}
          sizes="132px"
        />
        <div className="profile-identity">
          <span className="eyebrow">
            {state.settings.categoryNames[person.category] ??
              categoryName(person.category)}
          </span>
          <h1>{person.name}</h1>
          <p>
            {person.occupation} · {person.area}, Bengaluru
          </p>
          <div className="actions">
            <Rating id={id} />
            {person.verification === 'verified' && <Verified />}
          </div>
        </div>
        <div className="actions profile-buttons">
          <button
            className="icon-btn"
            aria-label={saved ? 'Unsave professional' : 'Save professional'}
            aria-pressed={saved}
            onClick={() =>
              perform(
                () => toggleSaved(id),
                saved
                  ? 'Removed from saved professionals'
                  : 'Professional saved',
              )
            }
          >
            <Heart size={20} fill={saved ? 'currentColor' : 'none'} />
          </button>
          <button
            className="icon-btn"
            onClick={share}
            aria-label="Share profile"
          >
            <Share2 size={19} />
          </button>
          <button
            className="icon-btn"
            onClick={() =>
              perform(
                () => toggleCompare(id),
                compared ? 'Removed from comparison' : 'Added to comparison',
              )
            }
            aria-label={
              compared ? 'Remove from comparison' : 'Add to comparison'
            }
            aria-pressed={compared}
          >
            <GitCompareArrows size={19} />
          </button>
          {state.compare.length >= 2 && (
            <Link href="/compare" className="btn secondary">
              View comparison
            </Link>
          )}
        </div>
      </div>
      <nav className="profile-tabs" aria-label="Profile sections">
        {[
          ['About', 'about'],
          ['Services', 'services'],
          ['Availability', 'availability'],
          ['Portfolio', 'portfolio'],
          ['Reviews', 'reviews'],
        ].map(([label, anchor]) => (
          <a href={'#' + anchor} key={anchor}>
            {label}
          </a>
        ))}
      </nav>
      <div className="profile-layout">
        <div className="stack">
          <div id="about">
            <Panel title={`About ${person.name.split(' ')[0]}`}>
              <p>{person.bio}</p>
              <div className="pro-meta profile-meta">
                <span>
                  <BriefcaseBusiness size={17} /> {person.experience} years of
                  experience
                </span>
                <span>
                  <MapPin size={17} /> {person.radius} km service radius
                </span>
                <span>
                  <Clock3 size={17} /> Typically replies in{' '}
                  {person.responseMinutes}m
                </span>
              </div>
              <h3>Skills & specialisations</h3>
              <div className="chips">
                {person.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </Panel>
          </div>
          <div id="services">
            <Panel
              title="Services & pricing"
              subtitle="Listed demo prices in INR."
            >
              <div className="data-list">
                {services.length ? (
                  services.map((service) => (
                    <article key={service.id} className="between service-row">
                      <div>
                        <strong>{service.name}</strong>
                        <p>{service.description}</p>
                        <small>
                          <Clock3 size={14} /> {service.duration} min
                          {service.package ? ' · Package' : ''}
                        </small>
                      </div>
                      <div>
                        <strong>{money(service.price)}</strong>
                        {pro && (
                          <Link
                            className="btn secondary"
                            href={`/booking/${id}?service=${service.id}`}
                          >
                            Select <ArrowRight size={15} />
                          </Link>
                        )}
                      </div>
                    </article>
                  ))
                ) : (
                  <p>No services are listed yet.</p>
                )}
              </div>
            </Panel>
          </div>
          <div id="availability">
            <Panel
              title="Availability calendar"
              subtitle="Select a day to see the first available times for the shortest service."
            >
              <div className="date-strip">
                {Array.from({ length: 7 }, (_, offset) => dateKey(offset)).map(
                  (date) => (
                    <button
                      className={`btn small ${day === date ? 'primary' : 'secondary'}`}
                      key={date}
                      onClick={() => setDay(date)}
                    >
                      {prettyDate(date)}
                    </button>
                  ),
                )}
              </div>
              <div className="chips top-gap-small">
                {availableSlots.length ? (
                  availableSlots.map((time) => (
                    <span key={time}>{clockLabel(time)}</span>
                  ))
                ) : (
                  <p>No remaining slots on this day.</p>
                )}
              </div>
            </Panel>
          </div>
          <div id="portfolio">
            <Panel
              title="Portfolio"
              subtitle={
                id.startsWith('pro-') &&
                person.portfolio.some(
                  (src) => src === `/images/${person.category}.webp`,
                )
                  ? 'Sample work imagery for this service category.'
                  : 'Selected work from this demo professional.'
              }
            >
              {person.portfolio.length ? (
                <div className="portfolio-grid">
                  {person.portfolio.map((src, i) => (
                    <Photo
                      src={src}
                      alt={`Portfolio image ${i + 1}`}
                      key={i}
                      sizes="440px"
                    />
                  ))}
                </div>
              ) : (
                <p>No portfolio images added yet.</p>
              )}
            </Panel>
          </div>
          <Panel
            title="Completed service history"
            subtitle="Recent completed demo services."
          >
            {jobs.length ? (
              <div className="data-list">
                {[...jobs]
                  .sort((a, b) =>
                    (b.completedAt ?? b.date).localeCompare(
                      a.completedAt ?? a.date,
                    ),
                  )
                  .slice(0, 5)
                  .map((job) => (
                    <div key={job.id} className="between service-row">
                      <strong>{job.serviceName}</strong>
                      <span>{prettyDate(job.completedAt ?? job.date)}</span>
                    </div>
                  ))}
              </div>
            ) : (
              <p>No services have been completed yet.</p>
            )}
          </Panel>
          <div id="reviews">
            <Panel
              title="Reviews from completed bookings"
              subtitle={`${jobs.length} completed demo ${jobs.length === 1 ? 'service' : 'services'}`}
            >
              <div className="data-list">
                {reviews.length ? (
                  reviews.map((review) => (
                    <article className="review-row" key={review.id}>
                      <div className="between">
                        <strong>
                          {state.customers.find(
                            (row) => row.id === review.customerId,
                          )?.name ?? 'Demo customer'}
                        </strong>
                        <span className="rating">
                          <Star size={15} fill="currentColor" />
                          {review.rating}/5
                        </span>
                      </div>
                      <p>{review.comment}</p>
                      <small>
                        {prettyDate(review.at)} · Completed demo booking ·{' '}
                        {jobs.find((row) => row.id === review.bookingId)
                          ?.serviceName ?? 'Service'}
                      </small>
                    </article>
                  ))
                ) : (
                  <p>No public reviews yet.</p>
                )}
              </div>
            </Panel>
          </div>
        </div>
        <aside className="stack profile-aside">
          <Panel
            title={
              prices.length
                ? `From ${money(Math.min(...prices))}`
                : 'Contact professional'
            }
            subtitle={`${distance(person, state.area).toFixed(1)} km from ${state.area}`}
          >
            {pro && services.length > 0 && (
              <Link className="btn primary block" href={`/booking/${id}`}>
                <CalendarDays size={17} /> Book service
              </Link>
            )}
            <Link
              className="btn secondary block top-gap-small"
              href={`/customer/messages?pro=${id}`}
            >
              <MessageSquare size={17} /> Message
            </Link>
            <ReportButton id={id} />
          </Panel>
          <Panel
            title="Trust & qualifications"
            subtitle="All verification checks are simulated."
          >
            <ul className="verification-list">
              <li>
                <Phone size={16} />
                {person.phoneVerified ? 'Phone checked' : 'Phone check pending'}
              </li>
              <li>
                <ShieldCheck size={16} />
                {person.verification === 'verified'
                  ? 'Identity checked'
                  : person.verification === 'flagged'
                    ? 'Identity flagged'
                    : 'Identity check pending'}
              </li>
              <li>
                <BadgeCheck size={16} />
                {person.qualificationVerified
                  ? 'Qualifications checked'
                  : 'Qualifications check pending'}
              </li>
            </ul>
            {person.qualifications.map((value) => (
              <Tag key={value}>{value}</Tag>
            ))}
          </Panel>
        </aside>
      </div>
    </main>
  );
}
