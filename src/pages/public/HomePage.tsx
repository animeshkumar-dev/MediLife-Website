import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarCheck,
  ChevronDown,
  ClipboardPlus,
  FileText,
  HandHeart,
  HeartPulse,
  Lock,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DoctorCard } from '@/components/shared/DoctorCard';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

const SERVICES = [
  {
    icon: Stethoscope,
    title: 'Teleconsultation Requests',
    desc: 'Submit symptoms and request timely reviews from registered, admin-verified doctors without traveling to distant towns.',
  },
  {
    icon: FileText,
    title: 'Digital Prescriptions',
    desc: 'Receive structured, downloadable prescriptions with dosage, frequency, duration, and follow-up guidance.',
  },
  {
    icon: CalendarCheck,
    title: 'Appointment Coordination',
    desc: 'Track pending, confirmed, and completed consultations across video, audio, or in-person clinic visits.',
  },
  {
    icon: HandHeart,
    title: 'NGO Financial Assistance',
    desc: 'Apply for diagnostic, medicine, or referral support directly coordinated with partner NGOs and charitable trusts.',
  },
  {
    icon: Users,
    title: 'ASHA Village Follow-Up',
    desc: 'Enable local ASHA workers and NGOs to organize village-wise beneficiaries and track scheduled care follow-ups.',
  },
  {
    icon: Building2,
    title: 'Hospital & Facility Discovery',
    desc: 'Browse hospitals, primary health centres, pharmacies, and blood banks alongside national emergency helplines.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create your role account',
    desc: 'Patients register directly. Doctors and NGOs submit credentials and remain pending until verified by a platform administrator.',
  },
  {
    step: '02',
    title: 'Request care with privacy control',
    desc: 'Patients share a brief symptom summary. Doctors see only minimum necessary details until the request is accepted and consent is granted.',
  },
  {
    step: '03',
    title: 'Consult, prescribe & follow up',
    desc: 'Accepted consultations unlock messaging, appointments, digital prescriptions, and personal medicine reminders.',
  },
  {
    step: '04',
    title: 'Coordinate support when needed',
    desc: 'If treatment expenses create a barrier, patients can submit a financial aid request for NGO review and hospital assignment.',
  },
];

const FAQS = [
  {
    q: 'Does MediLife provide automatic AI medical diagnoses?',
    a: 'No. MediLife does not diagnose conditions or generate prescriptions automatically. All clinical assessments and prescriptions are written exclusively by registered human doctors.',
  },
  {
    q: 'How are doctors verified on the platform?',
    a: 'Every newly registered doctor starts in a pending state. An authorized administrator reviews their medical registration number and council details before they appear in patient searches.',
  },
  {
    q: 'Who can view a patient’s full health record?',
    a: 'Medical records remain private by default. When submitting a consultation request, a doctor only views basic symptoms and age. Full health records require both doctor acceptance and explicit patient consent.',
  },
  {
    q: 'Does the Emergency SOS button dispatch an ambulance automatically?',
    a: 'No. The Emergency SOS section gives quick-dial links to India’s national emergency helpline (112) and ambulance service (108), plus the patient’s saved emergency contact. It does not claim automated dispatch.',
  },
  {
    q: 'Is this web platform connected to the MediLife Flutter app?',
    a: 'No. This website is built as an independent project with its own architecture, authentication flow, Firestore schema, and security rules.',
  },
];

export function HomePage() {
  const { data } = useApp();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const verifiedDoctors = data.doctors
    .filter((d) => d.verificationStatus === 'verified')
    .slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#EFF7F8] via-white to-white border-b border-[#DCE7E9]">
        <div className="container py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E6F3F5] px-3.5 py-1.5 text-xs font-semibold text-[#0B3F2B] border border-[#C1DFE4]">
                <HeartPulse className="h-3.5 w-3.5 text-[#0E6A79]" />
                Rural Healthcare Coordination Platform
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#122628] leading-[1.12] tracking-tight">
                Healthcare That Reaches Every Village.
              </h1>

              <p className="text-base sm:text-lg text-[#445B5E] leading-relaxed max-w-xl">
                MediLife connects rural communities with verified doctors, healthcare support and financial assistance through one simple digital platform.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button size="lg" onClick={() => navigate('/doctors')}>
                  Find a Doctor
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate('/how-it-works')}>
                  Explore MediLife
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-[#E2ECEE] text-sm">
                <div className="flex items-start gap-2.5">
                  <BadgeCheck className="h-5 w-5 text-[#4E932B] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#122628]">Admin-Verified Doctors</p>
                    <p className="text-xs text-[#667D80]">No unverified listings</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Lock className="h-5 w-5 text-[#0E6A79] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#122628]">Consent-First Privacy</p>
                    <p className="text-xs text-[#667D80]">Minimum-data triage</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <HandHeart className="h-5 w-5 text-[#D97E1E] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#122628]">NGO Aid Bridge</p>
                    <p className="text-xs text-[#667D80]">Financial & ASHA support</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-[#D3E0E3] shadow-elevated bg-[#E9F2F3]">
                <img
                  src="/images/hero-doctor-rural.jpg"
                  alt="Doctor consulting with a rural patient and family member at a primary health center"
                  className="w-full h-[320px] sm:h-[400px] lg:h-[430px] object-cover object-center"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#07272A]/80 via-[#07272A]/35 to-transparent p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-white">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-[#6CEAE3]">
                        Primary Care Access
                      </p>
                      <p className="text-sm font-semibold">
                        Connecting village households, registered doctors & NGOs
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="py-16 lg:py-20 bg-[#F4F8F8]">
        <div className="container">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
              Our Services
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#122628]">
              Practical digital tools built around rural healthcare workflows
            </h2>
            <p className="mt-2.5 text-[#445B5E]">
              Every module focuses on dependable coordination between families, licensed practitioners, and community health organizations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <div
                  key={svc.title}
                  className="rounded-xl border border-[#D8E4E6] bg-white p-6 shadow-card"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F3F5] text-[#0E6A79]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-[#122628]">
                    {svc.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#4D6569] leading-relaxed">{svc.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Verified Doctors Preview */}
      <section className="py-16 lg:py-20 bg-white border-y border-[#DCE7E9]">
        <div className="container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#148E99]">
                Verified Practitioners (Sample Directory)
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#122628]">
                Consult doctors screened by platform administrators
              </h2>
            </div>
            <Button variant="outline" onClick={() => navigate('/doctors')}>
              View All Doctors
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {verifiedDoctors.map((doc) => (
              <DoctorCard
                key={doc.userId}
                doctor={doc}
                onViewProfile={() => navigate(`/doctors/${doc.userId}`)}
                onRequestConsultation={() => navigate(`/register?role=patient`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 lg:py-20 bg-[#F4F8F8]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
                How MediLife Works
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#122628]">
                A transparent workflow from village request to follow-up
              </h2>
              <p className="mt-3 text-[#445B5E] leading-relaxed">
                Designed for low-friction use by families, doctors, and ASHA coordinators without unnecessary complexity.
              </p>
              <div className="mt-6 rounded-xl overflow-hidden border border-[#D3E0E3] bg-white">
                <img
                  src="/images/asha-worker-visit.jpg"
                  alt="ASHA community health worker checking blood pressure of an elderly rural woman"
                  className="w-full h-64 object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-4">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex gap-4 rounded-xl border border-[#D8E4E6] bg-white p-5 shadow-card"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0B3F2B] to-[#0E6A79] font-display text-sm font-bold text-white shadow-sm">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#122628]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#4D6569] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Three Roles Section */}
      <section className="py-16 lg:py-20 bg-white border-y border-[#DCE7E9]">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
              One Connected Ecosystem
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#122628]">
              Dedicated portals for every role in rural care
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-xl border border-[#D3E1E4] bg-[#F6FAFB] p-6 flex flex-col">
              <span className="inline-flex w-fit items-center rounded-md bg-[#E6F3F5] px-2.5 py-1 text-xs font-semibold text-[#0B3F2B]">
                For Patients & Families
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-[#122628]">
                Access care & keep records organized
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#40585C] flex-1">
                <li>• Search verified doctors by specialty, language & fee</li>
                <li>• Manage health profile, reports & medicine reminders</li>
                <li>• View and download digital prescriptions</li>
                <li>• Apply for NGO financial assistance when needed</li>
              </ul>
              <Button className="mt-6 w-full" onClick={() => navigate('/register?role=patient')}>
                Register as Patient
              </Button>
            </div>

            <div className="rounded-xl border border-[#BFE2E5] bg-[#F1FAFB] p-6 flex flex-col">
              <span className="inline-flex w-fit items-center rounded-md bg-[#E4F7F8] px-2.5 py-1 text-xs font-semibold text-[#0A525E]">
                For Doctors
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-[#122628]">
                Consult rural patients securely
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#40585C] flex-1">
                <li>• Review symptom summaries before accepting requests</li>
                <li>• Access full records only after acceptance & consent</li>
                <li>• Manage weekly availability & appointment requests</li>
                <li>• Issue clean, printable digital prescriptions</li>
              </ul>
              <Button variant="secondary" className="mt-6 w-full" onClick={() => navigate('/register?role=doctor')}>
                Join as Doctor
              </Button>
            </div>

            <div className="rounded-xl border border-[#F2D2A3] bg-[#FFFAF2] p-6 flex flex-col">
              <span className="inline-flex w-fit items-center rounded-md bg-[#FDF4E7] px-2.5 py-1 text-xs font-semibold text-[#944B08] border border-[#F2D2A3]/70">
                For NGOs & ASHA Workers
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-[#122628]">
                Coordinate aid & village follow-ups
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#40585C] flex-1">
                <li>• Review, sanction & track patient financial aid requests</li>
                <li>• Assign partner hospitals and record case progress</li>
                <li>• Manage ASHA workers and village assignments</li>
                <li>• Filter beneficiaries by district, village & care status</li>
              </ul>
              <Button variant="amber" className="mt-6 w-full" onClick={() => navigate('/register?role=ngo')}>
                Register Organization
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose & Honest Impact */}
      <section className="py-16 lg:py-20 bg-[#F4F8F8]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#D3E0E3] bg-white shadow-card">
                <img
                  src="/images/rural-phc-exterior.jpg"
                  alt="Clean rural primary health center clinic building in natural morning sunlight"
                  className="w-full h-[340px] object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
                Why MediLife & Our Focus
              </p>
              <h2 className="font-display text-3xl font-bold text-[#122628]">
                Built for trust, clarity, and responsible healthcare data handling
              </h2>
              <p className="text-sm sm:text-base text-[#445B5E] leading-relaxed">
                MediLife is a demonstration platform designed to show how digital triage, doctor verification, and NGO aid can operate together without overstating capabilities or fabricating clinical impact numbers.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  { icon: ShieldCheck, title: 'Privacy-First Access', text: 'Consent gates protect full patient histories before doctor acceptance.' },
                  { icon: ClipboardPlus, title: 'Human-Led Care', text: 'No automated medical diagnosis or unverified AI prescriptions.' },
                  { icon: HandHeart, title: 'Transparent Aid Tracking', text: 'Every application tracks status from pending to completed.' },
                  { icon: PhoneCall, title: 'Clear Emergency Guidance', text: 'Direct 112 and 108 calling without claiming automated dispatch.' },
                ].map((f) => (
                  <div key={f.title} className="rounded-lg border border-[#D8E4E6] bg-white p-4">
                    <f.icon className="h-5 w-5 text-[#0E6A79]" />
                    <h4 className="mt-2 text-sm font-bold text-[#122628]">{f.title}</h4>
                    <p className="mt-1 text-xs text-[#597073] leading-relaxed">{f.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Callout */}
      <section className="py-10 bg-white border-y border-[#DCE7E9]">
        <div className="container">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 rounded-2xl border border-[#F2C7CC] bg-[#FDF5F6] p-6 sm:p-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#DC3545]">
                <PhoneCall className="h-3.5 w-3.5" />
                Emergency Medical Support
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#122628]">
                Facing a medical emergency right now?
              </h2>
              <p className="mt-1.5 text-sm text-[#5C494B]">
                Please do not wait for an online consultation. Call India’s national emergency services directly. MediLife provides quick-dial access only and does not automatically dispatch ambulances.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="tel:112"
                className="inline-flex items-center gap-2 rounded-lg bg-[#DC3545] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B82534] transition-colors"
              >
                <PhoneCall className="h-4 w-4" />
                Call 112
              </a>
              <a
                href="tel:108"
                className="inline-flex items-center gap-2 rounded-lg border border-[#DC3545] bg-white px-5 py-3 text-sm font-semibold text-[#DC3545] hover:bg-[#FDECEC] transition-colors"
              >
                Ambulance 108
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 lg:py-20 bg-[#F4F8F8]">
        <div className="container max-w-3xl">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
              Frequently Asked Questions
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#122628]">
              Clear answers about how MediLife works
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-[#D8E4E6] bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display text-sm sm:text-base font-semibold text-[#122628]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 text-[#667D80] shrink-0 transition-transform',
                        isOpen && 'rotate-180 text-[#0E6A79]'
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#4D6569] leading-relaxed border-t border-[#EAF1F2] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
