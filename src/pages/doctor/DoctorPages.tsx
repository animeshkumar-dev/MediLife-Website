import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  FileText,
  Lock,
  MessageSquare,
  Plus,
  Trash2,
  Users,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, NativeSelect, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Badge } from '@/components/ui/card';
import { EmptyState, PageHeader, StatCard, StatusBadge } from '@/components/shared/Common';
import { printPrescription } from '@/services/prescriptionPrint';
import { formatDate } from '@/lib/utils';
import type { PrescriptionMedication } from '@/types';

export function DoctorOverviewPage() {
  const { currentUser, data, getDoctorProfile } = useApp();
  const navigate = useNavigate();
  if (!currentUser) return null;

  const docProfile = getDoctorProfile(currentUser.id);
  const myRequests = data.consultationRequests.filter((r) => r.doctorId === currentUser.id);
  const pendingReqs = myRequests.filter((r) => r.status === 'pending');
  const myAppointments = data.appointments.filter((a) => a.doctorId === currentUser.id);
  const upcomingApts = myAppointments.filter((a) => a.status === 'confirmed' || a.status === 'pending');
  const completedCount = myAppointments.filter((a) => a.status === 'completed').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={docProfile?.fullName || currentUser.fullName}
        description={`${docProfile?.specialization || 'Doctor'} · ${docProfile?.qualification || ''}`}
        actions={
          <Button onClick={() => navigate('/doctor/prescriptions')}>
            <FileText className="h-4 w-4" />
            New Prescription
          </Button>
        }
      />

      {docProfile?.verificationStatus !== 'verified' && (
        <div className="rounded-xl border border-[#F2D2A3] bg-[#FDF4E7] p-4 flex items-start gap-3 text-sm text-[#7A3D06]">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Verification Status: {docProfile?.verificationStatus?.toUpperCase() || 'PENDING'}</p>
            <p className="text-xs mt-0.5 leading-relaxed">
              Your profile is hidden from patient searches until approved by an administrator. Switch to Admin Console in Demo Mode to test verifying this account.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Consultations" value={myRequests.length} icon={ClipboardList} tone="green" />
        <StatCard label="Pending Requests" value={pendingReqs.length} icon={Clock} tone="amber" />
        <StatCard label="Upcoming Appointments" value={upcomingApts.length} icon={Calendar} tone="teal" />
        <StatCard label="Completed Visits" value={completedCount} icon={CheckCircle2} tone="green" />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Incoming Requests</CardTitle>
          <Link to="/doctor/requests" className="text-xs font-medium text-[#0E6A79] hover:underline">
            Review all
          </Link>
        </CardHeader>
        <CardContent>
          {myRequests.length === 0 ? (
            <p className="text-sm text-[#597073] py-6 text-center">No incoming consultation requests yet.</p>
          ) : (
            <div className="divide-y divide-[#E7EFF0]">
              {myRequests.slice(0, 5).map((req) => (
                <div key={req.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-[#122628]">
                      {req.patientName} <span className="font-normal text-[#667D80]">· {req.patientAge ? `${req.patientAge} yrs` : 'Age N/A'} · {req.patientVillage}</span>
                    </p>
                    <p className="text-xs text-[#445B5E] mt-0.5 line-clamp-1">{req.problemSummary}</p>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function DoctorProfilePage() {
  const { currentUser, getDoctorProfile, updateDoctorProfile } = useApp();
  const toast = useToast();
  const doc = currentUser ? getDoctorProfile(currentUser.id) : undefined;

  const [qualification, setQualification] = useState(doc?.qualification || '');
  const [specialization, setSpecialization] = useState(doc?.specialization || '');
  const [experienceYears, setExperienceYears] = useState(String(doc?.experienceYears ?? 0));
  const [consultationFee, setConsultationFee] = useState(String(doc?.consultationFee ?? 150));
  const [languages, setLanguages] = useState(doc?.languages.join(', ') || '');
  const [clinicName, setClinicName] = useState(doc?.clinicName || '');
  const [bio, setBio] = useState(doc?.bio || '');
  const [accepting, setAccepting] = useState(doc?.isAcceptingRequests ?? true);

  if (!currentUser || !doc) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateDoctorProfile(currentUser.id, {
      qualification,
      specialization,
      experienceYears: Number(experienceYears) || 0,
      consultationFee: Number(consultationFee) || 0,
      languages: languages.split(',').map((s) => s.trim()).filter(Boolean),
      clinicName,
      bio,
      isAcceptingRequests: accepting,
    });
    toast.success('Doctor profile updated');
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="My Profile"
        description="Manage your public directory details and consultation fee."
        breadcrumbs={[{ label: 'Doctor Portal', href: '/doctor' }, { label: 'My Profile' }]}
      />
      <Card>
        <CardContent className="p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F4F8F8] border border-[#D8E4E6] p-4">
            <div>
              <p className="font-semibold text-[#122628]">{doc.fullName}</p>
              <p className="text-xs text-[#597073]">Reg. No: {doc.registrationNumber} · {doc.registrationCouncil}</p>
            </div>
            <Badge variant={doc.verificationStatus === 'verified' ? 'success' : 'warning'}>
              {doc.verificationStatus === 'verified' && <BadgeCheck className="h-3.5 w-3.5" />}
              {doc.verificationStatus.toUpperCase()}
            </Badge>
          </div>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Medical Qualifications</Label>
                <Input value={qualification} onChange={(e) => setQualification(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Specialization</Label>
                <Input value={specialization} onChange={(e) => setSpecialization(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Experience (Years)</Label>
                <Input type="number" min="0" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Consultation Fee (₹)</Label>
                <Input type="number" min="0" value={consultationFee} onChange={(e) => setConsultationFee(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Languages (comma-separated)</Label>
                <Input value={languages} onChange={(e) => setLanguages(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Clinic / Desk Name</Label>
                <Input value={clinicName} onChange={(e) => setClinicName(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Short Bio</Label>
              <Textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-sm text-[#122628] cursor-pointer">
              <input type="checkbox" checked={accepting} onChange={(e) => setAccepting(e.target.checked)} />
              Currently accepting new consultation requests
            </label>
            <div className="flex justify-end">
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function DoctorRequestsPage() {
  const { currentUser, data, updateConsultationStatus } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const [noteModal, setNoteModal] = useState<{ id: string; action: 'accepted' | 'rejected'; patientName: string } | null>(null);
  const [note, setNote] = useState('');

  if (!currentUser) return null;
  const requests = data.consultationRequests.filter((r) => r.doctorId === currentUser.id);

  const confirmAction = () => {
    if (!noteModal) return;
    updateConsultationStatus(noteModal.id, noteModal.action, note);
    toast.success(
      `Request ${noteModal.action}`,
      noteModal.action === 'accepted'
        ? `Conversation opened with ${noteModal.patientName}.`
        : `${noteModal.patientName} has been notified.`
    );
    setNoteModal(null);
    setNote('');
  };

  return (
    <div>
      <PageHeader
        title="Consultation Requests"
        description="Minimum-necessary rule: full patient records remain locked until you accept and the patient grants consent."
        breadcrumbs={[{ label: 'Doctor Portal', href: '/doctor' }, { label: 'Consultation Requests' }]}
      />

      {requests.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No consultation requests" description="Incoming patient requests will appear here." />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <Card key={req.id}>
              <CardContent className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-[#122628]">{req.patientName}</h3>
                      <StatusBadge status={req.status} />
                      {req.consentGrantedToDoctor ? (
                        <Badge variant="teal">Consent Granted</Badge>
                      ) : (
                        <Badge variant="neutral"><Lock className="h-3 w-3" />Minimal View Only</Badge>
                      )}
                    </div>
                    <p className="text-xs text-[#597073] mt-0.5">
                      Age: {req.patientAge ?? 'N/A'} · Village: {req.patientVillage} · Requested {formatDate(req.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {req.status === 'pending' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => setNoteModal({ id: req.id, action: 'accepted', patientName: req.patientName })}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Accept Request
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-[#DC3545] border-[#F3C2C7] hover:bg-[#FDECEC]"
                          onClick={() => setNoteModal({ id: req.id, action: 'rejected', patientName: req.patientName })}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                      </>
                    )}
                    {req.status === 'accepted' && (
                      <Button size="sm" variant="subtle" onClick={() => navigate('/doctor/messages')}>
                        <MessageSquare className="h-3.5 w-3.5" />
                        Open Chat
                      </Button>
                    )}
                  </div>
                </div>

                <p className="mt-3 text-sm text-[#364F52]">{req.problemSummary}</p>
                {req.symptoms.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {req.symptoms.map((s) => (
                      <span key={s} className="rounded bg-[#ECF3F4] px-2 py-0.5 text-[11px] text-[#3A5357]">{s}</span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(noteModal)}
        onClose={() => setNoteModal(null)}
        title={noteModal?.action === 'accepted' ? 'Accept Consultation Request' : 'Reject Consultation Request'}
        maxWidth="sm"
      >
        <div className="space-y-3">
          <Label>Note to patient (Optional)</Label>
          <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add brief guidance or scheduling note..." />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setNoteModal(null)}>Cancel</Button>
            <Button
              variant={noteModal?.action === 'rejected' ? 'danger' : 'default'}
              onClick={confirmAction}
            >
              Confirm
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function DoctorPatientsPage() {
  const { currentUser, data } = useApp();
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  if (!currentUser) return null;

  const acceptedRequests = data.consultationRequests.filter(
    (r) => r.doctorId === currentUser.id && (r.status === 'accepted' || r.status === 'completed')
  );

  const uniquePatients = useMemo(() => {
    const map = new Map<string, { patientId: string; name: string; village: string; consented: boolean }>();
    acceptedRequests.forEach((r) => {
      const prev = map.get(r.patientId);
      map.set(r.patientId, {
        patientId: r.patientId,
        name: r.patientName,
        village: r.patientVillage,
        consented: Boolean(prev?.consented || r.consentGrantedToDoctor),
      });
    });
    return Array.from(map.values());
  }, [acceptedRequests]);

  const selectedMeta = uniquePatients.find((p) => p.patientId === selectedPatientId);
  const fullRecord = selectedMeta?.consented
    ? data.patients.find((p) => p.userId === selectedMeta.patientId)
    : undefined;
  const reports = selectedMeta?.consented
    ? data.medicalReports.filter((rep) => rep.patientId === selectedMeta.patientId)
    : [];

  return (
    <div>
      <PageHeader
        title="My Patients"
        description="Full health records and reports are displayed only after consultation acceptance AND explicit patient consent."
        breadcrumbs={[{ label: 'Doctor Portal', href: '/doctor' }, { label: 'My Patients' }]}
      />

      {uniquePatients.length === 0 ? (
        <EmptyState icon={Users} title="No accepted patients yet" description="Accept a consultation request to manage patients here." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2.5">
            {uniquePatients.map((p) => (
              <button
                key={p.patientId}
                type="button"
                onClick={() => setSelectedPatientId(p.patientId)}
                className={`w-full text-left rounded-xl border p-4 transition-colors ${
                  selectedPatientId === p.patientId
                    ? 'border-[#0E6A79] bg-[#EDF6F8]'
                    : 'border-[#D8E4E6] bg-white hover:bg-[#F5F9FA]'
                }`}
              >
                <p className="font-semibold text-sm text-[#122628]">{p.name}</p>
                <p className="text-xs text-[#597073] mt-0.5">{p.village}</p>
                <div className="mt-2">
                  {p.consented ? (
                    <Badge variant="success">Consent Active</Badge>
                  ) : (
                    <Badge variant="warning"><Lock className="h-3 w-3" />Consent Required</Badge>
                  )}
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8">
            {!selectedMeta ? (
              <Card><CardContent className="p-10 text-center text-sm text-[#597073]">Select a patient on the left to inspect authorized information.</CardContent></Card>
            ) : !selectedMeta.consented ? (
              <Card className="border-[#F2D2A3] bg-[#FFFAF2]">
                <CardContent className="p-8 text-center space-y-2">
                  <Lock className="h-8 w-8 text-[#944B08] mx-auto" />
                  <h3 className="font-display text-lg font-bold text-[#122628]">Patient Consent Required</h3>
                  <p className="text-sm text-[#6E4518] max-w-md mx-auto">
                    {selectedMeta.name} has not enabled full record sharing for this consultation yet. You can continue messaging via the Messages tab to request consent.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>{fullRecord?.fullName}</CardTitle>
                  <p className="text-xs text-[#597073]">
                    {fullRecord?.age} yrs · {fullRecord?.gender} · Blood Group: {fullRecord?.bloodGroup || '—'} · {fullRecord?.village}, {fullRecord?.district}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="rounded-lg bg-[#F4F8F8] p-3">
                      <p className="text-[#667D80] font-medium">Existing Conditions</p>
                      <p className="mt-1 font-semibold text-[#122628]">
                        {fullRecord?.existingDiseases.length ? fullRecord.existingDiseases.join(', ') : 'None'}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#F4F8F8] p-3">
                      <p className="text-[#667D80] font-medium">Allergies</p>
                      <p className="mt-1 font-semibold text-[#DC3545]">
                        {fullRecord?.allergies.length ? fullRecord.allergies.join(', ') : 'None recorded'}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#F4F8F8] p-3">
                      <p className="text-[#667D80] font-medium">Current Medications</p>
                      <p className="mt-1 font-semibold text-[#122628]">
                        {fullRecord?.currentMedications.length ? fullRecord.currentMedications.join(', ') : 'None'}
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-[#E7EFF0] pt-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#597073] mb-2">
                      Uploaded Medical Reports ({reports.length})
                    </h4>
                    {reports.length === 0 ? (
                      <p className="text-xs text-[#667D80]">No reports uploaded by patient.</p>
                    ) : (
                      <div className="space-y-2">
                        {reports.map((rep) => (
                          <div key={rep.id} className="flex items-center justify-between rounded-lg border border-[#E1EBED] px-3 py-2 text-xs">
                            <div>
                              <p className="font-semibold text-[#122628]">{rep.title}</p>
                              <p className="text-[#667D80]">{rep.category} · {formatDate(rep.uploadedAt)}</p>
                            </div>
                            <span className="text-[#0E6A79] font-medium">{rep.fileName}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function DoctorAppointmentsPage() {
  const { currentUser, data, updateAppointmentStatus } = useApp();
  const toast = useToast();
  if (!currentUser) return null;

  const apts = data.appointments.filter((a) => a.doctorId === currentUser.id);

  return (
    <div>
      <PageHeader
        title="Appointments"
        description="Confirm, reject, or mark scheduled consultations as completed."
        breadcrumbs={[{ label: 'Doctor Portal', href: '/doctor' }, { label: 'Appointments' }]}
      />
      {apts.length === 0 ? (
        <EmptyState icon={Calendar} title="No appointments scheduled" description="Patient appointment requests will appear here." />
      ) : (
        <div className="rounded-xl border border-[#D8E4E6] bg-white shadow-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E1EBED] bg-[#F6FAFB] text-left text-xs uppercase tracking-wider text-[#597073]">
                <th className="px-5 py-3">Patient</th>
                <th className="px-5 py-3">Date & Time</th>
                <th className="px-5 py-3">Mode</th>
                <th className="px-5 py-3">Reason</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7EFF0]">
              {apts.map((apt) => (
                <tr key={apt.id}>
                  <td className="px-5 py-3.5 font-semibold text-[#122628]">{apt.patientName}</td>
                  <td className="px-5 py-3.5 whitespace-nowrap">{formatDate(apt.scheduledDate)} · {apt.scheduledTime}</td>
                  <td className="px-5 py-3.5 capitalize">{apt.mode.replace('_', ' ')}</td>
                  <td className="px-5 py-3.5 max-w-[220px] truncate">{apt.reason}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={apt.status} /></td>
                  <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                    {apt.status === 'pending' && (
                      <>
                        <Button size="sm" onClick={() => { updateAppointmentStatus(apt.id, 'confirmed'); toast.success('Appointment confirmed'); }}>Accept</Button>
                        <Button size="sm" variant="outline" onClick={() => { updateAppointmentStatus(apt.id, 'rejected'); toast.info('Appointment rejected'); }}>Reject</Button>
                      </>
                    )}
                    {apt.status === 'confirmed' && (
                      <Button size="sm" variant="subtle" onClick={() => { updateAppointmentStatus(apt.id, 'completed'); toast.success('Marked completed'); }}>Complete</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function DoctorPrescriptionsPage() {
  const { currentUser, data, getDoctorProfile, createPrescription } = useApp();
  const toast = useToast();
  const [open, setOpen] = useState(false);

  const doc = currentUser ? getDoctorProfile(currentUser.id) : undefined;
  const myPatients = data.patients;
  const [patientId, setPatientId] = useState(myPatients[0]?.userId || '');
  const [clinicalAssessment, setClinicalAssessment] = useState('');
  const [generalAdvice, setGeneralAdvice] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [meds, setMeds] = useState<PrescriptionMedication[]>([
    { name: '', dosage: '', frequency: 'Once daily', duration: '5 days', instructions: '' },
  ]);

  if (!currentUser || !doc) return null;
  const myRx = data.prescriptions.filter((p) => p.doctorId === currentUser.id);

  const addMedRow = () =>
    setMeds((prev) => [...prev, { name: '', dosage: '', frequency: 'Once daily', duration: '5 days', instructions: '' }]);

  const updateMed = (idx: number, field: keyof PrescriptionMedication, value: string) =>
    setMeds((prev) => prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m)));

  const removeMed = (idx: number) =>
    setMeds((prev) => prev.filter((_, i) => i !== idx));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = myPatients.find((p) => p.userId === patientId);
    const validMeds = meds.filter((m) => m.name.trim() && m.dosage.trim());
    if (!patient || !clinicalAssessment.trim() || validMeds.length === 0) {
      toast.error('Incomplete prescription', 'Add clinical assessment and at least one medication.');
      return;
    }
    createPrescription({
      patientId: patient.userId,
      patientName: patient.fullName,
      patientAge: patient.age,
      patientVillage: patient.village,
      doctorId: doc.userId,
      doctorName: doc.fullName,
      doctorQualification: doc.qualification,
      doctorRegNumber: doc.registrationNumber,
      doctorSpecialization: doc.specialization,
      clinicalAssessment: clinicalAssessment.trim(),
      medications: validMeds,
      generalAdvice: generalAdvice.trim(),
      followUpDate: followUpDate || undefined,
    });
    toast.success('Prescription issued', `Shared directly with ${patient.fullName}.`);
    setOpen(false);
    setClinicalAssessment('');
    setGeneralAdvice('');
    setFollowUpDate('');
    setMeds([{ name: '', dosage: '', frequency: 'Once daily', duration: '5 days', instructions: '' }]);
  };

  return (
    <div>
      <PageHeader
        title="Digital Prescriptions"
        description="Author structured prescriptions manually. MediLife never generates automated diagnoses."
        breadcrumbs={[{ label: 'Doctor Portal', href: '/doctor' }, { label: 'Prescriptions' }]}
        actions={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Create Prescription</Button>}
      />

      {myRx.length === 0 ? (
        <EmptyState icon={FileText} title="No prescriptions created" description="Issued digital prescriptions appear here for print and patient download." />
      ) : (
        <div className="space-y-4">
          {myRx.map((rx) => (
            <Card key={rx.id}>
              <CardContent className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-[#122628]">{rx.id} — {rx.patientName}</p>
                  <p className="text-xs text-[#597073] mt-0.5">
                    {formatDate(rx.issuedAt)} · {rx.medications.length} medication(s) · {rx.clinicalAssessment}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => printPrescription(rx)}>
                  <Download className="h-4 w-4" />
                  Print / PDF
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Create Digital Prescription" maxWidth="2xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Patient *</Label>
              <NativeSelect value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                {myPatients.map((p) => (
                  <option key={p.userId} value={p.userId}>{p.fullName} ({p.village})</option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label>Follow-up Date (Optional)</Label>
              <Input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Clinical Assessment / Diagnosis Notes *</Label>
            <Textarea required rows={2} value={clinicalAssessment} onChange={(e) => setClinicalAssessment(e.target.value)} />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Label>Medications *</Label>
              <Button type="button" size="sm" variant="outline" onClick={addMedRow}>
                <Plus className="h-3.5 w-3.5" /> Add Medication
              </Button>
            </div>
            {meds.map((m, idx) => (
              <div key={idx} className="rounded-lg border border-[#D3E0E3] bg-[#F6FAFB] p-3 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <Input placeholder="Medication name" value={m.name} onChange={(e) => updateMed(idx, 'name', e.target.value)} />
                  <Input placeholder="Dosage (500 mg)" value={m.dosage} onChange={(e) => updateMed(idx, 'dosage', e.target.value)} />
                  <Input placeholder="Frequency" value={m.frequency} onChange={(e) => updateMed(idx, 'frequency', e.target.value)} />
                  <Input placeholder="Duration" value={m.duration} onChange={(e) => updateMed(idx, 'duration', e.target.value)} />
                </div>
                <div className="flex items-center gap-2">
                  <Input placeholder="Instructions (e.g. After food)" value={m.instructions} onChange={(e) => updateMed(idx, 'instructions', e.target.value)} />
                  {meds.length > 1 && (
                    <button type="button" onClick={() => removeMed(idx)} className="p-2 text-[#DC3545] hover:bg-[#FDECEC] rounded-lg">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <Label>General Advice & Precautions</Label>
            <Textarea rows={2} value={generalAdvice} onChange={(e) => setGeneralAdvice(e.target.value)} />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Issue Prescription</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function DoctorAvailabilityPage() {
  const { currentUser, getDoctorProfile, updateDoctorProfile } = useApp();
  const toast = useToast();
  const doc = currentUser ? getDoctorProfile(currentUser.id) : undefined;
  const [slots, setSlots] = useState(doc?.availability || []);

  if (!currentUser || !doc) return null;

  const updateSlot = (idx: number, patch: Partial<typeof slots[0]>) =>
    setSlots((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="Weekly Availability"
        description="Configure your teleconsultation hours shown to patients."
        breadcrumbs={[{ label: 'Doctor Portal', href: '/doctor' }, { label: 'Availability' }]}
      />
      <Card>
        <CardContent className="p-5 space-y-3">
          {slots.map((slot, idx) => (
            <div key={slot.day} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E1EBED] bg-[#F6FAFB] p-3">
              <label className="flex items-center gap-2.5 text-sm font-medium text-[#122628] w-36">
                <input
                  type="checkbox"
                  checked={slot.enabled}
                  onChange={(e) => updateSlot(idx, { enabled: e.target.checked })}
                />
                {slot.day}
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="time"
                  value={slot.startTime}
                  disabled={!slot.enabled}
                  onChange={(e) => updateSlot(idx, { startTime: e.target.value })}
                  className="w-32"
                />
                <span className="text-xs text-[#667D80]">to</span>
                <Input
                  type="time"
                  value={slot.endTime}
                  disabled={!slot.enabled}
                  onChange={(e) => updateSlot(idx, { endTime: e.target.value })}
                  className="w-32"
                />
              </div>
            </div>
          ))}
          <div className="pt-2 flex justify-end">
            <Button onClick={() => { updateDoctorProfile(currentUser.id, { availability: slots }); toast.success('Availability saved'); }}>
              Save Schedule
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function DoctorHistoryPage() {
  const { currentUser, data } = useApp();
  if (!currentUser) return null;
  const completed = data.appointments.filter((a) => a.doctorId === currentUser.id && a.status === 'completed');

  return (
    <div>
      <PageHeader
        title="Consultation History"
        description="Archive of completed patient appointments."
        breadcrumbs={[{ label: 'Doctor Portal', href: '/doctor' }, { label: 'History' }]}
      />
      {completed.length === 0 ? (
        <EmptyState icon={Clock} title="No completed consultations yet" description="Completed visits will appear in this log." />
      ) : (
        <div className="space-y-3">
          {completed.map((apt) => (
            <Card key={apt.id}>
              <CardContent className="p-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm text-[#122628]">{apt.patientName}</p>
                  <p className="text-xs text-[#597073]">{formatDate(apt.scheduledDate)} · {apt.reason}</p>
                </div>
                <StatusBadge status={apt.status} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
