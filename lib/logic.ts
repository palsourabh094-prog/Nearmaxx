import { areas } from './catalog';
import type { Booking, DemoState, Professional, Review, Status } from './types';

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});
export const money = (value: number) => inr.format(value).replace(/\.00$/, '');
export const dateKey = (offset = 0, now = new Date()) =>
  new Date(now.getTime() + offset * 86400000).toLocaleDateString('en-CA', {
    timeZone: 'Asia/Kolkata',
  });
export const prettyDate = (value: string) =>
  new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    weekday: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(value.length === 10 ? value + 'T12:00:00+05:30' : value));
export const clockLabel = (value: string) => {
  const [hours, minutes] = value.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
};
export const timestamp = (value: string) =>
  new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(value));
export const mins = (value: string) => {
  const [h, m] = value.split(':').map(Number);
  return h * 60 + m;
};
const slotTime = (total: number) =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
export const active = (status: Status) =>
  status !== 'Completed' && status !== 'Cancelled';
export function slots(
  pro: Professional,
  date: string,
  duration: number,
  bookings: Booking[],
  except?: string,
  now = new Date(),
) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    date < dateKey(0, now) ||
    date > dateKey(60, now) ||
    pro.schedule.blocked.includes(date)
  )
    return [];
  const weekday = new Date(date + 'T12:00:00+05:30').getUTCDay();
  if (!pro.schedule.days.includes(weekday)) return [];
  const today = date === dateKey(0, now);
  const current = mins(
    now.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Kolkata',
    }),
  );
  const occupied = bookings.filter(
    (booking) =>
      booking.id !== except &&
      booking.professionalId === pro.id &&
      booking.date === date &&
      active(booking.status),
  );
  const result: string[] = [];
  for (
    let time = mins(pro.schedule.start);
    time + duration <= mins(pro.schedule.end);
    time += 60
  ) {
    if (today && time < current) continue;
    if (
      !occupied.some(
        (booking) =>
          time < mins(booking.time) + booking.duration &&
          mins(booking.time) < time + duration,
      )
    )
      result.push(slotTime(time));
  }
  return result;
}
export const available = (
  pro: Professional,
  bookings: Booking[],
  day = dateKey(),
) => {
  const duration = Math.min(
    ...pro.services
      .filter((service) => service.enabled)
      .map((service) => service.duration),
  );
  return slots(pro, day, duration, bookings).length > 0;
};
export function distance(pro: Professional, area: string) {
  const origin = areas.find((option) => option.label === area) ?? areas[0];
  const rad = Math.PI / 180;
  const dLat = (pro.lat - origin.lat) * rad;
  const dLng = (pro.lng - origin.lng) * rad;
  const square =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(origin.lat * rad) *
      Math.cos(pro.lat * rad) *
      Math.sin(dLng / 2) ** 2;
  return Math.max(0.1, 6371 * 2 * Math.asin(Math.sqrt(square)));
}
export const priceFrom = (pro: Professional) => {
  const prices = pro.services
    .filter((service) => service.enabled)
    .map((service) => service.price);
  return prices.length ? Math.min(...prices) : null;
};
export function score(reviews: Review[], id: string) {
  const visible = reviews.filter(
    (review) => review.professionalId === id && !review.hidden,
  );
  return {
    count: visible.length,
    rating: visible.length
      ? visible.reduce((sum, review) => sum + review.rating, 0) / visible.length
      : 0,
  };
}
export function totals(booking: Pick<Booking, 'price' | 'commission'>) {
  const fee = Math.round(booking.price * booking.commission) / 100;
  return {
    gross: booking.price,
    fee,
    net: Math.round((booking.price - fee) * 100) / 100,
  };
}
export function metrics(bookings: Booking[]) {
  const completed = bookings.filter(
    (booking) => booking.status === 'Completed',
  );
  const cancelled = bookings.filter(
    (booking) => booking.status === 'Cancelled',
  ).length;
  const customers = new Map<string, number>();
  const revenue = completed.reduce(
    (sum, booking) => {
      customers.set(
        booking.customerId,
        (customers.get(booking.customerId) ?? 0) + 1,
      );
      const row = totals(booking);
      return {
        gross: sum.gross + row.gross,
        fee: sum.fee + row.fee,
        net: sum.net + row.net,
      };
    },
    { gross: 0, fee: 0, net: 0 },
  );
  const repeat = [...customers.values()].filter((count) => count > 1).length;
  return {
    ...revenue,
    completed: completed.length,
    cancelled,
    repeat,
    customers: customers.size,
    pending: bookings.filter((booking) => booking.status === 'Pending').length,
    upcoming: bookings.filter((booking) =>
      ['Accepted', 'Scheduled', 'In Progress'].includes(booking.status),
    ).length,
    cancelRate: bookings.length
      ? Math.round((100 * cancelled) / bookings.length)
      : 0,
    completeRate: bookings.length
      ? Math.round((100 * completed.length) / bookings.length)
      : 0,
    repeatRate: customers.size
      ? Math.round((100 * repeat) / customers.size)
      : 0,
  };
}
export const searchable = (pro: Professional, query: string) => {
  const clean = query
    .toLowerCase()
    .replace(/\bnear me\b/g, '')
    .trim();
  const corpus = [
    pro.name,
    pro.occupation,
    pro.category.replaceAll('-', ' '),
    ...pro.skills,
    ...pro.services.filter((s) => s.enabled).map((s) => s.name),
  ]
    .join(' ')
    .toLowerCase();
  return clean.split(/\s+/).every((term) => corpus.includes(term));
};
export function visibleProfessionals(state: DemoState) {
  return state.professionals.filter(
    (pro) =>
      pro.published &&
      pro.verification !== 'flagged' &&
      state.settings.enabledCategories.includes(pro.category),
  );
}
export const nextStatuses: Partial<Record<Status, Status[]>> = {
  Pending: ['Accepted', 'Cancelled'],
  Accepted: ['Scheduled', 'In Progress', 'Cancelled'],
  Scheduled: ['In Progress', 'Cancelled'],
  'In Progress': ['Completed'],
};
