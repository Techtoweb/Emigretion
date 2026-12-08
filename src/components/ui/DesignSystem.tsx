import React, { useState } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

/* ----------------------------------------------------------------------------
 * Brand Emblem & Single-Line Wordmark
 * -------------------------------------------------------------------------- */
export function BrandMark({
  inverted = false,
  compact = false,
}: {
  inverted?: boolean;
  compact?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="5"
          fill={inverted ? '#183250' : '#10243A'}
          stroke={inverted ? '#D6B36A' : 'none'}
          strokeOpacity={inverted ? '0.45' : '0'}
        />
        <path
          d="M7 22V14C7 9.58 11.03 6 16 6s9 3.58 9 8v8"
          stroke="#D6B36A"
          strokeWidth="2.3"
          strokeLinecap="square"
        />
        <path
          d="M11 22v-5c0-2.76 2.24-5 5-5s5 2.24 5 5v5"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="square"
        />
        <line x1="5" y1="22" x2="27" y2="22" stroke="#D6B36A" strokeWidth="1.9" />
      </svg>
      <span
        className={`font-display font-bold tracking-tight whitespace-nowrap shrink-0 ${
          compact ? 'text-[16px]' : 'text-[17px]'
        } ${inverted ? 'text-white' : 'text-[#10243A]'}`}
      >
        {compact ? 'CareerBridge' : 'CareerBridge International'}
      </span>
    </span>
  );
}

/* ----------------------------------------------------------------------------
 * Button & ButtonLink
 * -------------------------------------------------------------------------- */
export type ButtonVariant = 'primary' | 'navy' | 'outline' | 'outline-light' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] border border-transparent',
  navy: 'bg-[#10243A] text-white hover:bg-[#183250] border border-transparent',
  outline: 'bg-white text-[#10243A] border border-[#C5D0DE] hover:border-[#10243A] hover:bg-[#F5F7FA]',
  'outline-light': 'bg-transparent text-white border border-white/30 hover:border-white hover:bg-white/10',
  ghost: 'bg-transparent text-[#3B4E64] hover:text-[#10243A] hover:bg-[#EEF2F6] border border-transparent',
  danger: 'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs font-medium min-h-[36px]',
  md: 'px-5 py-2.5 text-sm font-medium min-h-[42px]',
  lg: 'px-6 py-3 text-sm font-semibold min-h-[46px]',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={`inline-flex items-center justify-center gap-2 rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}

/* ----------------------------------------------------------------------------
 * Editorial Section Header (No // prefixes, no decorative dots, no pills)
 * -------------------------------------------------------------------------- */
export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  action,
  inverted = false,
  className = '',
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-col md:flex-row md:items-end justify-between gap-6 ${className}`}>
      <div className="max-w-2xl">
        {(index || eyebrow) && (
          <p
            className={`text-xs font-medium mb-2.5 tracking-normal ${
              inverted ? 'text-[#D6B36A]' : 'text-[#5C6F85]'
            }`}
          >
            {index && <span className="font-mono-data mr-2 text-[#B48F45]">{index}.</span>}
            {eyebrow}
          </p>
        )}
        <h2
          className={`text-2xl sm:text-3xl lg:text-[34px] font-bold leading-[1.16] tracking-[-0.025em] ${
            inverted ? 'text-white' : 'text-[#10243A]'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-3 text-[15px] sm:text-base leading-relaxed max-w-[64ch] ${
              inverted ? 'text-white/75' : 'text-[#3B4E64]'
            }`}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Resilient Editorial Image (Zero-Broken-Image Policy)
 * -------------------------------------------------------------------------- */
export function EditorialImage({
  src,
  alt,
  fallbackTitle,
  fallbackCode,
  className = '',
  imgClassName = '',
  priority = false,
}: {
  src?: string;
  alt: string;
  fallbackTitle: string;
  fallbackCode?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(!src);

  return (
    <div className={`relative overflow-hidden bg-[#10243A] ${className}`}>
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col justify-between p-6 bg-gradient-to-br from-[#10243A] via-[#183250] to-[#0D1E31] text-white">
          <div className="flex items-center justify-between text-xs font-mono-data text-[#D6B36A]">
            <span>{fallbackCode || 'CB'}</span>
            <span>Global Corridor</span>
          </div>
          <div>
            <div className="w-10 h-px bg-[#D6B36A]/60 mb-3" />
            <p className="font-display text-xl font-semibold tracking-tight">{fallbackTitle}</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Zero-Pill Inline Metadata Line
 * -------------------------------------------------------------------------- */
export function MetaLine({
  items,
  inverted = false,
  className = '',
}: {
  items: (string | number | undefined | null)[];
  inverted?: boolean;
  className?: string;
}) {
  const filtered = items.filter((item) => item !== undefined && item !== null && item !== '');
  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums ${
        inverted ? 'text-white/70' : 'text-[#5C6F85]'
      } ${className}`}
    >
      {filtered.map((item, idx) => (
        <React.Fragment key={`${String(item)}-${idx}`}>
          {idx > 0 && (
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
          )}
          <span>{item}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Accessible Semantic Status Label (Icon + Explicit Text, Never Candy Pill)
 * -------------------------------------------------------------------------- */
export function StatusText({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const label = normalized.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());

  if (
    [
      'published',
      'verified',
      'verified_active',
      'active',
      'approved',
      'confirmed',
      'completed',
      'resolved',
      'implemented',
    ].includes(normalized)
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {label}
      </span>
    );
  }

  if (
    [
      'pending',
      'pending_approval',
      'under_review',
      'under_screening',
      'documents_pending',
      'requested',
      'submitted',
      'uploaded',
      'in_progress',
      'in_review',
      'core_ready',
      'open',
      'shortlisted',
      'interview_scheduled',
      'visa_processing',
    ].includes(normalized)
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {label}
      </span>
    );
  }

  if (['rejected', 'expired', 'suspended', 'cancelled', 'declined', 'terminated'].includes(normalized)) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6F85] whitespace-nowrap">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

/* ----------------------------------------------------------------------------
 * Honest Empty State
 * -------------------------------------------------------------------------- */
export function EmptyState({
  title,
  description,
  actions,
  meta,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
  meta?: string;
}) {
  return (
    <div className="bg-white border border-[#DCE3EC] p-8 sm:p-10 text-left">
      {meta && <p className="text-xs font-mono-data text-[#5C6F85] mb-2">{meta}</p>}
      <h3 className="text-lg font-semibold text-[#10243A] tracking-tight">{title}</h3>
      <p className="mt-2 text-sm text-[#3B4E64] leading-relaxed max-w-[62ch]">{description}</p>
      {actions && <div className="mt-6 flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Institutional Compliance Notice (Clean all-around hairline, NO thick left edge)
 * -------------------------------------------------------------------------- */
export function ComplianceNotice({
  title,
  children,
  className = '',
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-[#FAF6EC] border border-[#E6D6B3] px-5 py-4 text-sm text-[#10243A] ${className}`}
      role="note"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-4 h-4 text-[#9A7630] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold text-[#10243A] text-xs mb-1">{title}</p>
          <div className="text-xs sm:text-[13px] text-[#3B4E64] leading-relaxed">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Accessible Form Controls
 * -------------------------------------------------------------------------- */
export function FormField({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-[#10243A]">
        {label}
        {required && <span className="text-[#B91C1C] ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-[#5C6F85]">{hint}</p>}
      {error && (
        <p className="text-xs text-[#B91C1C]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const INPUT_BASE =
  'w-full rounded-[4px] border border-[#C5D0DE] bg-white px-3.5 py-2.5 text-sm text-[#10243A] placeholder:text-[#7B8CA0] focus:border-[#2563EB] focus:outline-none transition-colors min-h-[42px]';

export function TextInput({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${INPUT_BASE} ${className}`} {...props} />;
}

export function SelectInput({
  className = '',
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${INPUT_BASE} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function TextareaInput({
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${INPUT_BASE} min-h-[112px] resize-y ${className}`} {...props} />;
}

/* ----------------------------------------------------------------------------
 * Loading Skeletons
 * -------------------------------------------------------------------------- */
export function CardSkeletonGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white border border-[#DCE3EC] p-6 space-y-4">
          <div className="h-3 w-28 bg-[#EEF2F6]" />
          <div className="h-5 w-3/4 bg-[#EEF2F6]" />
          <div className="h-4 w-full bg-[#F5F7FA]" />
          <div className="h-4 w-2/3 bg-[#F5F7FA]" />
          <div className="pt-4 border-t border-[#EEF2F6] flex justify-between">
            <div className="h-3 w-20 bg-[#EEF2F6]" />
            <div className="h-3 w-16 bg-[#EEF2F6]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 4, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="bg-white border border-[#DCE3EC] overflow-hidden" aria-busy="true">
      <div className="divide-y divide-[#EEF2F6]">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="grid gap-4 px-5 py-3.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: cols }).map((__, c) => (
              <div key={c} className="h-4 bg-[#EEF2F6] w-4/5" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Page Hero Banner for Secondary Public Routes
 * -------------------------------------------------------------------------- */
export function PageBanner({
  eyebrow,
  title,
  description,
  meta,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  meta?: (string | undefined)[];
  actions?: React.ReactNode;
}) {
  return (
    <section className="bg-[#10243A] text-white border-b border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-[#D6B36A] mb-3">{eyebrow}</p>
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.12] tracking-[-0.025em] text-white">
            {title}
          </h1>
          <p className="mt-4 text-[15px] sm:text-base text-white/80 leading-relaxed max-w-[65ch]">
            {description}
          </p>
          {meta && meta.length > 0 && <MetaLine items={meta} inverted className="mt-5" />}
          {actions && <div className="mt-7 flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * Accessible Pagination
 * -------------------------------------------------------------------------- */
export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between pt-6 border-t border-[#DCE3EC]">
      <p className="text-xs text-[#5C6F85] tabular-nums">
        Page {currentPage} of {totalPages}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#DCE3EC] bg-white text-[#10243A] hover:bg-[#F5F7FA] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Previous
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === currentPage ? 'page' : undefined}
            className={`min-w-[32px] px-2.5 py-1.5 text-xs font-medium tabular-nums border cursor-pointer transition-colors ${
              p === currentPage
                ? 'bg-[#10243A] text-white border-[#10243A]'
                : 'bg-white text-[#3B4E64] border-[#DCE3EC] hover:bg-[#F5F7FA]'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#DCE3EC] bg-white text-[#10243A] hover:bg-[#F5F7FA] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </nav>
  );
}
