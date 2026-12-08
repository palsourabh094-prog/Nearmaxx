'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Bell, BellRing, MessageSquare, Search, Send } from 'lucide-react';
import {
  markConversation,
  markNotice,
  perform,
  sendMessage,
} from '@/lib/actions';
import { timestamp } from '@/lib/logic';
import { useDemo } from '@/lib/repository';
import { WorkHeading } from './workspace-common';
import { Empty, Photo, Tag } from './ui';

export function Messages({
  role,
  counterpart = '',
}: {
  role: 'customer' | 'professional';
  counterpart?: string;
}) {
  const state = useDemo();
  const [chosen, setChosen] = useState(counterpart);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const bottom = useRef<HTMLDivElement>(null);
  const rows = state.conversations.filter((row) =>
    role === 'customer'
      ? row.customerId === state.customerId
      : row.professionalId === state.professionalId,
  );
  const counter = (row: (typeof rows)[number]) =>
    role === 'customer' ? row.professionalId : row.customerId;
  const contacts = role === 'customer' ? state.professionals : state.customers;
  const ordered = [...rows].sort(
    (a, b) =>
      new Date(b.messages.at(-1)?.at ?? 0).getTime() -
      new Date(a.messages.at(-1)?.at ?? 0).getTime(),
  );
  const activeId = chosen || (ordered[0] ? counter(ordered[0]) : '');
  const row = rows.find((item) => counter(item) === activeId);
  const activeContact = contacts.find((item) => item.id === activeId);
  const shown = ordered.filter((item) =>
    contacts
      .find((contact) => contact.id === counter(item))
      ?.name.toLowerCase()
      .includes(search.toLowerCase()),
  );
  const unread =
    row && (role === 'customer' ? row.unreadCustomer : row.unreadProfessional);
  useEffect(() => {
    if (row && unread) markConversation(row.id, role);
  }, [row, role, unread]);
  useEffect(() => {
    if (bottom.current?.parentElement)
      bottom.current.parentElement.scrollTop =
        bottom.current.parentElement.scrollHeight;
  }, [row?.messages.length, activeId]);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeId) return;
    const customer = role === 'customer' ? state.customerId : activeId;
    const pro = role === 'professional' ? state.professionalId : activeId;
    if (
      perform(() => {
        sendMessage(customer, pro, role, draft);
        return true;
      })
    )
      setDraft('');
  }
  return (
    <>
      <WorkHeading
        area={role + ' workspace'}
        title="Messages"
        description="Keep questions and appointment updates in one conversation."
      />
      <div className="message-layout">
        <aside>
          <label className="message-search">
            <Search size={17} />
            <input
              aria-label="Search conversations"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search conversations"
            />
          </label>
          <div className="conversation-rows">
            {shown.map((item) => {
              const contact = contacts.find(
                (value) => value.id === counter(item),
              );
              if (!contact) return null;
              const unread =
                role === 'customer'
                  ? item.unreadCustomer
                  : item.unreadProfessional;
              return (
                <button
                  key={item.id}
                  className={contact.id === activeId ? 'current' : ''}
                  onClick={() => {
                    setChosen(contact.id);
                    setDraft('');
                  }}
                >
                  {'image' in contact ? (
                    <Photo
                      src={contact.image}
                      alt=""
                      className="avatar"
                      sizes="40px"
                    />
                  ) : (
                    <span className="avatar letters">{contact.name[0]}</span>
                  )}
                  <span>
                    <strong>{contact.name}</strong>
                    <small>{item.messages.at(-1)?.text}</small>
                  </span>
                  {unread && <i className="live-dot" />}
                </button>
              );
            })}
            {!shown.length && (
              <p>
                {search
                  ? 'No matching conversations.'
                  : 'No conversations yet.'}
              </p>
            )}
          </div>
        </aside>
        {activeContact ? (
          <section className="chat">
            <div className="chat-head">
              <div>
                <strong>{activeContact.name}</strong>
                <small>Demo conversation</small>
              </div>
              {role === 'customer' && (
                <Link
                  className="text-link"
                  href={`/professionals/${activeContact.id}`}
                >
                  View profile
                </Link>
              )}
            </div>
            <div
              className="chat-body"
              role="log"
              aria-label="Conversation messages"
            >
              {row?.messages.length ? (
                row.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`bubble ${message.sender === role ? 'own' : ''} ${message.sender === 'system' ? 'system' : ''}`}
                  >
                    <p>{message.text}</p>
                    <small>{timestamp(message.at)} IST</small>
                  </div>
                ))
              ) : (
                <Empty
                  icon={MessageSquare}
                  title="Start the conversation"
                  text="Send a short note about the service or appointment."
                />
              )}
              <div ref={bottom} />
            </div>
            <form className="chat-form" onSubmit={submit}>
              <input
                aria-label="Message"
                maxLength={800}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write a message…"
              />
              <button
                type="submit"
                className="btn primary"
                disabled={!draft.trim()}
              >
                <Send size={16} /> Send
              </button>
            </form>
          </section>
        ) : (
          <Empty
            icon={MessageSquare}
            title="No conversation selected"
            text="Messages appear here when you start a conversation or request a service."
            href={role === 'customer' ? '/explore' : undefined}
            label="Explore professionals"
          />
        )}
      </div>
    </>
  );
}
export function Notifications({ role }: { role: 'customer' | 'professional' }) {
  const state = useDemo();
  const recipient =
    role === 'customer' ? state.customerId : state.professionalId;
  const rows = state.notices.filter((row) => row.recipient === recipient);
  return (
    <>
      <WorkHeading
        area={role + ' workspace'}
        title="Notifications"
        description="Updates from bookings, reviews and messages."
        action={
          <button
            className="btn secondary"
            disabled={!rows.some((row) => !row.read)}
            onClick={() => markNotice(recipient)}
          >
            Mark all as read
          </button>
        }
      />
      <section className="panel notice-list">
        {rows.length ? (
          rows.map((row) => (
            <Link
              key={row.id}
              href={row.href}
              onClick={() => markNotice(recipient, row.id)}
            >
              <span className="icon-tile">
                {row.read ? <Bell size={18} /> : <BellRing size={18} />}
              </span>
              <span>
                <strong>{row.title}</strong>
                <p>{row.detail}</p>
                <small>{timestamp(row.at)} IST</small>
              </span>
              {!row.read && <Tag tone="positive">New</Tag>}
            </Link>
          ))
        ) : (
          <Empty
            icon={Bell}
            title="All quiet"
            text="Marketplace updates will appear here."
          />
        )}
      </section>
    </>
  );
}
