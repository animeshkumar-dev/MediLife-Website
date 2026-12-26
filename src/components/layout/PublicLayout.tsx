import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, PhoneCall, Mail, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import { MediLifeLogo } from '@/components/shared/Brand';
import { Button } from '@/components/ui/button';
import { DemoModeBanner } from './DemoModeBanner';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Find Doctors', to: '/doctors' },
  { label: 'Hospitals', to: '/hospitals' },
  { label: 'Contact', to: '/contact' },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser } = useApp();
  const navigate = useNavigate();

  const dashboardHref = currentUser
    ? currentUser.role === 'admin'
      ? '/admin'
      : `/${currentUser.role}`
    : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8F8]">
      <DemoModeBanner />
      <header className="sticky top-0 z-40 border-b border-[#D8E4E6] bg-white/95 backdrop-blur-sm">
        <div className="container flex h-[70px] items-center justify-between gap-4">
          <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
            <MediLifeLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'text-[#0E6A79] bg-[#E6F3F5]'
                      : 'text-[#364F52] hover:text-[#0E6A79] hover:bg-[#EEF5F6]'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {currentUser ? (
              <Button onClick={() => navigate(dashboardHref)}>
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => navigate('/login')}>
                  Login
                </Button>
                <Button onClick={() => navigate('/register')}>
                  Get Started
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden rounded-lg p-2 text-[#122628] hover:bg-[#E7F0F1]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#D8E4E6] bg-white px-4 pb-4 pt-2 animate-fade-in">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2.5 text-sm font-medium',
                      isActive ? 'bg-[#E6F3F5] text-[#0E6A79]' : 'text-[#364F52] hover:bg-[#EEF5F6]'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 pt-3 border-t border-[#E1EBED] flex flex-col gap-2">
              {currentUser ? (
                <Button className="w-full" onClick={() => { setMobileOpen(false); navigate(dashboardHref); }}>
                  Go to Dashboard
                </Button>
              ) : (
                <>
                  <Button variant="outline" className="w-full" onClick={() => { setMobileOpen(false); navigate('/login'); }}>
                    Login
                  </Button>
                  <Button className="w-full" onClick={() => { setMobileOpen(false); navigate('/register'); }}>
                    Get Started
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-gradient-to-b from-[#062E2D] to-[#072620] text-white mt-auto no-print">
        <div className="container py-14">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <MediLifeLogo light />
              <p className="text-sm text-[#BBD3D6] leading-relaxed max-w-xs">
                Connecting rural households with verified doctors, NGO financial assistance, and ASHA community support through one unified web platform.
              </p>
              <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs text-[#CFE4E7]">
                <ShieldCheck className="h-4 w-4 text-[#57E5DD]" />
                Consent-first healthcare record workflow
              </div>
            </div>

            <div>
              <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-[#95BFC5] mb-4">
                Platform
              </h4>
              <ul className="space-y-2.5 text-sm text-[#CFE4E7]">
                <li><Link to="/about" className="hover:text-white transition-colors">About MediLife</Link></li>
                <li><Link to="/services" className="hover:text-white transition-colors">Our Services</Link></li>
                <li><Link to="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
                <li><Link to="/doctors" className="hover:text-white transition-colors">Find Verified Doctors</Link></li>
                <li><Link to="/hospitals" className="hover:text-white transition-colors">Nearby Hospitals</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-[#95BFC5] mb-4">
                Portals
              </h4>
              <ul className="space-y-2.5 text-sm text-[#CFE4E7]">
                <li><Link to="/login" className="hover:text-white transition-colors">Patient Login</Link></li>
                <li><Link to="/register?role=doctor" className="hover:text-white transition-colors">Doctor Onboarding</Link></li>
                <li><Link to="/register?role=ngo" className="hover:text-white transition-colors">NGO / ASHA Registration</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Contact & Support</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-[#95BFC5] mb-4">
                Emergency & Contact
              </h4>
              <div className="space-y-3 text-sm text-[#CFE4E7]">
                <div className="rounded-lg bg-[#DC3545]/20 border border-[#DC3545]/40 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#FFB4BC]">
                    National Emergency Helplines
                  </p>
                  <div className="mt-1.5 flex items-center gap-4 text-sm font-bold text-white">
                    <a href="tel:112" className="hover:underline">112 (Emergency)</a>
                    <a href="tel:108" className="hover:underline">108 (Ambulance)</a>
                  </div>
                </div>
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#57E5DD] shrink-0" />
                  <span>support@medilife-bridge.example</span>
                </p>
                <p className="flex items-center gap-2">
                  <PhoneCall className="h-4 w-4 text-[#57E5DD] shrink-0" />
                  <span>1800-000-0104 (Demo Helpline)</span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#57E5DD] shrink-0 mt-0.5" />
                  <span>Bhubaneswar, Odisha, India</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#9FBDC2]">
            <p>© {new Date().getFullYear()} MediLife – Rural Health Bridge. Independent Web Platform.</p>
            <p>
              Designed with reference to India’s DPDP Act, 2023 & Telemedicine Practice Guidelines, 2020 (prototype — legal review required before clinical deployment).
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
