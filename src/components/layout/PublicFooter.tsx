import { Link } from 'react-router-dom';
import { FOOTER_COLUMNS } from '../../config/navigation';
import { BrandMark } from '../ui/DesignSystem';

export function PublicFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#10243A] text-white border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        {/* Top Row: Brand Overview + Exact 4 Footer Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12 border-b border-white/12">
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <BrandMark inverted />
            </Link>
            <p className="text-sm text-[#D6B36A] font-medium">Your Future Has No Borders.</p>
            <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed max-w-sm">
              Independent international recruitment, overseas employment, and immigration
              consultancy platform serving candidates in Bangladesh and verified employers
              worldwide. Working name; independent brand not associated with Teck To Web.
            </p>
            <div className="pt-2 space-y-1 text-xs text-white/65">
              <p>Dhaka Advisory Office · Address published upon final office registration</p>
              <p>Official email: advisory@careerbridge-intl.example</p>
              <p>Hours: Sunday – Thursday, 09:30 – 18:00 BST (UTC+6)</p>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="text-xs font-semibold text-white tracking-wide mb-4">
                  {col.heading}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((item) => (
                    <li key={item.to + item.label}>
                      <Link
                        to={item.to}
                        className="text-[13px] text-white/70 hover:text-white transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Licensed Partner Disclosure */}
        <div className="py-6 border-b border-white/10 text-xs text-white/65 leading-relaxed">
          <strong className="text-white/90 font-medium">Licensed Partner Disclosure:</strong>{' '}
          CareerBridge International does not claim to hold a government recruiting licence. All
          regulated overseas recruitment activities originating in Bangladesh—including demand
          attestation, visa processing, and BMET emigration clearance—are conducted exclusively
          through verified, BMET-registered recruiting agency partners holding valid RL licences.
          Immigration advice in regulated jurisdictions is restricted to authorized professionals.
          We never guarantee job offers, work permits, or visa approvals.
        </div>

        {/* Bottom Copyright & Utility Links */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {year} CareerBridge International (Working Name). All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/track-application" className="hover:text-white transition-colors">
              Track Application
            </Link>
            <Link to="/pricing" className="hover:text-white transition-colors">
              Pricing & Fees
            </Link>
            <Link to="/data-deletion" className="hover:text-white transition-colors">
              Data Deletion
            </Link>
            <Link to="/architecture" className="text-[#D6B36A] hover:text-white transition-colors">
              Platform Route Map (77)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
