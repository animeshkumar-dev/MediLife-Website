import React, { useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  Globe2,
  IndianRupee,
  MapPin,
  Search,
  Stethoscope,
  Building2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Input, NativeSelect } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent } from '@/components/ui/card';
import { DoctorCard } from '@/components/shared/DoctorCard';
import { EmptyState } from '@/components/shared/Common';
import { UserAvatar } from '@/components/shared/Brand';

export function DoctorsPublicPage() {
  const { data } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [specialization, setSpecialization] = useState('all');
  const [language, setLanguage] = useState('all');
  const [maxFee, setMaxFee] = useState('all');

  // Strictly display ONLY admin-verified doctors
  const verifiedDoctors = useMemo(
    () => data.doctors.filter((d) => d.verificationStatus === 'verified'),
    [data.doctors]
  );

  const specializations = useMemo(
    () => Array.from(new Set(verifiedDoctors.map((d) => d.specialization))),
    [verifiedDoctors]
  );

  const languages = useMemo(
    () => Array.from(new Set(verifiedDoctors.flatMap((d) => d.languages))),
    [verifiedDoctors]
  );

  const filtered = useMemo(() => {
    return verifiedDoctors.filter((d) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        d.fullName.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q) ||
        d.villageOrCity.toLowerCase().includes(q);
      const matchSpec = specialization === 'all' || d.specialization === specialization;
      const matchLang = language === 'all' || d.languages.includes(language);
      const matchFee = maxFee === 'all' || d.consultationFee <= Number(maxFee);
      return matchQuery && matchSpec && matchLang && matchFee;
    });
  }, [verifiedDoctors, query, specialization, language, maxFee]);

  return (
    <div className="py-12 lg:py-16">
      <div className="container">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
            Verified Doctor Directory
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#122628]">
            Find a verified doctor
          </h1>
          <p className="mt-2 text-sm text-[#445B5E]">
            Only practitioners verified by a MediLife administrator appear here. Pending or unverified accounts are excluded.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-[#D8E4E6] bg-white p-4 shadow-card">
          <div className="relative">
            <Search className="h-4 w-4 text-[#667D80] absolute left-3 top-3" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, specialty, city..."
              className="pl-9"
            />
          </div>
          <NativeSelect value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
            <option value="all">All Specializations</option>
            {specializations.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </NativeSelect>
          <NativeSelect value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="all">All Languages</option>
            {languages.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </NativeSelect>
          <NativeSelect value={maxFee} onChange={(e) => setMaxFee(e.target.value)}>
            <option value="all">Any Consultation Fee</option>
            <option value="150">Up to ₹150</option>
            <option value="200">Up to ₹200</option>
            <option value="300">Up to ₹300</option>
          </NativeSelect>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="No matching verified doctors"
            description="Try adjusting your search keywords or filters."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('');
                  setSpecialization('all');
                  setLanguage('all');
                  setMaxFee('all');
                }}
              >
                Clear Filters
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((doc) => (
              <DoctorCard
                key={doc.userId}
                doctor={doc}
                onViewProfile={() => navigate(`/doctors/${doc.userId}`)}
                onRequestConsultation={() => navigate(`/patient/doctors?request=${doc.userId}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DoctorProfilePublicPage() {
  const { doctorId } = useParams();
  const { data } = useApp();
  const navigate = useNavigate();

  const doctor = data.doctors.find(
    (d) => d.userId === doctorId && d.verificationStatus === 'verified'
  );

  if (!doctor) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={Stethoscope}
          title="Doctor profile not available"
          description="This practitioner may not exist or has not yet completed administrator verification."
          action={<Button onClick={() => navigate('/doctors')}>Back to Doctors</Button>}
        />
      </div>
    );
  }

  return (
    <div className="py-10 lg:py-14">
      <div className="container max-w-4xl">
        <Link
          to="/doctors"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#445B5E] hover:text-[#0E6A79] mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Doctor Directory
        </Link>

        <Card>
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <UserAvatar name={doctor.fullName} src={doctor.avatarUrl} size="xl" className="h-24 w-24" />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold text-[#122628]">
                    {doctor.fullName}
                  </h1>
                  <Badge variant="success">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified Doctor
                  </Badge>
                </div>
                <p className="text-base font-medium text-[#0E6A79] mt-1">{doctor.specialization}</p>
                <p className="text-sm text-[#445B5E] mt-0.5">{doctor.qualification}</p>
                <p className="text-xs text-[#667D80] mt-1">
                  Reg. No: {doctor.registrationNumber} · {doctor.registrationCouncil}
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Button onClick={() => navigate(`/patient/doctors?request=${doctor.userId}`)}>
                    Request Consultation
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/login')}>
                    Sign in as Patient
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[#E7EFF0] py-5 text-sm">
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[#148E99]" />
                <div>
                  <p className="text-xs text-[#667D80]">Experience</p>
                  <p className="font-semibold text-[#122628]">{doctor.experienceYears} years</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <IndianRupee className="h-4 w-4 text-[#148E99]" />
                <div>
                  <p className="text-xs text-[#667D80]">Consultation Fee</p>
                  <p className="font-semibold text-[#122628]">₹{doctor.consultationFee}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Globe2 className="h-4 w-4 text-[#148E99]" />
                <div>
                  <p className="text-xs text-[#667D80]">Languages</p>
                  <p className="font-semibold text-[#122628]">{doctor.languages.join(', ')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-[#148E99]" />
                <div>
                  <p className="text-xs text-[#667D80]">Location</p>
                  <p className="font-semibold text-[#122628]">{doctor.villageOrCity}, {doctor.state}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="font-display text-base font-bold text-[#122628]">About</h2>
                <p className="mt-2 text-sm text-[#445B5E] leading-relaxed">
                  {doctor.bio || 'Registered practitioner offering rural teleconsultation support through MediLife.'}
                </p>
                {doctor.clinicName && (
                  <p className="mt-3 flex items-center gap-2 text-xs text-[#597073]">
                    <Building2 className="h-4 w-4 text-[#0E6A79]" />
                    {doctor.clinicName}
                  </p>
                )}
              </div>

              <div>
                <h2 className="font-display text-base font-bold text-[#122628]">Weekly Availability</h2>
                <div className="mt-2 space-y-1.5 text-xs">
                  {doctor.availability.map((slot) => (
                    <div
                      key={slot.day}
                      className="flex items-center justify-between rounded-lg bg-[#F4F8F8] px-3 py-2 border border-[#E1EBED]"
                    >
                      <span className="font-medium text-[#122628]">{slot.day}</span>
                      {slot.enabled ? (
                        <span className="text-[#0E6A79] font-medium">
                          {slot.startTime} – {slot.endTime}
                        </span>
                      ) : (
                        <span className="text-[#7B9194]">Unavailable</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
