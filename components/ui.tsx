'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { Status } from '@/lib/types';

export function Photo({
  src,
  alt,
  className = '',
  priority = false,
  sizes = '400px',
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <span className={`photo ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={priority}
        unoptimized
      />
    </span>
  );
}
export function Brand({ full = false }: { full?: boolean }) {
  return (
    <Link
      href="/"
      className={full ? 'brand brand-full' : 'brand'}
      aria-label={
        full ? 'NEARMAXX home. Near you, maxx value.' : 'NEARMAXX home'
      }
    >
      {full ? (
        <Image
          src="/brand/nearmaxx.png"
          width={481}
          height={267}
          alt=""
          unoptimized
        />
      ) : (
        <>
          <Image
            className="brand-symbol"
            src="/brand/mark.png"
            width={198}
            height={138}
            alt=""
            loading="eager"
            unoptimized
          />
          <Image
            className="brand-wordmark"
            src="/brand/wordmark.png"
            width={467}
            height={52}
            alt=""
            loading="eager"
            unoptimized
          />
        </>
      )}
    </Link>
  );
}
export function Tag({
  children,
  tone = '',
}: {
  children: ReactNode;
  tone?: '' | 'positive' | 'attention' | 'negative' | 'active' | 'dark';
}) {
  return <span className={`tag ${tone}`}>{children}</span>;
}
export function Verified() {
  return (
    <Tag tone="positive">
      <BadgeCheck size={14} /> Demo verified
    </Tag>
  );
}
export function StatusTag({ status }: { status: Status }) {
  const tone =
    status === 'Completed' || status === 'Accepted'
      ? 'positive'
      : status === 'Cancelled'
        ? 'negative'
        : status === 'Pending'
          ? 'attention'
          : 'active';
  return <Tag tone={tone}>{status}</Tag>;
}
export function Breadcrumb({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link href="/">Home</Link>
      {items.map((item, index) => (
        <span key={index}>
          <ChevronRight size={14} />
          {item.href ? (
            <Link href={item.href}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
export function Empty({
  icon: Icon,
  title,
  text,
  href,
  label,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  href?: string;
  label?: string;
}) {
  return (
    <div className="empty">
      <span className="icon-tile">
        <Icon size={24} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {href && (
        <Link href={href} className="btn secondary">
          {label}
          <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}
export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="dialog-body">
        <div className="between">
          <h2>{title}</h2>
          <button
            className="icon-btn"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Panel({
  title,
  subtitle,
  children,
  action,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="between panel-title">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
export function Field({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>{title}</span>
      {children}
    </label>
  );
}
