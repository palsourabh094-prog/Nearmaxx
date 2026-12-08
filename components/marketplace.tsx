'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarClock,
  ChevronRight,
  Clock3,
  GitCompareArrows,
  Heart,
  LayoutGrid,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { perform, selectArea, toggleCompare, toggleSaved } from '@/lib/actions';
import { areas, categories } from '@/lib/catalog';
import {
  available,
  dateKey,
  distance,
  money,
  priceFrom,
  score,
  searchable,
  visibleProfessionals,
} from '@/lib/logic';
import { repository, useDemo } from '@/lib/repository';
import type { Category, Professional } from '@/lib/types';
import { Breadcrumb, Empty, Field, Photo, Tag } from './ui';

export function Rating({ id }: { id: string }) {
  const rating = score(useDemo().reviews, id);
  return (
    <span className="rating">
      <Star size={15} fill="currentColor" />
      <strong>{rating.count ? rating.rating.toFixed(1) : 'New'}</strong>
      {rating.count > 0 && (
        <span>
          ({rating.count} demo {rating.count === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </span>
  );
}
const km = (pro: Professional, area: string) =>
  `${distance(pro, area).toFixed(1)} km`;

export function ProCard({
  pro,
  list = false,
}: {
  pro: Professional;
  list?: boolean;
}) {
  const state = useDemo();
  const customer = state.customers.find(
    (item) => item.id === state.customerId,
  )!;
  const saved = customer.saved.includes(pro.id);
  const compared = state.compare.includes(pro.id);
  const today = available(pro, state.bookings);
  const tomorrow = available(pro, state.bookings, dateKey(1));
  const price = priceFrom(pro);
  return (
    <article className={`pro-card ${list ? 'pro-list-card' : ''}`}>
      <div className="pro-card-top">
        <Link
          className="pro-photo-link"
          href={`/professionals/${pro.id}`}
          aria-label={`View ${pro.name}'s profile`}
        >
          <Photo
            src={pro.image}
            alt={pro.name}
            className="pro-photo"
            sizes="100px"
          />
        </Link>
        <div className="pro-identity">
          <div className="pro-name">
            <Link href={`/professionals/${pro.id}`}>{pro.name}</Link>
            {pro.verification === 'verified' && (
              <span title="Demo identity verified">
                <BadgeCheck size={18} />
              </span>
            )}
          </div>
          <p>{pro.occupation}</p>
          <Rating id={pro.id} />
        </div>
        <button
          type="button"
          className={`icon-btn save ${saved ? 'selected' : ''}`}
          aria-label={`${saved ? 'Unsave' : 'Save'} ${pro.name}`}
          aria-pressed={saved}
          onClick={() => {
            perform(
              () => {
                const value = toggleSaved(pro.id);
                return value;
              },
              saved ? 'Removed from saved professionals' : 'Professional saved',
            );
          }}
        >
          <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="pro-meta">
        <span>
          <MapPin size={15} /> {km(pro, state.area)}
        </span>
        <span>
          <BriefcaseBusiness size={15} /> {pro.experience} years
        </span>
      </div>
      <div className="chips pro-skills">
        {pro.skills
          .filter((skill) => skill !== pro.occupation)
          .slice(0, 2)
          .map((skill) => (
            <span key={skill}>{skill}</span>
          ))}
      </div>
      <div className="between pro-price">
        <span>
          {price === null ? (
            <strong>No services listed</strong>
          ) : (
            <>
              From <strong>{money(price)}</strong>
            </>
          )}
        </span>
        <Tag tone={today || tomorrow ? 'positive' : ''}>
          <Clock3 size={13} />{' '}
          {today ? 'Available today' : tomorrow ? 'Tomorrow' : 'Check schedule'}
        </Tag>
      </div>
      <div className="pro-actions">
        <Link href={`/professionals/${pro.id}`} className="btn secondary">
          View profile
        </Link>
        {price !== null && (
          <Link href={`/booking/${pro.id}`} className="btn primary">
            Book <ArrowUpRight size={15} />
          </Link>
        )}
      </div>
      <label className="check compare-check">
        <input
          type="checkbox"
          checked={compared}
          aria-label={`Compare ${pro.name}`}
          onChange={() => perform(() => toggleCompare(pro.id))}
        />{' '}
        Compare
      </label>
    </article>
  );
}

export function CompareTray() {
  const state = useDemo();
  if (!state.compare.length) return null;
  const names = state.compare
    .map((id) => state.professionals.find((pro) => pro.id === id)?.name)
    .filter(Boolean);
  return (
    <div
      className="compare-tray"
      role="region"
      aria-label="Comparison selection"
    >
      <span className="icon-tile">
        <GitCompareArrows size={19} />
      </span>
      <div>
        <strong>{state.compare.length} of 3 selected</strong>
        <small>{names.join(' · ')}</small>
      </div>
      {state.compare.length >= 2 ? (
        <Link className="btn primary" href="/compare">
          Compare now <ArrowRight size={16} />
        </Link>
      ) : (
        <span className="muted">Choose one more</span>
      )}
      <button
        className="icon-btn"
        aria-label="Clear comparison"
        onClick={() =>
          repository.transact((draft) => {
            draft.compare = [];
          })
        }
      >
        <X size={18} />
      </button>
    </div>
  );
}

export function Explore({
  initialQuery = '',
  initialCategory = '',
}: {
  initialQuery?: string;
  initialCategory?: string;
}) {
  const state = useDemo();
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [skill, setSkill] = useState('');
  const [radius, setRadius] = useState('any');
  const [prices, setPrices] = useState({ min: '', max: '' });
  const [rating, setRating] = useState('any');
  const [experience, setExperience] = useState('any');
  const [availability, setAvailability] = useState('any');
  const [verified, setVerified] = useState(false);
  const [sort, setSort] = useState('relevance');
  const [mode, setMode] = useState('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const activeCat = categories.find((item) => item.id === category);
  const categoryLabel = activeCat
    ? (state.settings.categoryNames[activeCat.id] ?? activeCat.name)
    : '';
  const all = visibleProfessionals(state);
  const professionalResults = all
    .filter((pro) => {
      const firstPrice = priceFrom(pro);
      return (
        (!category || pro.category === category) &&
        (!skill || pro.occupation === skill) &&
        searchable(pro, q) &&
        (radius === 'any' || distance(pro, state.area) <= Number(radius)) &&
        (!prices.min ||
          (firstPrice !== null && firstPrice >= Number(prices.min))) &&
        (!prices.max ||
          (firstPrice !== null && firstPrice <= Number(prices.max))) &&
        (rating === 'any' ||
          score(state.reviews, pro.id).rating >= Number(rating)) &&
        (experience === 'any' || pro.experience >= Number(experience)) &&
        (availability === 'any' ||
          available(
            pro,
            state.bookings,
            dateKey(availability === 'today' ? 0 : 1),
          )) &&
        (!verified || pro.verification === 'verified')
      );
    })
    .sort((a, b) => {
      if (sort === 'price')
        return (priceFrom(a) ?? Infinity) - (priceFrom(b) ?? Infinity);
      if (sort === 'distance')
        return distance(a, state.area) - distance(b, state.area);
      if (sort === 'rating')
        return (
          score(state.reviews, b.id).rating - score(state.reviews, a.id).rating
        );
      const exact = (p: Professional) =>
        p.name.toLowerCase() === q.toLowerCase().trim() ||
        p.occupation.toLowerCase() === q.toLowerCase().trim()
          ? 1
          : 0;
      return exact(b) - exact(a);
    });
  function clear() {
    setQ('');
    setCategory('');
    setSkill('');
    setRadius('any');
    setPrices({ min: '', max: '' });
    setRating('any');
    setExperience('any');
    setAvailability('any');
    setVerified(false);
    setSort('relevance');
  }
  function applyCategory(value: Category | '') {
    setCategory(value);
    setSkill('');
  }
  return (
    <main id="main" className="discover">
      <div className="discover-intro">
        <div className="wrap">
          <Breadcrumb
            items={
              initialCategory
                ? [
                    { label: 'Services', href: '/categories' },
                    { label: categoryLabel || 'Find professionals' },
                  ]
                : [{ label: 'Find professionals' }]
            }
          />
          <div className="page-head">
            <span className="eyebrow">
              <MapPin size={15} /> Local talent in Bengaluru
            </span>
            <h1>
              {initialCategory && categoryLabel
                ? categoryLabel
                : 'Find your local professional.'}
            </h1>
            <p>
              {initialCategory && activeCat
                ? activeCat.intro
                : 'Explore skills, compare profiles and book with confidence.'}
            </p>
          </div>
          <form
            className="discover-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              router.replace(
                `/explore?${new URLSearchParams({ q, ...(category ? { category } : {}) })}`,
                { scroll: false },
              );
            }}
          >
            <label>
              <Search size={20} />
              <input
                aria-label="Search by skill or name"
                placeholder="Search by service, skill or name"
                value={q}
                onChange={(event) => setQ(event.target.value)}
              />
            </label>
            <label className="location-control">
              <MapPin size={18} />
              <select
                aria-label="Discovery location"
                value={state.area}
                onChange={(event) => selectArea(event.target.value)}
              >
                {areas.map((area) => (
                  <option key={area.label}>{area.label}</option>
                ))}
              </select>
            </label>
            <button className="btn primary" type="submit">
              Search
            </button>
          </form>
          <div className="tab-row categories-tabs">
            <button
              className={!category ? 'current' : ''}
              onClick={() => applyCategory('')}
            >
              All categories
            </button>
            {categories
              .filter((item) =>
                state.settings.enabledCategories.includes(item.id),
              )
              .map((item) => (
                <button
                  key={item.id}
                  className={category === item.id ? 'current' : ''}
                  onClick={() => applyCategory(item.id)}
                >
                  {state.settings.categoryNames[item.id] ?? item.name}
                </button>
              ))}
          </div>
        </div>
      </div>
      <div className="wrap discovery-layout">
        <button
          className="btn secondary filters-toggle"
          onClick={() => setFiltersOpen(!filtersOpen)}
          aria-expanded={filtersOpen}
        >
          <SlidersHorizontal size={17} /> Filters
        </button>
        <aside
          className={`filters panel ${filtersOpen ? 'filter-open' : ''}`}
          aria-label="Discovery filters"
        >
          <div className="between">
            <h2>
              <SlidersHorizontal size={18} /> Filters
            </h2>
            <button className="link-button" onClick={clear}>
              Clear all
            </button>
          </div>
          <Field title="Specialisation">
            <select
              value={skill}
              onChange={(event) => setSkill(event.target.value)}
            >
              <option value="">All specialisations</option>
              {(activeCat
                ? [...activeCat.skills]
                : categories.flatMap((item) => item.skills)
              ).map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </Field>
          <Field title="Distance">
            <select
              value={radius}
              onChange={(event) => setRadius(event.target.value)}
            >
              <option value="any">Any distance</option>
              {[2, 5, 10, 15].map((value) => (
                <option key={value} value={value}>
                  Within {value} km
                </option>
              ))}
            </select>
          </Field>
          <div className="filter-section">
            <strong>Price range (₹)</strong>
            <div className="form-duo">
              <input
                aria-label="Minimum price"
                type="number"
                placeholder="Min"
                min="0"
                value={prices.min}
                onChange={(event) =>
                  setPrices({ ...prices, min: event.target.value })
                }
              />
              <input
                aria-label="Maximum price"
                type="number"
                placeholder="Max"
                min="0"
                value={prices.max}
                onChange={(event) =>
                  setPrices({ ...prices, max: event.target.value })
                }
              />
            </div>
          </div>
          <Field title="Minimum rating">
            <select
              value={rating}
              onChange={(event) => setRating(event.target.value)}
            >
              <option value="any">Any rating</option>
              <option value="4">4.0+ stars</option>
              <option value="4.5">4.5+ stars</option>
              <option value="5">5.0 stars</option>
            </select>
          </Field>
          <Field title="Availability">
            <select
              value={availability}
              onChange={(event) => setAvailability(event.target.value)}
            >
              <option value="any">Any date</option>
              <option value="today">Available today</option>
              <option value="tomorrow">Available tomorrow</option>
            </select>
          </Field>
          <Field title="Experience">
            <select
              value={experience}
              onChange={(event) => setExperience(event.target.value)}
            >
              <option value="any">Any experience</option>
              <option value="5">5+ years</option>
              <option value="10">10+ years</option>
              <option value="15">15+ years</option>
            </select>
          </Field>
          <label className="check">
            <input
              type="checkbox"
              checked={verified}
              onChange={(event) => setVerified(event.target.checked)}
            />{' '}
            Demo verified only
          </label>
        </aside>
        <section className="discover-results">
          <div className="between results-toolbar">
            <div>
              <strong aria-live="polite">
                {professionalResults.length}{' '}
                {professionalResults.length === 1
                  ? 'professional'
                  : 'professionals'}
              </strong>
              <small>Near {state.area} · Demo listings</small>
            </div>
            <div className="actions">
              <select
                aria-label="Sort professionals"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="relevance">Relevance</option>
                <option value="price">Lowest price</option>
                <option value="distance">Nearest first</option>
                <option value="rating">Highest rating</option>
              </select>
              <div className="segmented">
                {[
                  [LayoutGrid, 'grid'],
                  [List, 'list'],
                  [MapIcon, 'map'],
                ].map(([Icon, value]) => {
                  const ViewIcon = Icon as typeof LayoutGrid;
                  return (
                    <button
                      className={mode === value ? 'current' : ''}
                      aria-label={`${value} view`}
                      aria-pressed={mode === value}
                      key={String(value)}
                      onClick={() => setMode(String(value))}
                    >
                      <ViewIcon size={17} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          {!professionalResults.length ? (
            <Empty
              icon={Search}
              title="No professionals found"
              text="Try another service, expand your distance or clear the filters."
            />
          ) : mode === 'map' ? (
            <LocalMap pros={professionalResults} />
          ) : (
            <div
              className={`discovery-cards ${mode === 'list' ? 'as-list' : ''}`}
            >
              {professionalResults.map((pro) => (
                <ProCard key={pro.id} pro={pro} list={mode === 'list'} />
              ))}
            </div>
          )}
        </section>
      </div>
      <CompareTray />
    </main>
  );
}

function LocalMap({ pros }: { pros: Professional[] }) {
  const state = useDemo();
  const [selection, select] = useState('');
  const origin = areas.find((area) => area.label === state.area) ?? areas[0];
  const shown = pros.find((pro) => pro.id === selection) ?? pros[0];
  const points = pros.slice(0, 20);
  const latMin =
    Math.min(origin.lat - 0.025, ...points.map((point) => point.lat)) - 0.012;
  const latMax =
    Math.max(origin.lat + 0.025, ...points.map((point) => point.lat)) + 0.012;
  const lngMin =
    Math.min(origin.lng - 0.035, ...points.map((point) => point.lng)) - 0.014;
  const lngMax =
    Math.max(origin.lng + 0.035, ...points.map((point) => point.lng)) + 0.014;
  function position(lat: number, lng: number) {
    return {
      left: `${(100 * (lng - lngMin)) / (lngMax - lngMin)}%`,
      top: `${(100 * (latMax - lat)) / (latMax - latMin)}%`,
    };
  }
  return (
    <>
      <div className="local-map">
        <Tag tone="positive">Illustrative map · {state.area}</Tag>
        <span
          className="map-origin"
          style={position(origin.lat, origin.lng)}
          title={state.area}
        >
          <MapPin size={23} />
        </span>
        {points.map((pro) => (
          <button
            key={pro.id}
            className={`map-pin ${shown.id === pro.id ? 'selected' : ''}`}
            style={position(pro.lat, pro.lng)}
            onClick={() => select(pro.id)}
            aria-label={pro.name}
          >
            {money(priceFrom(pro) ?? 0)}
          </button>
        ))}
      </div>
      <div className="top-gap">
        <ProCard pro={shown} list />
      </div>
    </>
  );
}

export function ComparePage() {
  const state = useDemo();
  const all = visibleProfessionals(state);
  const pros = state.compare.flatMap((id) =>
    all.filter((pro) => pro.id === id),
  );
  const rows = [
    [
      'Starting price',
      (pro: Professional) =>
        priceFrom(pro) === null ? 'Unavailable' : money(priceFrom(pro)!),
    ],
    ['Distance', (pro: Professional) => km(pro, state.area)],
    ['Experience', (pro: Professional) => `${pro.experience} years`],
    ['Rating', (pro: Professional) => <Rating id={pro.id} />],
    [
      'Availability',
      (pro: Professional) =>
        available(pro, state.bookings)
          ? 'Today'
          : available(pro, state.bookings, dateKey(1))
            ? 'Tomorrow'
            : 'See calendar',
    ],
    [
      'Identity verification',
      (pro: Professional) =>
        pro.verification === 'verified'
          ? 'Demo verified'
          : 'Pending demo review',
    ],
    ['Skills', (pro: Professional) => pro.skills.join(', ')],
    [
      'Services & prices',
      (pro: Professional) => (
        <ul className="compact-list">
          {pro.services
            .filter((service) => service.enabled)
            .map((service) => (
              <li key={service.id}>
                {service.name} · {money(service.price)}
              </li>
            ))}
        </ul>
      ),
    ],
  ] as const;
  return (
    <main id="main" className="wrap inner-page page-section">
      <Breadcrumb
        items={[
          { label: 'Find professionals', href: '/explore' },
          { label: 'Compare' },
        ]}
      />
      <div className="page-head">
        <span className="eyebrow">
          <GitCompareArrows size={15} /> Compare local talent
        </span>
        <h1>Make a confident choice.</h1>
        <p>Compare up to three demo professionals near {state.area}.</p>
      </div>
      {pros.length < 2 && (
        <div className="info-box">
          <CalendarClock size={22} />
          <div>
            <strong>Choose at least two professionals</strong>
            <p>
              Use the compare checkbox on a listing, or add a professional
              below.
            </p>
          </div>
        </div>
      )}
      {pros.length > 0 && (
        <div className="table-scroll compare-table top-gap">
          <table>
            <thead>
              <tr>
                <th scope="col">At a glance</th>
                {pros.map((pro) => (
                  <th key={pro.id} scope="col">
                    <div className="between">
                      <Photo
                        src={pro.image}
                        alt=""
                        className="avatar"
                        sizes="48px"
                      />
                      <button
                        className="icon-btn"
                        aria-label={`Remove ${pro.name}`}
                        onClick={() => perform(() => toggleCompare(pro.id))}
                      >
                        <X size={17} />
                      </button>
                    </div>
                    <Link href={`/professionals/${pro.id}`}>{pro.name}</Link>
                    <small>{pro.occupation}</small>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, render]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {pros.map((pro) => (
                    <td key={pro.id}>{render(pro)}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row">Next steps</th>
                {pros.map((pro) => (
                  <td key={pro.id}>
                    <div className="actions">
                      <Link
                        className="btn secondary"
                        href={`/professionals/${pro.id}`}
                      >
                        View profile <ChevronRight size={15} />
                      </Link>
                      {priceFrom(pro) !== null && (
                        <Link
                          className="btn primary"
                          href={`/booking/${pro.id}`}
                        >
                          Book service
                        </Link>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      <div className="actions top-gap">
        <Link className="btn secondary" href="/explore">
          Back to discovery
        </Link>
        {pros.length < 3 && (
          <select
            aria-label="Add professional to compare"
            value=""
            onChange={(event) => {
              if (event.target.value)
                perform(() => toggleCompare(event.target.value));
            }}
          >
            <option value="">Add a professional</option>
            {all
              .filter((pro) => !state.compare.includes(pro.id))
              .map((pro) => (
                <option key={pro.id} value={pro.id}>
                  {pro.name} · {pro.occupation}
                </option>
              ))}
          </select>
        )}
      </div>
    </main>
  );
}
