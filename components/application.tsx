'use client';

import { Toaster } from 'sonner';
import { AboutPage, CategoriesPage, Landing } from './landing';
import { ComparePage, Explore } from './marketplace';
import { ProfessionalProfile } from './profile';
import { BookingConfirmation, BookingFlow } from './booking';
import { SiteFooter, SiteHeader, Workspace } from './shell';
import { BookingDetail, BookingsWorkspace } from './workspace-common';
import {
  CustomerOverview,
  CustomerSettings,
  DemoAccount,
  SavedPage,
} from './customer';
import { Messages, Notifications } from './messages';
import {
  AvailabilityManagement,
  GrowthPage,
  Onboarding,
  ProfessionalOverview,
  ProfessionalSettings,
  ServicesManagement,
} from './professional';
import {
  AdminCustomers,
  AdminOverview,
  AdminSettings,
  Providers,
  TrustManagement,
} from './admin';
import type { Role } from '@/lib/types';

function WorkspaceContent({
  role,
  section,
  id,
  query,
}: {
  role: Role;
  section: string;
  id?: string;
  query: Record<string, string>;
}) {
  if (section === 'bookings')
    return id ? (
      <BookingDetail id={id} key={id} role={role} />
    ) : (
      <BookingsWorkspace role={role} />
    );
  if (role !== 'admin' && section === 'messages')
    return (
      <Messages
        key={role + (query.pro || query.customer || '')}
        role={role}
        counterpart={role === 'customer' ? query.pro : query.customer}
      />
    );
  if (role !== 'admin' && section === 'notifications')
    return <Notifications role={role} />;
  if (role === 'customer') {
    if (section === 'saved') return <SavedPage />;
    if (section === 'profile') return <CustomerSettings />;
    return <CustomerOverview />;
  }
  if (role === 'professional') {
    if (section === 'services') return <ServicesManagement />;
    if (section === 'availability') return <AvailabilityManagement />;
    if (section === 'profile') return <ProfessionalSettings />;
    if (section === 'growth') return <GrowthPage />;
    return (
      <ProfessionalOverview
        view={
          section === 'earnings' || section === 'analytics'
            ? section
            : 'dashboard'
        }
      />
    );
  }
  if (section === 'providers' || section === 'verification')
    return (
      <Providers key={section} verification={section === 'verification'} />
    );
  if (section === 'customers') return <AdminCustomers />;
  if (section === 'disputes') return <TrustManagement />;
  if (section === 'settings') return <AdminSettings />;
  return <AdminOverview analytics={section === 'analytics'} />;
}

function PublicContent({
  page,
  section,
  query,
}: {
  page?: string;
  section?: string;
  query: Record<string, string>;
}) {
  if (page === 'categories' && !section) return <CategoriesPage />;
  if (page === 'categories' || page === 'explore')
    return (
      <Explore
        key={section ?? 'explore'}
        initialQuery={query.q}
        initialCategory={section ?? query.category}
      />
    );
  if (page === 'compare') return <ComparePage />;
  if (page === 'how-it-works' || page === 'become-a-professional')
    return <AboutPage become={page === 'become-a-professional'} />;
  if (page === 'professionals' && section)
    return <ProfessionalProfile key={section} id={section} />;
  if (page === 'booking' && section)
    return section === 'confirmation' ? (
      <BookingConfirmation id={query.id} />
    ) : (
      <BookingFlow
        key={section + (query.service ?? '')}
        id={section}
        preferred={query.service}
      />
    );
  if (page === 'login' || page === 'register')
    return <DemoAccount key={page} register={page === 'register'} />;
  if (page === 'professional' && section === 'onboarding')
    return <Onboarding />;
  return <Landing />;
}
export function Application({
  path,
  query,
}: {
  path: string[];
  query: Record<string, string>;
}) {
  const [page, section, id] = path;
  const workspace =
    (page === 'customer' || page === 'professional' || page === 'admin') &&
    section !== 'onboarding';
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {workspace ? (
        <Workspace role={page}>
          <WorkspaceContent
            key={page + (section ?? '')}
            role={page}
            section={section ?? 'dashboard'}
            id={id}
            query={query}
          />
        </Workspace>
      ) : (
        <>
          <SiteHeader />
          <PublicContent page={page} section={section} query={query} />
          <SiteFooter />
        </>
      )}
      <Toaster richColors closeButton position="top-right" />
    </>
  );
}
