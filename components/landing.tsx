'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  CircleCheck,
  Dumbbell,
  MapPin,
  Search,
  Scissors,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Wallet,
  Wrench,
} from 'lucide-react';
import { selectArea } from '@/lib/actions';
import { areas, categories, suggestions } from '@/lib/catalog';
import { score, visibleProfessionals } from '@/lib/logic';
import { useDemo } from '@/lib/repository';
import { CompareTray, ProCard } from './marketplace';
import { Breadcrumb, Photo, Tag } from './ui';

export const categoryIcons = {
  'home-repair': Wrench,
  'beauty-grooming': Scissors,
  fitness: Dumbbell,
};

export function CategoryTiles() {
  const state = useDemo();
  return (
    <div className="category-grid">
      {categories
        .filter((category) =>
          state.settings.enabledCategories.includes(category.id),
        )
        .map((category) => {
          const Icon = categoryIcons[category.id];
          return (
            <Link
              href={`/categories/${category.id}`}
              className={`category-card ${category.color}`}
              key={category.id}
            >
              <Photo
                src={`/images/${category.id}.webp`}
                alt=""
                sizes="(max-width: 700px) 100vw, 400px"
              />
              <div className="category-caption">
                <span className="category-icon">
                  <Icon size={20} />
                </span>
                <div>
                  <h3>
                    {state.settings.categoryNames[category.id] ?? category.name}
                  </h3>
                  <p>{category.examples}</p>
                </div>
                <span className="circle-arrow">
                  <ArrowUpRight size={18} />
                </span>
              </div>
            </Link>
          );
        })}
    </div>
  );
}

function SearchHero() {
  const state = useDemo();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const matches = suggestions
    .filter((value) =>
      value
        .toLowerCase()
        .includes(query.toLowerCase().replace(/\s+near me$/i, '')),
    )
    .slice(0, 5);
  function search(value = query) {
    setOpen(false);
    router.push('/explore?' + new URLSearchParams({ q: value.trim() }));
  }
  return (
    <>
      <form
        className="hero-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          search();
        }}
      >
        <div className="hero-query">
          <Search size={20} />
          <input
            placeholder="What service do you need?"
            aria-label="Search services"
            aria-controls={
              open && matches.length ? 'hero-suggestions' : undefined
            }
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setOpen(false);
            }}
          />
          {open && matches.length > 0 && (
            <div
              id="hero-suggestions"
              className="suggestions"
              onBlur={(event) => {
                if (
                  !event.currentTarget.parentElement?.contains(
                    event.relatedTarget,
                  )
                )
                  setOpen(false);
              }}
            >
              {matches.map((value) => (
                <button key={value} type="button" onClick={() => search(value)}>
                  <Search size={14} />
                  {value}
                </button>
              ))}
            </div>
          )}
        </div>
        <label className="hero-location">
          <MapPin size={19} />
          <select
            aria-label="Search location"
            value={state.area}
            onChange={(event) => selectArea(event.target.value)}
          >
            {areas.map((area) => (
              <option key={area.label}>{area.label}</option>
            ))}
          </select>
        </label>
        <button className="btn primary" type="submit">
          Search <ArrowRight size={17} />
        </button>
      </form>
      <div className="popular">
        <span>Popular</span>
        {['Electrician', 'AC repair', 'Hairstylist', 'Personal trainer'].map(
          (value) => (
            <Link href={`/explore?q=${encodeURIComponent(value)}`} key={value}>
              {value}
            </Link>
          ),
        )}
      </div>
    </>
  );
}

const steps = [
  {
    title: 'Find your people',
    icon: Search,
    copy: 'Search by skill or service and see independent professionals near your Bengaluru neighbourhood.',
  },
  {
    title: 'Compare with confidence',
    icon: SlidersHorizontal,
    copy: 'Look at prices, portfolios, availability and reviews from completed demo bookings.',
  },
  {
    title: 'Book on your terms',
    icon: CalendarCheck,
    copy: 'Choose a service and time, message your professional and follow the appointment in one place.',
  },
];
const faq = [
  [
    'Which areas does NEARMAXX cover?',
    'This prototype is set in Bengaluru, with illustrative discovery across Indiranagar, Koramangala, Whitefield and nearby neighbourhoods.',
  ],
  [
    'What do the verification badges mean?',
    'The demo tracks phone, identity and qualification checks separately. Each badge reflects the matching fictional verification record.',
  ],
  [
    'Will I be charged for a booking?',
    'All payments and transactions are simulated. The booking shows the service total and the illustrative commission before you confirm.',
  ],
  [
    'How can I list my services?',
    'Open Become a Professional, add sample services and a schedule, then preview and publish your demo profile.',
  ],
];
function HowSteps() {
  return (
    <div className="step-grid">
      {steps.map(({ title, icon: Icon, copy }) => (
        <article key={title}>
          <span className="icon-tile">
            <Icon size={23} />
          </span>
          <h3>{title}</h3>
          <p>{copy}</p>
        </article>
      ))}
    </div>
  );
}
function TrustBand() {
  return (
    <section className="trust-ribbon" aria-label="Marketplace benefits">
      <div className="wrap ribbon-grid">
        <div>
          <span>
            <ShieldCheck size={23} />
          </span>
          <div>
            <strong>Verification you can see</strong>
            <small>Know which checks a profile passed</small>
          </div>
        </div>
        <div>
          <span>
            <MapPin size={23} />
          </span>
          <div>
            <strong>Nearby by design</strong>
            <small>Discover talent in your neighbourhood</small>
          </div>
        </div>
        <div>
          <span>
            <Wallet size={23} />
          </span>
          <div>
            <strong>Clear upfront pricing</strong>
            <small>Compare services before you book</small>
          </div>
        </div>
      </div>
    </section>
  );
}
function ProCallout() {
  return (
    <div className="pro-callout">
      <div>
        <span className="eyebrow">
          <Sparkles size={15} /> For independent professionals
        </span>
        <h2>
          Local skill deserves
          <br />
          to be seen.
        </h2>
        <p>
          Showcase your work, reach nearby customers and run bookings from your
          own business workspace.
        </p>
        <Link href="/professional/onboarding" className="btn cream">
          Become a professional <ArrowRight size={17} />
        </Link>
      </div>
      <Photo
        src="/images/beauty-grooming.webp"
        alt="A hairstylist at work"
        sizes="(max-width: 700px) 100vw, 540px"
      />
    </div>
  );
}
export function Landing() {
  const state = useDemo();
  const visible = visibleProfessionals(state);
  const featured = ['pro-1', 'pro-13', 'pro-26'].flatMap((id) =>
    visible.filter((pro) => pro.id === id),
  );
  const heroPro = state.professionals.find((pro) => pro.id === 'pro-1')!;
  const rating = score(state.reviews, heroPro.id);
  return (
    <main id="main">
      <section className="hero wrap">
        <div className="hero-content">
          <div className="city-pill">
            <span className="live-dot" /> Your local marketplace in Bengaluru
          </div>
          <h1>
            Good help.
            <br />
            <em>Close to home.</em>
          </h1>
          <p className="hero-copy">
            Find trusted professionals around you. Compare their work, see
            prices upfront and book someone who fits.
          </p>
          <SearchHero />
        </div>
        <div className="hero-visual">
          <Photo
            src="/images/hero-electrician.webp"
            alt="Fictional Bengaluru electrician in his workshop"
            className="hero-photo"
            priority
            sizes="(max-width: 850px) 100vw, 600px"
          />
          <span className="hero-place">
            <MapPin size={14} /> Indiranagar, Bengaluru
          </span>
          {visible.some((pro) => pro.id === heroPro.id) && (
            <Link className="hero-person" href={`/professionals/${heroPro.id}`}>
              <span className="hero-person-icon">
                {heroPro.verification === 'verified' ? (
                  <BadgeCheck size={25} />
                ) : (
                  <Wrench size={23} />
                )}
              </span>
              <div>
                <strong>{heroPro.name}</strong>
                <span>{heroPro.occupation} · Sample profile</span>
              </div>
              <span className="hero-rating">
                <Star size={15} fill="currentColor" />
                {rating.count > 0 ? rating.rating.toFixed(1) : 'New'}
              </span>
              <ArrowUpRight size={17} className="hero-person-arrow" />
            </Link>
          )}
          <div className="hero-inset">
            <ArrowDownRight size={17} />
            <span>
              Skills on
              <br />
              your doorstep.
            </span>
          </div>
        </div>
      </section>
      <TrustBand />
      <section className="wrap page-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">
              <span className="line-mark" /> Explore services
            </span>
            <h2>What can we help with?</h2>
          </div>
          <Link className="text-link" href="/categories">
            View all services <ArrowRight size={17} />
          </Link>
        </div>
        <CategoryTiles />
      </section>
      <section className="featured-band">
        <div className="wrap page-section">
          <div className="section-head">
            <div>
              <span className="eyebrow">
                <span className="line-mark" /> Discover local talent
              </span>
              <h2>Meet the professionals.</h2>
              <p>
                Explore fictional profiles from our Bengaluru demo marketplace.
              </p>
            </div>
            <Link className="text-link" href="/explore">
              Find professionals <ArrowRight size={17} />
            </Link>
          </div>
          <div className="pro-grid">
            {featured.map((pro) => (
              <ProCard key={pro.id} pro={pro} />
            ))}
          </div>
        </div>
      </section>
      <section className="wrap page-section" id="how-it-works">
        <div className="section-head">
          <div>
            <span className="eyebrow">
              <span className="line-mark" /> From search to service
            </span>
            <h2>How NEARMAXX works.</h2>
          </div>
          <Link href="/how-it-works" className="text-link">
            Learn how it works <ArrowRight size={17} />
          </Link>
        </div>
        <HowSteps />
      </section>
      <section className="wrap">
        <ProCallout />
      </section>
      <section className="wrap page-section faq-section">
        <div>
          <span className="eyebrow">
            <span className="line-mark" /> Help centre
          </span>
          <h2>A few good questions.</h2>
        </div>
        <div className="faq-list">
          {faq.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <CompareTray />
    </main>
  );
}

export function CategoriesPage() {
  return (
    <main id="main" className="wrap page-section inner-page">
      <Breadcrumb items={[{ label: 'Services' }]} />
      <div className="page-head">
        <span className="eyebrow">Bengaluru marketplace</span>
        <h1>Explore services.</h1>
        <p>
          Find skilled local professionals for your home, your routine and your
          goals.
        </p>
      </div>
      <CategoryTiles />
    </main>
  );
}
export function AboutPage({ become = false }: { become?: boolean }) {
  return (
    <main id="main" className="wrap page-section inner-page">
      <Breadcrumb
        items={[{ label: become ? 'Become a Professional' : 'How It Works' }]}
      />
      {become ? (
        <>
          <ProCallout />
          <section className="step-grid top-gap">
            {[
              [
                Sparkles,
                'Build a public profile',
                'Show your skills, certifications and work.',
              ],
              [
                CalendarCheck,
                'Manage your calendar',
                'Set prices, working hours and available appointments.',
              ],
              [
                Wallet,
                'Understand what you earn',
                'Track completed jobs, commission and net earnings.',
              ],
            ].map(([Icon, title, copy]) => {
              const TileIcon = Icon as typeof Sparkles;
              return (
                <article key={String(title)}>
                  <span className="icon-tile">
                    <TileIcon size={22} />
                  </span>
                  <h3>{String(title)}</h3>
                  <p>{String(copy)}</p>
                </article>
              );
            })}
          </section>
        </>
      ) : (
        <>
          <div className="page-head">
            <Tag tone="green">
              <CircleCheck size={14} /> A connected local marketplace
            </Tag>
            <h1>From search to service.</h1>
            <p>
              Discover local talent, compare the details and keep every
              appointment organised.
            </p>
          </div>
          <HowSteps />
          <div className="info-box top-gap">
            <ShieldCheck size={25} />
            <div>
              <strong>Trust in the details</strong>
              <p>
                Every review is tied to a completed demo booking. Phone,
                identity and qualification checks are shown separately on each
                profile.
              </p>
            </div>
          </div>
          <Link className="btn primary top-gap" href="/explore">
            Explore professionals <ArrowRight size={17} />
          </Link>
        </>
      )}
    </main>
  );
}
