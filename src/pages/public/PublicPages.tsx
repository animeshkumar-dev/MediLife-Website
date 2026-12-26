import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  HandHeart,
  Lock,
  Mail,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label, NativeSelect, Textarea } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export function AboutPage() {
  return (
    <div className="py-12 lg:py-16">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
              About MediLife
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#122628] leading-tight">
              Bridging rural families, licensed doctors, and community care organizations
            </h1>
            <p className="text-[#445B5E] leading-relaxed">
              Many rural households travel long distances for initial medical advice, basic follow-ups, or to apply for diagnostic assistance. MediLife – Rural Health Bridge brings these three pillars together into one organized web platform.
            </p>
            <p className="text-[#445B5E] leading-relaxed">
              This web application is developed independently with its own database design, authentication, and role-based security rules. Future enhancements under consideration—such as regional language localization, voice reminders, and offline-first sync—are roadmap items and are intentionally not misrepresented as active features today.
            </p>
          </div>
          <div className="lg:col-span-6">
            <img
              src="/images/asha-worker-visit.jpg"
              alt="Community health worker visiting a rural household"
              className="w-full h-[340px] object-cover rounded-2xl border border-[#D3E0E3] shadow-card"
            />
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: 'Responsible Verification',
              desc: 'Doctors and NGOs cannot self-verify. Administrators review registration details before granting directory visibility or case approval privileges.',
            },
            {
              icon: Lock,
              title: 'Consent-Driven Privacy',
              desc: 'Informed by India’s Digital Personal Data Protection Act, 2023 and Telemedicine Practice Guidelines, 2020 (prototype workflow pending legal review).',
            },
            {
              icon: HandHeart,
              title: 'Honest Scope',
              desc: 'We avoid fabricated statistics, AI diagnosis claims, and simulated emergency dispatch. Every workflow prioritizes clarity and real accountability.',
            },
          ].map((item) => (
            <Card key={item.title}>
              <CardContent className="p-6">
                <item.icon className="h-6 w-6 text-[#0E6A79]" />
                <h3 className="mt-3 font-display text-lg font-bold text-[#122628]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#4D6569] leading-relaxed">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ServicesPage() {
  const groups = [
    {
      role: 'Patient Services',
      icon: Users,
      items: [
        'Personal health profile with blood group, allergies, medications & emergency contact',
        'Verified doctor discovery filtered by specialization, language, fee & availability',
        'Structured consultation requests with symptom details and optional report attachment',
        'Appointment tracking, private doctor-patient messaging & digital prescriptions',
        'Medicine reminders with daily taken checklists',
        'Medical report repository & NGO financial assistance applications',
      ],
    },
    {
      role: 'Doctor Workspace',
      icon: Stethoscope,
      items: [
        'Verification-gated profile & customizable weekly availability schedule',
        'Minimum-data triage queue for incoming consultation requests',
        'Consent-gated access to full patient health profiles and uploaded reports',
        'Appointment confirmation, rejection & completion tracking',
        'Printable digital prescription creation with follow-up recommendations',
      ],
    },
    {
      role: 'NGO & ASHA Coordination',
      icon: ClipboardList,
      items: [
        'Financial aid application review, approval, rejection & sanction amount management',
        'Partner hospital assignment and timestamped case progress logs',
        'ASHA worker registry with village assignments and follow-up counts',
        'Village-wise beneficiary directory with district, state & status filters',
        'Interactive analytics charts summarizing applications and sanctioned support',
      ],
    },
  ];

  return (
    <div className="py-12 lg:py-16">
      <div className="container">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
            Our Services
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#122628]">
            Comprehensive care coordination across every participant
          </h1>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {groups.map((g) => (
            <Card key={g.role} className="flex flex-col">
              <CardContent className="p-6 flex-1">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F3F5] text-[#0E6A79]">
                  <g.icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-xl font-bold text-[#122628]">{g.role}</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-[#445B5E]">
                  {g.items.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#148E99] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            to="/register"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0E6A79] px-6 text-sm font-medium text-white shadow-sm hover:bg-[#0B3F2B] transition-colors"
          >
            Create Your Account
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function HowItWorksPage() {
  return (
    <div className="py-12 lg:py-16">
      <div className="container max-w-4xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
          How It Works
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#122628]">
          Step-by-step workflow connecting Patients, Doctors & NGOs
        </h1>

        <div className="mt-10 space-y-6">
          {[
            {
              n: '1',
              title: 'Registration & Role Verification',
              body: 'Patients can sign in immediately after registering. Doctors submit qualification and council registration details; NGOs submit organization details. Both remain in pending status until an administrator approves them.',
            },
            {
              n: '2',
              title: 'Minimum-Data Consultation Triage',
              body: 'Patients select a verified doctor and submit symptoms, problem description, and optional reports. Doctors initially view only basic context required to accept or decline the consultation.',
            },
            {
              n: '3',
              title: 'Consent-Gated Record Sharing & Consultation',
              body: 'Once the doctor accepts and the patient enables record consent, the doctor can review the patient’s health profile and shared reports, message directly, confirm appointments, and issue a digital prescription.',
            },
            {
              n: '4',
              title: 'NGO Financial Assistance & ASHA Follow-Up',
              body: 'When diagnostic or treatment costs pose a hardship, patients apply for aid. NGOs review requests, sanction amounts, assign partner hospitals, and coordinate follow-ups through assigned village ASHA workers.',
            },
          ].map((s) => (
            <div key={s.n} className="flex gap-5 rounded-xl border border-[#D8E4E6] bg-white p-6 shadow-card">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0E6A79] font-display text-base font-bold text-white">
                {s.n}
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#122628]">{s.title}</h2>
                <p className="mt-1.5 text-sm text-[#445B5E] leading-relaxed">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { submitContactForm } = useApp();
  const toast = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error('Please fill required fields', 'Name, email, and message are required.');
      return;
    }
    submitContactForm({ name, email, phone, topic, message });
    setSubmitted(true);
    toast.success('Message received', 'Your inquiry has been logged in this session.');
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
                Contact Us
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold text-[#122628]">
                Reach the MediLife coordination desk
              </h1>
              <p className="mt-2 text-sm text-[#445B5E] leading-relaxed">
                Questions about doctor onboarding, NGO partnerships, or hackathon demonstration setup? Send us a message using the form.
              </p>
            </div>

            <div className="space-y-4 text-sm text-[#364F52]">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#0E6A79] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#122628]">Email</p>
                  <p>support@medilife-bridge.example</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <PhoneCall className="h-5 w-5 text-[#0E6A79] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#122628]">Support Helpline (Demo)</p>
                  <p>1800-000-0104</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#0E6A79] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#122628]">Location</p>
                  <p>Bhubaneswar, Odisha, India</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#F2C7CC] bg-[#FDF5F6] p-4 text-xs text-[#6B2D35]">
              <p className="font-bold text-[#DC3545] uppercase tracking-wider">Emergency Note</p>
              <p className="mt-1 leading-relaxed">
                Do not use this contact form for urgent medical emergencies. Call <strong>112</strong> or ambulance <strong>108</strong> immediately.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card>
              <CardContent className="p-6 sm:p-8">
                {submitted ? (
                  <div className="py-10 text-center space-y-3">
                    <CheckCircle2 className="h-10 w-10 text-[#0E6A79] mx-auto" />
                    <h2 className="font-display text-xl font-bold text-[#122628]">
                      Thank you for reaching out
                    </h2>
                    <p className="text-sm text-[#445B5E]">
                      Your message has been submitted successfully.
                    </p>
                    <Button variant="outline" onClick={() => setSubmitted(false)}>
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="c-name">Full Name *</Label>
                        <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="c-email">Email Address *</Label>
                        <Input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="c-phone">Phone (Optional)</Label>
                        <Input id="c-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXXX XXXXX" />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="c-topic">Topic</Label>
                        <NativeSelect id="c-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
                          <option>General Inquiry</option>
                          <option>Doctor Onboarding</option>
                          <option>NGO Partnership</option>
                          <option>Technical Support</option>
                        </NativeSelect>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="c-msg">Message *</Label>
                      <Textarea id="c-msg" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" required />
                    </div>
                    <Button type="submit" className="w-full sm:w-auto">
                      Send Message
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
