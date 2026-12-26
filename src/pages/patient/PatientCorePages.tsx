import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  ClipboardList,
  FileText,
  Pill,
  Search,
  ShieldCheck,
  Stethoscope,
  MessageSquare,
  HandHeart,
  PhoneCall,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, NativeSelect, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { EmptyState, PageHeader, StatCard, StatusBadge } from '@/components/shared/Common';
import { DoctorCard } from '@/components/shared/DoctorCard';
import { formatDate } from '@/lib/utils';
import type { DoctorProfile } from '@/types';

export function PatientOverviewPage() {
  const { currentUser, data, getPatientProfile } = useApp();
  const navigate = useNavigate();

  if (!currentUser) return null;
  const profile = getPatientProfile(currentUser.id);
  const myRequests = data.consultationRequests.filter((r) => r.patientId === currentUser.id);
  const myAppointments = data.appointments.filter((a) => a.patientId === currentUser.id);
  const myPrescriptions = data.prescriptions.filter((p) => p.patientId === currentUser.id);
  const myReminders = data.medicineReminders.filter((m) => m.patientId === currentUser.id);
  const today = new Date().toISOString().slice(0, 10);
  const takenCount = myReminders.filter((m) => m.takenDates.includes(today)).length;
  const upcomingAppointments = myAppointments.filter((a) => a.status === 'confirmed' || a.status === 'pending');

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${currentUser.fullName.split(' ')[0]}`}
        description={`${currentUser.villageOrCity}, ${currentUser.state} · Manage your consultations, records, and support requests.`}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate('/patient/financial-aid')}>
              <HandHeart className="h-4 w-4" />
              Request Aid
            </Button>
            <Button onClick={() => navigate('/patient/doctors')}>
              <Stethoscope className="h-4 w-4" />
              Find a Doctor
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Consultations"
          value={myRequests.filter((r) => r.status === 'pending' || r.status === 'accepted').length}
          sublabel={`${myRequests.length} total requests`}
          icon={ClipboardList}
          tone="green"
        />
        <StatCard
          label="Upcoming Appointments"
          value={upcomingAppointments.length}
          sublabel="Pending & confirmed"
          icon={Calendar}
          tone="teal"
        />
        <StatCard
          label="Medicine Reminders"
          value={`${takenCount}/${myReminders.length}`}
          sublabel="Marked taken today"
          icon={Pill}
          tone="amber"
        />
        <StatCard
          label="Prescriptions"
          value={myPrescriptions.length}
          sublabel="Available to download"
          icon={FileText}
          tone="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Health Profile Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg bg-[#F4F8F8] p-3">
                <p className="text-[#667D80]">Age / Gender</p>
                <p className="font-semibold text-[#122628] mt-0.5">
                  {profile?.age ? `${profile.age} yrs` : '—'} · {profile?.gender || '—'}
                </p>
              </div>
              <div className="rounded-lg bg-[#F4F8F8] p-3">
                <p className="text-[#667D80]">Blood Group</p>
                <p className="font-semibold text-[#122628] mt-0.5">{profile?.bloodGroup || 'Not set'}</p>
              </div>
            </div>
            <div className="text-xs space-y-1.5">
              <p>
                <span className="text-[#667D80]">Allergies:</span>{' '}
                <span className="font-medium text-[#122628]">
                  {profile?.allergies.length ? profile.allergies.join(', ') : 'None recorded'}
                </span>
              </p>
              <p>
                <span className="text-[#667D80]">Emergency Contact:</span>{' '}
                <span className="font-medium text-[#122628]">
                  {profile?.emergencyContact.name
                    ? `${profile.emergencyContact.name} (${profile.emergencyContact.phone})`
                    : 'Not added yet'}
                </span>
              </p>
            </div>
            <Button variant="outline" size="sm" className="w-full" onClick={() => navigate('/patient/profile')}>
              Update Health Profile
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Upcoming Appointments</CardTitle>
            <Link to="/patient/appointments" className="text-xs font-medium text-[#0E6A79] hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingAppointments.length === 0 ? (
              <p className="text-sm text-[#597073] py-6 text-center">
                No upcoming appointments scheduled. Find a doctor to request a consultation.
              </p>
            ) : (
              <div className="divide-y divide-[#E7EFF0]">
                {upcomingAppointments.slice(0, 4).map((apt) => (
                  <div key={apt.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-semibold text-[#122628]">{apt.doctorName}</p>
                      <p className="text-xs text-[#597073]">
                        {apt.doctorSpecialization} · {formatDate(apt.scheduledDate)} at {apt.scheduledTime} · {apt.mode}
                      </p>
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Prescriptions</CardTitle>
            <Link to="/patient/prescriptions" className="text-xs font-medium text-[#0E6A79] hover:underline">
              Open all
            </Link>
          </CardHeader>
          <CardContent>
            {myPrescriptions.length === 0 ? (
              <p className="text-sm text-[#597073] py-4">No prescriptions issued yet.</p>
            ) : (
              <div className="space-y-3">
                {myPrescriptions.slice(0, 2).map((rx) => (
                  <div key={rx.id} className="rounded-lg border border-[#E1EBED] bg-[#F6FAFB] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#122628]">{rx.id} — {rx.doctorName}</span>
                      <span className="text-xs text-[#667D80]">{formatDate(rx.issuedAt)}</span>
                    </div>
                    <p className="text-xs text-[#445B5E] mt-1">{rx.medications.length} medication(s) prescribed</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-[#F2C7CC] bg-[#FDF8F8]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#B82534]">
              <PhoneCall className="h-4 w-4" />
              Emergency Quick Access
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-[#5C494B]">
              In a life-threatening emergency, call directly instead of waiting for an online consultation. MediLife does not automatically dispatch ambulances.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="tel:112"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC3545] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B82534]"
              >
                Call 112
              </a>
              <a
                href="tel:108"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DC3545] bg-white px-4 py-2 text-xs font-semibold text-[#DC3545] hover:bg-[#FDECEC]"
              >
                Ambulance 108
              </a>
              <Button variant="outline" size="sm" onClick={() => navigate('/patient/emergency')}>
                Full SOS Options
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function PatientHealthProfilePage() {
  const { currentUser, getPatientProfile, updatePatientProfile } = useApp();
  const toast = useToast();
  const profile = currentUser ? getPatientProfile(currentUser.id) : undefined;

  const [age, setAge] = useState(profile?.age?.toString() || '');
  const [gender, setGender] = useState(profile?.gender || 'Male');
  const [bloodGroup, setBloodGroup] = useState(profile?.bloodGroup || 'O+');
  const [heightCm, setHeightCm] = useState(profile?.heightCm?.toString() || '');
  const [weightKg, setWeightKg] = useState(profile?.weightKg?.toString() || '');
  const [existingDiseases, setExistingDiseases] = useState(profile?.existingDiseases.join(', ') || '');
  const [allergies, setAllergies] = useState(profile?.allergies.join(', ') || '');
  const [currentMedications, setCurrentMedications] = useState(profile?.currentMedications.join(', ') || '');
  const [ecName, setEcName] = useState(profile?.emergencyContact.name || '');
  const [ecRel, setEcRel] = useState(profile?.emergencyContact.relationship || '');
  const [ecPhone, setEcPhone] = useState(profile?.emergencyContact.phone || '');
  const [village, setVillage] = useState(profile?.village || currentUser?.villageOrCity || '');
  const [district, setDistrict] = useState(profile?.district || '');
  const [stateName, setStateName] = useState(profile?.state || currentUser?.state || '');
  const [address, setAddress] = useState(profile?.address || '');
  const [consent, setConsent] = useState(Boolean(profile?.dpdpConsentGiven));

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parseList = (s: string) => s.split(',').map((i) => i.trim()).filter(Boolean);
    updatePatientProfile(currentUser.id, {
      age: age ? Number(age) : undefined,
      gender: gender as 'Male' | 'Female' | 'Other' | 'Prefer not to say',
      bloodGroup,
      heightCm: heightCm ? Number(heightCm) : undefined,
      weightKg: weightKg ? Number(weightKg) : undefined,
      existingDiseases: parseList(existingDiseases),
      allergies: parseList(allergies),
      currentMedications: parseList(currentMedications),
      emergencyContact: { name: ecName, relationship: ecRel, phone: ecPhone },
      village,
      district,
      state: stateName,
      address,
      dpdpConsentGiven: consent,
      dpdpConsentDate: consent ? profile?.dpdpConsentDate || new Date().toISOString() : undefined,
    });
    toast.success('Health profile updated', 'Your personal health information has been saved.');
  };

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="My Health Profile"
        description="This record remains private until you accept and explicitly consent to share it with a consulting doctor."
        breadcrumbs={[{ label: 'Patient Portal', href: '/patient' }, { label: 'My Health Profile' }]}
      />

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSave} className="space-y-6">
            <div>
              <h3 className="font-display text-sm font-bold text-[#122628] mb-3">Basic Measurements</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="space-y-1">
                  <Label>Age</Label>
                  <Input type="number" min="0" max="120" value={age} onChange={(e) => setAge(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Gender</Label>
                  <NativeSelect value={gender} onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other' | 'Prefer not to say')}>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                    <option>Prefer not to say</option>
                  </NativeSelect>
                </div>
                <div className="space-y-1">
                  <Label>Blood Group</Label>
                  <NativeSelect value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((bg) => (
                      <option key={bg}>{bg}</option>
                    ))}
                  </NativeSelect>
                </div>
                <div className="space-y-1">
                  <Label>Height (cm)</Label>
                  <Input type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Weight (kg)</Label>
                  <Input type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-[#E7EFF0] pt-5">
              <div className="space-y-1.5">
                <Label>Existing Conditions (comma-separated)</Label>
                <Textarea rows={3} value={existingDiseases} onChange={(e) => setExistingDiseases(e.target.value)} placeholder="e.g. Hypertension, Asthma" />
              </div>
              <div className="space-y-1.5">
                <Label>Allergies (comma-separated)</Label>
                <Textarea rows={3} value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="e.g. Penicillin, Dust" />
              </div>
              <div className="space-y-1.5">
                <Label>Current Medications</Label>
                <Textarea rows={3} value={currentMedications} onChange={(e) => setCurrentMedications(e.target.value)} placeholder="e.g. Amlodipine 5 mg" />
              </div>
            </div>

            <div className="border-t border-[#E7EFF0] pt-5">
              <h3 className="font-display text-sm font-bold text-[#122628] mb-3">Emergency Contact</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label>Contact Name</Label>
                  <Input value={ecName} onChange={(e) => setEcName(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Relationship</Label>
                  <Input value={ecRel} onChange={(e) => setEcRel(e.target.value)} placeholder="Spouse, Parent, Sibling" />
                </div>
                <div className="space-y-1">
                  <Label>Phone Number</Label>
                  <Input value={ecPhone} onChange={(e) => setEcPhone(e.target.value)} placeholder="+91 XXXXX XXXXX" />
                </div>
              </div>
            </div>

            <div className="border-t border-[#E7EFF0] pt-5">
              <h3 className="font-display text-sm font-bold text-[#122628] mb-3">Village & Address</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-3">
                <div className="space-y-1">
                  <Label>Village / Town</Label>
                  <Input value={village} onChange={(e) => setVillage(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>District</Label>
                  <Input value={district} onChange={(e) => setDistrict(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>State</Label>
                  <Input value={stateName} onChange={(e) => setStateName(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Full Address</Label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Ward / House number / Landmark" />
              </div>
            </div>

            <label className="flex items-start gap-2.5 rounded-lg bg-[#EFF7F8] border border-[#BCDCE1] p-3.5 text-xs text-[#19453B] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                <strong>Data Privacy Consent:</strong> I consent to MediLife storing my health profile for consultation coordination. Individual doctors still require separate per-consultation consent after accepting my request.
              </span>
            </label>

            <div className="flex justify-end">
              <Button type="submit">Save Health Profile</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function PatientFindDoctorsPage() {
  const { currentUser, data, createConsultationRequest, getPatientProfile } = useApp();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [query, setQuery] = useState('');
  const [spec, setSpec] = useState('all');
  const [lang, setLang] = useState('all');
  const [maxFee, setMaxFee] = useState('all');

  const preselectedDoc = params.get('request')
    ? data.doctors.find((d) => d.userId === params.get('request') && d.verificationStatus === 'verified') ?? null
    : null;

  const [requestDoctor, setRequestDoctor] = useState<DoctorProfile | null>(preselectedDoc);
  const [problemSummary, setProblemSummary] = useState('');
  const [symptomsText, setSymptomsText] = useState('');
  const [duration, setDuration] = useState('');
  const [preferredDate, setPreferredDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [reportId, setReportId] = useState('');
  const [shareConsent, setShareConsent] = useState(false);

  const verifiedDoctors = useMemo(
    () => data.doctors.filter((d) => d.verificationStatus === 'verified'),
    [data.doctors]
  );

  const filtered = verifiedDoctors.filter((d) => {
    const q = query.trim().toLowerCase();
    return (
      (!q || d.fullName.toLowerCase().includes(q) || d.specialization.toLowerCase().includes(q)) &&
      (spec === 'all' || d.specialization === spec) &&
      (lang === 'all' || d.languages.includes(lang)) &&
      (maxFee === 'all' || d.consultationFee <= Number(maxFee))
    );
  });

  const myReports = currentUser
    ? data.medicalReports.filter((r) => r.patientId === currentUser.id)
    : [];

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !requestDoctor) return;
    if (!problemSummary.trim()) {
      toast.error('Please describe your health problem');
      return;
    }
    const profile = getPatientProfile(currentUser.id);
    const chosenReport = myReports.find((r) => r.id === reportId);
    createConsultationRequest({
      patientId: currentUser.id,
      patientName: currentUser.fullName,
      patientAge: profile?.age,
      patientVillage: profile?.village || currentUser.villageOrCity,
      doctorId: requestDoctor.userId,
      doctorName: requestDoctor.fullName,
      doctorSpecialization: requestDoctor.specialization,
      problemSummary: problemSummary.trim(),
      symptoms: symptomsText.split(',').map((s) => s.trim()).filter(Boolean),
      duration,
      preferredDate,
      attachedReportId: chosenReport?.id,
      attachedReportName: chosenReport?.title,
      consentGrantedToDoctor: shareConsent,
    });
    toast.success('Consultation request sent', `${requestDoctor.fullName} will review your request shortly.`);
    setRequestDoctor(null);
    setProblemSummary('');
    setSymptomsText('');
    setDuration('');
    setReportId('');
    setShareConsent(false);
    navigate('/patient/requests');
  };

  return (
    <div>
      <PageHeader
        title="Find Doctors"
        description="Browse administrator-verified doctors and submit a structured consultation request."
        breadcrumbs={[{ label: 'Patient Portal', href: '/patient' }, { label: 'Find Doctors' }]}
      />

      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-[#D8E4E6] bg-white p-4">
        <div className="relative">
          <Search className="h-4 w-4 text-[#667D80] absolute left-3 top-3" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search doctor or specialty" className="pl-9" />
        </div>
        <NativeSelect value={spec} onChange={(e) => setSpec(e.target.value)}>
          <option value="all">All Specializations</option>
          {Array.from(new Set(verifiedDoctors.map((d) => d.specialization))).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </NativeSelect>
        <NativeSelect value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="all">All Languages</option>
          {Array.from(new Set(verifiedDoctors.flatMap((d) => d.languages))).map((l) => (
            <option key={l}>{l}</option>
          ))}
        </NativeSelect>
        <NativeSelect value={maxFee} onChange={(e) => setMaxFee(e.target.value)}>
          <option value="all">Any Fee</option>
          <option value="150">Up to ₹150</option>
          <option value="200">Up to ₹200</option>
          <option value="300">Up to ₹300</option>
        </NativeSelect>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Stethoscope} title="No doctors found" description="Adjust your filters to see available verified doctors." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((doc) => (
            <DoctorCard
              key={doc.userId}
              doctor={doc}
              onViewProfile={() => navigate(`/doctors/${doc.userId}`)}
              onRequestConsultation={() => setRequestDoctor(doc)}
            />
          ))}
        </div>
      )}

      <Modal
        open={Boolean(requestDoctor)}
        onClose={() => setRequestDoctor(null)}
        title={`Request Consultation — ${requestDoctor?.fullName || ''}`}
        description="The doctor initially sees only your name, age, village, symptoms, and problem summary."
      >
        <form onSubmit={handleSubmitRequest} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Describe your health problem *</Label>
            <Textarea
              rows={3}
              required
              value={problemSummary}
              onChange={(e) => setProblemSummary(e.target.value)}
              placeholder="Explain what discomfort or concern you would like the doctor to review."
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Symptoms (comma-separated)</Label>
              <Input value={symptomsText} onChange={(e) => setSymptomsText(e.target.value)} placeholder="Fever, Headache, Cough" />
            </div>
            <div className="space-y-1.5">
              <Label>Duration</Label>
              <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g. 3 days" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Preferred Consultation Date</Label>
              <Input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Attach Existing Medical Report (Optional)</Label>
              <NativeSelect value={reportId} onChange={(e) => setReportId(e.target.value)}>
                <option value="">None</option>
                {myReports.map((r) => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </NativeSelect>
            </div>
          </div>
          <label className="flex items-start gap-2.5 rounded-lg bg-[#EFF7F8] border border-[#BCDCE1] p-3 text-xs text-[#19453B] cursor-pointer">
            <input type="checkbox" checked={shareConsent} onChange={(e) => setShareConsent(e.target.checked)} className="mt-0.5" />
            <span>
              Allow this doctor to access my full health profile and shared reports <strong>only after</strong> they accept my request. (You can toggle this anytime.)
            </span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setRequestDoctor(null)}>Cancel</Button>
            <Button type="submit">Submit Request</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function PatientRequestsPage() {
  const { currentUser, data, toggleConsultationConsent } = useApp();
  const navigate = useNavigate();
  const toast = useToast();

  if (!currentUser) return null;
  const requests = data.consultationRequests.filter((r) => r.patientId === currentUser.id);

  return (
    <div>
      <PageHeader
        title="Consultation Requests"
        description="Track status and control explicit consent for sharing your full health profile with each doctor."
        breadcrumbs={[{ label: 'Patient Portal', href: '/patient' }, { label: 'Consultation Requests' }]}
        actions={<Button onClick={() => navigate('/patient/doctors')}>New Request</Button>}
      />

      {requests.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No consultation requests yet"
          description="Select a verified doctor to submit your first consultation request."
          action={<Button onClick={() => navigate('/patient/doctors')}>Find a Doctor</Button>}
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <Card key={req.id}>
              <CardContent className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-[#122628]">{req.doctorName}</h3>
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="text-xs text-[#597073] mt-0.5">
                      {req.doctorSpecialization} · Submitted {formatDate(req.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !req.consentGrantedToDoctor;
                        toggleConsultationConsent(req.id, next);
                        toast.info(
                          next ? 'Record consent granted' : 'Record consent revoked',
                          next
                            ? `${req.doctorName} can view your full profile once accepted.`
                            : `${req.doctorName} can no longer access your full health profile.`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9D8DB] bg-[#F6FAFB] px-3 py-1.5 text-xs font-medium text-[#122628] hover:bg-[#EAF3F5]"
                    >
                      {req.consentGrantedToDoctor ? (
                        <>
                          <ShieldCheck className="h-3.5 w-3.5 text-[#0E6A79]" />
                          Consent Granted
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5 text-[#7B9194]" />
                          Consent Off
                        </>
                      )}
                    </button>
                    {req.status === 'accepted' && (
                      <Button size="sm" variant="subtle" onClick={() => navigate('/patient/messages')}>
                        <MessageSquare className="h-3.5 w-3.5" />
                        Message
                      </Button>
                    )}
                  </div>
                </div>

                <p className="mt-3 text-sm text-[#364F52]">{req.problemSummary}</p>
                {req.symptoms.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {req.symptoms.map((sym) => (
                      <span key={sym} className="rounded bg-[#ECF3F4] px-2 py-0.5 text-[11px] font-medium text-[#3A5357]">
                        {sym}
                      </span>
                    ))}
                  </div>
                )}
                {req.doctorNote && (
                  <div className="mt-3 rounded-lg bg-[#EFF7F8] border border-[#C3E0E5] p-3 text-xs text-[#19453B]">
                    <span className="font-semibold flex items-center gap-1 mb-0.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0E6A79]" />
                      Doctor Note:
                    </span>
                    {req.doctorNote}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
