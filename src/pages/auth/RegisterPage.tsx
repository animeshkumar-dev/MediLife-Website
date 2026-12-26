import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label, NativeSelect, Textarea } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { MediLifeFullLogo } from '@/components/shared/Brand';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';

type RegisterRole = 'patient' | 'doctor' | 'ngo';

const INDIAN_STATES = [
  'Odisha', 'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi',
  'Gujarat', 'Haryana', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

export function RegisterPage() {
  const [params] = useSearchParams();
  const initialRole = (['patient', 'doctor', 'ngo'].includes(params.get('role') || '')
    ? params.get('role')
    : 'patient') as RegisterRole;

  const { register } = useApp();
  const navigate = useNavigate();
  const toast = useToast();

  const [role, setRole] = useState<RegisterRole>(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [villageOrCity, setVillageOrCity] = useState('');
  const [district, setDistrict] = useState('');
  const [stateName, setStateName] = useState('Odisha');

  // Doctor specific
  const [qualification, setQualification] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [registrationCouncil, setRegistrationCouncil] = useState('Odisha Council of Medical Registration');
  const [specialization, setSpecialization] = useState('General Medicine');
  const [experienceYears, setExperienceYears] = useState('5');
  const [consultationFee, setConsultationFee] = useState('150');
  const [languagesText, setLanguagesText] = useState('English, Hindi, Odia');

  // NGO specific
  const [organizationName, setOrganizationName] = useState('');
  const [ngoRegistrationDetails, setNgoRegistrationDetails] = useState('');
  const [organizationAddress, setOrganizationAddress] = useState('');
  const [contactPerson, setContactPerson] = useState('');

  const [consent, setConsent] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim() || !phone.trim() || !villageOrCity.trim()) {
      setError('Please complete all required personal details.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }
    if (role === 'doctor' && (!qualification.trim() || !registrationNumber.trim())) {
      setError('Doctors must provide medical qualification and registration number.');
      return;
    }
    if (role === 'ngo' && (!organizationName.trim() || !ngoRegistrationDetails.trim() || !contactPerson.trim())) {
      setError('NGOs must provide organization name, registration details, and contact person.');
      return;
    }
    if (!consent) {
      setError('Please acknowledge the privacy and consent notice to continue.');
      return;
    }

    setSubmitting(true);
    const res = await register({
      fullName,
      email,
      phone,
      password,
      villageOrCity,
      district,
      state: stateName,
      role,
      qualification,
      registrationNumber,
      registrationCouncil,
      specialization,
      experienceYears: Number(experienceYears) || 0,
      consultationFee: Number(consultationFee) || 150,
      languages: languagesText.split(',').map((s) => s.trim()).filter(Boolean),
      organizationName,
      ngoRegistrationDetails,
      organizationAddress,
      contactPerson,
      dpdpConsentGiven: consent,
    });
    setSubmitting(false);

    if (!res.ok || !res.user) {
      setError(res.error || 'Could not create account.');
      return;
    }

    if (role === 'doctor') {
      toast.success('Account created (Verification Pending)', 'An administrator must verify your credentials before you appear in patient searches.');
    } else if (role === 'ngo') {
      toast.success('Organization registered (Pending Approval)', 'Your NGO account has been queued for admin approval.');
    } else {
      toast.success('Welcome to MediLife', 'Your patient account is ready.');
    }
    navigate(`/${role}`);
  };

  return (
    <div className="py-10 lg:py-14">
      <div className="container max-w-3xl">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex justify-center">
            <MediLifeFullLogo className="h-32 w-auto" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
            Create Your Account
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#122628]">
            Join MediLife – Rural Health Bridge
          </h1>
          <p className="mt-1.5 text-sm text-[#445B5E]">
            Select your role to set up the right dashboard. Administrator accounts cannot be self-registered.
          </p>
        </div>

        <Card>
          <CardContent className="p-6 sm:p-8">
            <div className="mb-6">
              <Label className="mb-2 block">Select Role</Label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {([
                  { id: 'patient', title: 'Patient', sub: 'Find doctors & manage care' },
                  { id: 'doctor', title: 'Doctor', sub: 'Requires admin verification' },
                  { id: 'ngo', title: 'NGO / ASHA Worker', sub: 'Requires admin approval' },
                ] as { id: RegisterRole; title: string; sub: string }[]).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRole(opt.id)}
                    className={cn(
                      'rounded-xl border p-3.5 text-left transition-colors',
                      role === opt.id
                        ? 'border-[#0E6A79] bg-[#EDF6F8] ring-1 ring-[#0E6A79]'
                        : 'border-[#D3E0E3] bg-white hover:bg-[#F5F9FA]'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#122628]">{opt.title}</span>
                      {role === opt.id && <CheckCircle2 className="h-4 w-4 text-[#0E6A79]" />}
                    </div>
                    <span className="text-[11px] text-[#597073] block mt-0.5">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {(role === 'doctor' || role === 'ngo') && (
              <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-[#BCDCE1] bg-[#EFF7F8] p-3.5 text-xs text-[#19453B]">
                <Info className="h-4 w-4 text-[#0E6A79] shrink-0 mt-0.5" />
                <span>
                  {role === 'doctor'
                    ? 'New doctor accounts remain in Pending status until reviewed and verified by an administrator. You will not appear in patient searches until verified.'
                    : 'New NGO / organization accounts remain pending until reviewed by an administrator.'}
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#F3C2C7] bg-[#FDECEC] p-3 text-sm text-[#A91F2E]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-name">Full Name *</Label>
                  <Input id="reg-name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={role === 'doctor' ? 'Dr. Full Name' : 'Your full name'} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-phone">Phone Number *</Label>
                  <Input id="reg-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98XXX XXXXX" required />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email Address *</Label>
                <Input id="reg-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-village">Village / City *</Label>
                  <Input id="reg-village" value={villageOrCity} onChange={(e) => setVillageOrCity(e.target.value)} placeholder="e.g. Pipili" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-district">District</Label>
                  <Input id="reg-district" value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="e.g. Puri" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-state">State *</Label>
                  <NativeSelect id="reg-state" value={stateName} onChange={(e) => setStateName(e.target.value)}>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </NativeSelect>
                </div>
              </div>

              {role === 'doctor' && (
                <div className="space-y-4 rounded-xl border border-[#D3E1E4] bg-[#F6FAFB] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
                    Medical Credentials
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-qual">Medical Qualification *</Label>
                      <Input id="doc-qual" value={qualification} onChange={(e) => setQualification(e.target.value)} placeholder="MBBS, MD" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-reg">Registration Number *</Label>
                      <Input id="doc-reg" value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} placeholder="e.g. OD-MC-2019-12345" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-council">Medical Council</Label>
                      <Input id="doc-council" value={registrationCouncil} onChange={(e) => setRegistrationCouncil(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-spec">Specialization</Label>
                      <NativeSelect id="doc-spec" value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
                        <option>General Medicine</option>
                        <option>Pediatrics</option>
                        <option>Gynaecology</option>
                        <option>General Surgery</option>
                        <option>Cardiology</option>
                        <option>Orthopedics</option>
                        <option>Dermatology</option>
                        <option>Ophthalmology</option>
                      </NativeSelect>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-exp">Experience (Years)</Label>
                      <Input id="doc-exp" type="number" min="0" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-fee">Consultation Fee (₹)</Label>
                      <Input id="doc-fee" type="number" min="0" value={consultationFee} onChange={(e) => setConsultationFee(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="doc-lang">Languages Spoken</Label>
                      <Input id="doc-lang" value={languagesText} onChange={(e) => setLanguagesText(e.target.value)} placeholder="English, Hindi, Odia" />
                    </div>
                  </div>
                </div>
              )}

              {role === 'ngo' && (
                <div className="space-y-4 rounded-xl border border-[#D3E1E4] bg-[#F6FAFB] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
                    Organization Details
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="ngo-name">Organization Name *</Label>
                      <Input id="ngo-name" value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} placeholder="Trust / Society Name" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ngo-reg">Registration Details *</Label>
                      <Input id="ngo-reg" value={ngoRegistrationDetails} onChange={(e) => setNgoRegistrationDetails(e.target.value)} placeholder="Reg. No. / 12A / 80G" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ngo-contact">Primary Contact Person *</Label>
                    <Input id="ngo-contact" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="Coordinator name" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ngo-addr">Organization Address</Label>
                    <Textarea id="ngo-addr" rows={2} value={organizationAddress} onChange={(e) => setOrganizationAddress(e.target.value)} placeholder="Full office address" />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-pwd">Password * (min 8 chars)</Label>
                  <Input id="reg-pwd" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-cpwd">Confirm Password *</Label>
                  <Input id="reg-cpwd" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                </div>
              </div>

              <label className="flex items-start gap-2.5 rounded-lg bg-[#F4F8F8] border border-[#D8E4E6] p-3 text-xs text-[#40585C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 rounded border-[#AEC3C7] text-[#0E6A79] focus:ring-[#0E6A79]"
                />
                <span>
                  I agree to the processing of my account details solely for healthcare coordination on MediLife, informed by India’s Digital Personal Data Protection Act, 2023 (prototype notice — formal legal policy review required prior to production use).
                </span>
              </label>

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting ? 'Creating Account…' : 'Create Account'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-[#445B5E]">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#0E6A79] hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
