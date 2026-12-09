import React from 'react';
import type { JobPosting } from '../../types/domain';

/**
 * Clean geometric architectural lockup representing Radisson Hotel Group
 * hospitality openings without external image dependencies.
 */
export function RadissonLogoMark({
  subBrand,
  inverted = false,
  compact = false,
}: {
  subBrand?: string;
  inverted?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`w-7 h-7 flex items-center justify-center border shrink-0 ${
          inverted
            ? 'bg-white/10 border-[#D6B36A]/50 text-[#D6B36A]'
            : 'bg-[#10243A] border-[#10243A] text-[#D6B36A]'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M5 19V5h7.2a4.2 4.2 0 0 1 0 8.4H5" />
          <path d="M11.5 13.4 18 19" />
          <circle cx="18.2" cy="6.2" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      </div>
      <div className="min-w-0 leading-tight">
        <p
          className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
            inverted ? 'text-[#D6B36A]' : 'text-[#10243A]'
          }`}
        >
          Radisson Hotel Group
        </p>
        {!compact && subBrand && (
          <p className={`text-[11px] truncate ${inverted ? 'text-white/75' : 'text-[#5C6F85]'}`}>
            {subBrand}
          </p>
        )}
      </div>
    </div>
  );
}

export function formatJobSalary(job: JobPosting): string {
  if (job.salaryDisplay && job.salaryDisplay.trim()) {
    return job.salaryDisplay;
  }
  if (job.salaryMin === 0 && job.salaryMax === 0) {
    return 'Not Disclosed';
  }
  if (job.salaryMin === job.salaryMax) {
    return `${job.salaryCurrency} ${job.salaryMin.toLocaleString()} / ${job.salaryPeriod}`;
  }
  return `${job.salaryCurrency} ${job.salaryMin.toLocaleString()} – ${job.salaryMax.toLocaleString()} / ${job.salaryPeriod}`;
}
