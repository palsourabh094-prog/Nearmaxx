'use client';

import { toast } from 'sonner';
import { z } from 'zod';
import { areas } from './catalog';
import { active, nextStatuses, slots, visibleProfessionals } from './logic';
import { repository } from './repository';
import type {
  BookingRequest,
  Conversation,
  DemoState,
  Message,
  Notice,
  Role,
  Status,
} from './types';

export function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}
const now = () => new Date().toISOString();
const bookingSchema = z.object({
  professionalId: z.string().min(1),
  serviceId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  address: z
    .string()
    .trim()
    .min(8, 'Enter a complete service address.')
    .max(250),
  notes: z.string().trim().max(600),
  immediate: z.boolean(),
  payment: z.enum(['Demo UPI', 'Pay after service']),
});

export function perform<T>(
  operation: () => T,
  success?: string,
): T | undefined {
  try {
    const result = operation();
    if (success) toast.success(success);
    return result;
  } catch (error) {
    toast.error(
      error instanceof Error
        ? error.message
        : 'That action could not be completed. Try again.',
    );
  }
}
export function switchRole(role: Role, professionalId?: string) {
  repository.transact((state) => {
    state.role = role;
    if (role === 'professional') {
      const last = state.bookings.find((row) => row.id === state.latestBooking);
      state.professionalId =
        professionalId ??
        (last?.customerId === state.customerId
          ? last.professionalId
          : state.professionalId);
    }
  });
}
export function selectArea(area: string) {
  repository.transact((state) => {
    if (!areas.some((option) => option.label === area)) return;
    state.area = area;
    state.customers.find((customer) => customer.id === state.customerId)!.area =
      area;
  });
}
export function toggleSaved(id: string) {
  return repository.transact((state) => {
    const customer = state.customers.find(
      (row) => row.id === state.customerId,
    )!;
    const saved = !customer.saved.includes(id);
    customer.saved = saved
      ? [...customer.saved, id]
      : customer.saved.filter((value) => value !== id);
    return saved;
  });
}
export function toggleCompare(id: string) {
  return repository.transact((state) => {
    if (state.compare.includes(id))
      state.compare = state.compare.filter((value) => value !== id);
    else {
      if (state.compare.length >= 3)
        throw Error('Compare up to three professionals at a time.');
      state.compare.push(id);
    }
  });
}
export function recordView(id: string) {
  repository.transact((state) => {
    if (state.role !== 'customer') return;
    const customer = state.customers.find(
      (row) => row.id === state.customerId,
    )!;
    if (customer.viewed[0] === id) return;
    state.views[id] = (state.views[id] ?? 0) + 1;
    customer.viewed = [
      id,
      ...customer.viewed.filter((value) => value !== id),
    ].slice(0, 12);
  });
}
function notice(
  state: DemoState,
  recipient: string,
  title: string,
  detail: string,
  href: string,
) {
  const row: Notice = {
    id: newId(),
    recipient,
    title,
    detail,
    href,
    read: false,
    at: now(),
  };
  state.notices.unshift(row);
}
export function markNotice(recipient: string, id?: string) {
  repository.transact((state) =>
    state.notices.forEach((row) => {
      if (row.recipient === recipient && (!id || id === row.id))
        row.read = true;
    }),
  );
}
function conversation(
  state: DemoState,
  customerId: string,
  professionalId: string,
) {
  const id = `${customerId}:${professionalId}`;
  const existing = state.conversations.find((row) => row.id === id);
  if (existing) return existing;
  const row: Conversation = {
    id,
    customerId,
    professionalId,
    messages: [],
    unreadCustomer: false,
    unreadProfessional: false,
  };
  state.conversations.unshift(row);
  return row;
}
function addMessage(
  state: DemoState,
  customerId: string,
  professionalId: string,
  sender: Message['sender'],
  text: string,
  recipient?: Role,
) {
  const row = conversation(state, customerId, professionalId);
  row.messages.push({ id: newId(), sender, text, at: now() });
  if (sender === 'customer' || recipient === 'professional')
    row.unreadProfessional = true;
  if (sender === 'professional' || recipient === 'customer')
    row.unreadCustomer = true;
}
export function sendMessage(
  customerId: string,
  professionalId: string,
  sender: 'customer' | 'professional',
  content: string,
) {
  const text = content.trim();
  if (!text || text.length > 800)
    throw Error('Enter a message between 1 and 800 characters.');
  repository.transact((state) => {
    const customer = state.customers.find((row) => row.id === customerId);
    const pro = state.professionals.find((row) => row.id === professionalId);
    if (
      !customer ||
      !pro ||
      (sender === 'customer'
        ? customerId !== state.customerId
        : professionalId !== state.professionalId)
    )
      throw Error('This demo conversation is unavailable.');
    addMessage(state, customerId, professionalId, sender, text);
    if (sender === 'customer')
      notice(
        state,
        professionalId,
        `New message from ${customer.name}`,
        text,
        `/professional/messages?customer=${customerId}`,
      );
    else
      notice(
        state,
        customerId,
        `New message from ${pro.name}`,
        text,
        `/customer/messages?pro=${professionalId}`,
      );
  });
}
export function markConversation(
  id: string,
  role: 'customer' | 'professional',
) {
  repository.transact((state) => {
    const row = state.conversations.find((value) => value.id === id);
    if (row && role === 'customer') row.unreadCustomer = false;
    if (row && role === 'professional') row.unreadProfessional = false;
  });
}
export function book(input: BookingRequest) {
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) throw Error(parsed.error.issues[0].message);
  return repository.transact((state) => {
    if (!state.settings.requestsOpen)
      throw Error('The marketplace is currently pausing new requests.');
    const request = parsed.data;
    const pro = visibleProfessionals(state).find(
      (row) => row.id === request.professionalId,
    );
    const service = pro?.services.find(
      (row) => row.id === request.serviceId && row.enabled,
    );
    if (!pro || !service) throw Error('This service is no longer available.');
    if (request.immediate && !pro.schedule.immediate)
      throw Error('This professional only takes scheduled requests.');
    if (
      !slots(pro, request.date, service.duration, state.bookings).includes(
        request.time,
      )
    )
      throw Error(
        'This time is no longer available. Choose another appointment.',
      );
    const id = 'NM-' + newId().slice(0, 8).toUpperCase();
    const createdAt = now();
    const customer = state.customers.find(
      (row) => row.id === state.customerId,
    )!;
    state.bookings.unshift({
      ...request,
      id,
      customerId: state.customerId,
      serviceName: service.name,
      price: service.price,
      duration: service.duration,
      category: pro.category,
      commission: state.settings.commission,
      createdAt,
      status: 'Pending',
      history: [{ status: 'Pending', at: createdAt }],
    });
    state.latestBooking = id;
    state.professionalId = pro.id;
    notice(
      state,
      pro.id,
      'Booking request received',
      `${customer.name} requested ${service.name}.`,
      `/professional/bookings/${id}`,
    );
    addMessage(
      state,
      customer.id,
      pro.id,
      'system',
      `Booking ${id} requested for ${service.name}.`,
      'professional',
    );
    return id;
  });
}

export function changeBooking(
  id: string,
  status: Status,
  actor: 'customer' | 'professional',
) {
  repository.transact((state) => {
    const booking = state.bookings.find((row) => row.id === id);
    if (!booking) throw Error('Booking unavailable.');
    const permitted =
      actor === 'customer'
        ? booking.customerId === state.customerId &&
          status === 'Cancelled' &&
          active(booking.status) &&
          booking.status !== 'In Progress'
        : booking.professionalId === state.professionalId &&
          nextStatuses[booking.status]?.includes(status);
    if (!permitted) throw Error('This booking cannot move to that status.');
    booking.status = status;
    booking.history.push({ status, at: now() });
    if (status === 'Completed') booking.completedAt = now();
    const recipient =
      actor === 'customer' ? booking.professionalId : booking.customerId;
    const title =
      status === 'Completed'
        ? 'Service completed'
        : `Booking ${status.toLowerCase()}`;
    addMessage(
      state,
      booking.customerId,
      booking.professionalId,
      'system',
      `${title} · ${id}`,
      actor === 'customer' ? 'professional' : 'customer',
    );
    notice(
      state,
      recipient,
      title,
      booking.serviceName,
      `/${actor === 'customer' ? 'professional' : 'customer'}/bookings/${id}`,
    );
  });
}

export function reschedule(
  id: string,
  date: string,
  time: string,
  actor: 'customer' | 'professional' = 'customer',
) {
  repository.transact((state) => {
    const booking = state.bookings.find((row) => row.id === id);
    const ownsBooking =
      booking &&
      (actor === 'customer'
        ? booking.customerId === state.customerId
        : booking.professionalId === state.professionalId);
    if (
      !booking ||
      !ownsBooking ||
      !active(booking.status) ||
      booking.status === 'In Progress'
    )
      throw Error('This booking cannot be rescheduled.');
    const pro = state.professionals.find(
      (row) => row.id === booking.professionalId,
    )!;
    if (!slots(pro, date, booking.duration, state.bookings, id).includes(time))
      throw Error('Choose an available appointment.');
    booking.date = date;
    booking.time = time;
    booking.immediate = false;
    booking.status = booking.status === 'Pending' ? 'Pending' : 'Scheduled';
    booking.history.push({
      status: booking.status,
      at: now(),
      note: 'Appointment rescheduled',
    });
    const target = actor === 'customer' ? 'professional' : 'customer';
    addMessage(
      state,
      booking.customerId,
      pro.id,
      'system',
      `Booking ${id} rescheduled to ${date} at ${time}.`,
      target,
    );
    notice(
      state,
      target === 'professional' ? pro.id : booking.customerId,
      'Booking rescheduled',
      booking.serviceName,
      `/${target}/bookings/${id}`,
    );
  });
}
export function submitReview(id: string, rating: number, content: string) {
  const comment = content.trim();
  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    comment.length < 10 ||
    comment.length > 600
  ) {
    throw Error(
      'Choose 1–5 stars and write 10–600 characters about your appointment.',
    );
  }
  repository.transact((state) => {
    const booking = state.bookings.find((row) => row.id === id);
    if (
      !booking ||
      booking.customerId !== state.customerId ||
      booking.status !== 'Completed' ||
      state.reviews.some((row) => row.bookingId === id)
    )
      throw Error(
        'A completed booking can only be reviewed once by its customer.',
      );
    state.reviews.unshift({
      id: newId(),
      bookingId: id,
      customerId: booking.customerId,
      professionalId: booking.professionalId,
      rating,
      comment,
      at: now(),
    });
    notice(
      state,
      booking.professionalId,
      'Review received',
      `${rating} / 5 · ${booking.serviceName}`,
      `/professionals/${booking.professionalId}#reviews`,
    );
  });
}
export function submitDispute(
  professionalId: string,
  input: string,
  bookingId?: string,
) {
  const description = input.trim();
  if (description.length < 10 || description.length > 800)
    throw Error('Enter a description between 10 and 800 characters.');
  repository.transact((state) => {
    if (!state.professionals.some((row) => row.id === professionalId))
      throw Error('This profile is unavailable.');
    state.disputes.unshift({
      id: 'DIS-' + newId().slice(0, 8).toUpperCase(),
      professionalId,
      customerId: state.customerId,
      bookingId,
      description,
      status: 'Open',
      at: now(),
    });
  });
}
