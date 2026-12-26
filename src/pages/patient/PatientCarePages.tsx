import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  FolderOpen,
  HandHeart,
  MapPin,
  PhoneCall,
  Pill,
  Plus,
  Trash2,
  Upload,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, NativeSelect, Textarea } from '@/components/ui/input';
import { ConfirmDialog, Modal } from '@/components/ui/modal';
import { EmptyState, PageHeader, StatusBadge } from '@/components/shared/Common';
import { HospitalsDirectoryView } from '@/pages/public/HospitalsPublicPage';
import { printPrescription } from '@/services/prescriptionPrint';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { ReportCategory } from '@/types';

export function PatientAppointmentsPage() {
  const { currentUser, data, createAppointment, updateAppointmentStatus } = useApp();
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [cancelId, setCancelId] = useState<string | null>(null);

  const verifiedDoctors = data.doctors.filter((d) => d.verificationStatus === 'verified');
  const [doctorId, setDoctorId] = useState(verifiedDoctors[0]?.userId || '');
  const [scheduledDate, setScheduledDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [scheduledTime, setScheduledTime] = useState('10:30');
  const [mode, setMode] = useState<'video' | 'audio' | 'in_person'>('video');
  const [reason, setReason] = useState('');

  if (!currentUser) return null;
  const myAppointments = data.appointments.filter((a) => a.patientId === currentUser.id);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const doc = verifiedDoctors.find((d) => d.userId === doctorId);
    if (!doc || !reason.trim()) return;
    createAppointment({
      patientId: currentUser.id,
      patientName: currentUser.fullName,
      doctorId: doc.userId,
      doctorName: doc.fullName,
      doctorSpecialization: doc.specialization,
      scheduledDate,
      scheduledTime,
      mode,
      reason: reason.trim(),
      fee: doc.consultationFee,
    });
    toast.success('Appointment requested', `Awaiting confirmation from ${doc.fullName}.`);
    setModalOpen(false);
    setReason('');
  };

  return (
    <div>
      <PageHeader
        title="Appointments"
        description="Request appointments and track pending, confirmed, and completed visits."
        breadcrumbs={[{ label: 'Patient Portal', href: '/patient' }, { label: 'Appointments' }]}
        actions={<Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" />Request Appointment</Button>}
      />

      {myAppointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No appointments yet"
          description="Request a consultation slot with a verified doctor."
          action={<Button onClick={() => setModalOpen(true)}>Request Appointment</Button>}
        />
      ) : (
        <div className="rounded-xl border border-[#D8E4E6] bg-white shadow-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E1EBED] bg-[#F6FAFB] text-left text-xs uppercase tracking-wider text-[#597073]">
                <th className="px-5 py-3">Doctor</th>
                <th className="px-5 py-3">Date & Time</th>
                <th className="px-5 py-3">Mode</th>
                <th className="px-5 py-3">Reason</th>
                <th className="px-5 py-3">Fee</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7EFF0]">
              {myAppointments.map((apt) => (
                <tr key={apt.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#122628]">{apt.doctorName}</p>
                    <p className="text-xs text-[#667D80]">{apt.doctorSpecialization}</p>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    {formatDate(apt.scheduledDate)} · {apt.scheduledTime}
                  </td>
                  <td className="px-5 py-3.5 capitalize">{apt.mode.replace('_', ' ')}</td>
                  <td className="px-5 py-3.5 max-w-[220px] truncate">{apt.reason}</td>
                  <td className="px-5 py-3.5 font-medium">₹{apt.fee}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={apt.status} /></td>
                  <td className="px-5 py-3.5 text-right">
                    {(apt.status === 'pending' || apt.status === 'confirmed') ? (
                      <Button variant="ghost" size="sm" className="text-[#DC3545] hover:bg-[#FDECEC]" onClick={() => setCancelId(apt.id)}>
                        Cancel
                      </Button>
                    ) : (
                      <span className="text-xs text-[#809699]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Request an Appointment">
        <form onSubmit={handleBook} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Select Verified Doctor</Label>
            <NativeSelect value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              {verifiedDoctors.map((d) => (
                <option key={d.userId} value={d.userId}>
                  {d.fullName} — {d.specialization} (₹{d.consultationFee})
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input type="date" required value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Time</Label>
              <Input type="time" required value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Mode</Label>
              <NativeSelect value={mode} onChange={(e) => setMode(e.target.value as 'video' | 'audio' | 'in_person')}>
                <option value="video">Video</option>
                <option value="audio">Audio</option>
                <option value="in_person">In Person</option>
              </NativeSelect>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Reason for Visit *</Label>
            <Textarea required rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Brief reason for appointment" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Close</Button>
            <Button type="submit">Submit Request</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(cancelId)}
        onClose={() => setCancelId(null)}
        onConfirm={() => {
          if (cancelId) {
            updateAppointmentStatus(cancelId, 'cancelled', 'Cancelled by patient.');
            toast.info('Appointment cancelled');
          }
        }}
        title="Cancel appointment?"
        message="This will mark the appointment as cancelled and notify the doctor."
        confirmLabel="Yes, Cancel"
        destructive
      />
    </div>
  );
}

export function PatientPrescriptionsPage() {
  const { currentUser, data } = useApp();
  if (!currentUser) return null;
  const prescriptions = data.prescriptions.filter((p) => p.patientId === currentUser.id);

  return (
    <div>
      <PageHeader
        title="Digital Prescriptions"
        description="View and print/download digital prescriptions issued by your consulting doctors."
        breadcrumbs={[{ label: 'Patient Portal', href: '/patient' }, { label: 'Prescriptions' }]}
      />

      {prescriptions.length === 0 ? (
        <EmptyState icon={FileText} title="No prescriptions yet" description="Prescriptions issued by doctors after consultation will appear here." />
      ) : (
        <div className="space-y-5">
          {prescriptions.map((rx) => (
            <Card key={rx.id}>
              <CardHeader className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7EFF0] pb-4">
                <div>
                  <CardTitle>{rx.id} · {rx.doctorName}</CardTitle>
                  <p className="text-xs text-[#597073] mt-0.5">
                    {rx.doctorQualification} · Reg: {rx.doctorRegNumber} · Issued {formatDate(rx.issuedAt)}
                  </p>
                </div>
                <Button size="sm" onClick={() => printPrescription(rx)}>
                  <Download className="h-4 w-4" />
                  Print / Save PDF
                </Button>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="rounded-lg bg-[#F4F8F8] p-3 text-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#667D80] block">Clinical Assessment</span>
                  <p className="mt-1 text-[#122628]">{rx.clinicalAssessment}</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-[#E7F0F1] text-left text-xs uppercase text-[#3A5357]">
                        <th className="px-3 py-2">Medication</th>
                        <th className="px-3 py-2">Dosage</th>
                        <th className="px-3 py-2">Frequency</th>
                        <th className="px-3 py-2">Duration</th>
                        <th className="px-3 py-2">Instructions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7EFF0]">
                      {rx.medications.map((m, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2.5 font-semibold text-[#122628]">{m.name}</td>
                          <td className="px-3 py-2.5">{m.dosage}</td>
                          <td className="px-3 py-2.5">{m.frequency}</td>
                          <td className="px-3 py-2.5">{m.duration}</td>
                          <td className="px-3 py-2.5 text-[#445B5E]">{m.instructions}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {rx.generalAdvice && (
                  <p className="text-xs text-[#445B5E]">
                    <strong className="text-[#122628]">Advice:</strong> {rx.generalAdvice}
                  </p>
                )}
                {rx.followUpDate && (
                  <p className="text-xs text-[#0E6A79] font-medium">
                    Recommended Follow-up: {formatDate(rx.followUpDate)}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function PatientRemindersPage() {
  const { currentUser, data, addMedicineReminder, deleteMedicineReminder, toggleReminderTakenToday } = useApp();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [medicationName, setMedicationName] = useState('');
  const [dosage, setDosage] = useState('');
  const [timeOfDay, setTimeOfDay] = useState('08:00');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  if (!currentUser) return null;
  const reminders = data.medicineReminders.filter((r) => r.patientId === currentUser.id);
  const today = new Date().toISOString().slice(0, 10);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicationName.trim() || !dosage.trim()) return;
    addMedicineReminder({
      patientId: currentUser.id,
      medicationName: medicationName.trim(),
      dosage: dosage.trim(),
      timeOfDay,
      startDate,
      endDate,
      notes,
    });
    toast.success('Reminder added', `${medicationName} scheduled at ${timeOfDay}.`);
    setOpen(false);
    setMedicationName('');
    setDosage('');
    setNotes('');
  };

  return (
    <div>
      <PageHeader
        title="Medicine Reminders"
        description="Track daily medication schedules and mark doses as taken."
        breadcrumbs={[{ label: 'Patient Portal', href: '/patient' }, { label: 'Medicine Reminders' }]}
        actions={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Add Reminder</Button>}
      />

      {reminders.length === 0 ? (
        <EmptyState icon={Pill} title="No reminders yet" description="Add your prescribed medications to keep track of daily doses." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reminders.map((rem) => {
            const taken = rem.takenDates.includes(today);
            return (
              <Card key={rem.id} className={taken ? 'border-[#B3D9DF] bg-[#F6FAFB]' : ''}>
                <CardContent className="p-5 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold text-[#122628]">{rem.medicationName}</h3>
                      <span className="rounded bg-[#E6F3F5] px-2 py-0.5 text-xs font-semibold text-[#0B3F2B]">{rem.timeOfDay}</span>
                    </div>
                    <p className="text-xs text-[#445B5E] mt-1">{rem.dosage}{rem.notes ? ` · ${rem.notes}` : ''}</p>
                    <p className="text-[11px] text-[#667D80] mt-1">
                      {formatDate(rem.startDate)} → {formatDate(rem.endDate)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant={taken ? 'subtle' : 'outline'}
                      onClick={() => toggleReminderTakenToday(rem.id, today)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {taken ? 'Taken' : 'Mark Taken'}
                    </Button>
                    <button
                      type="button"
                      onClick={() => { deleteMedicineReminder(rem.id); toast.info('Reminder removed'); }}
                      className="text-xs text-[#7B9194] hover:text-[#DC3545] inline-flex items-center gap-1"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add Medicine Reminder">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Medication Name *</Label>
              <Input required value={medicationName} onChange={(e) => setMedicationName(e.target.value)} placeholder="e.g. Amlodipine" />
            </div>
            <div className="space-y-1.5">
              <Label>Dosage *</Label>
              <Input required value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder="e.g. 5 mg tablet" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Reminder Time</Label>
              <Input type="time" value={timeOfDay} onChange={(e) => setTimeOfDay(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Start Date</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>End Date</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="After breakfast, with water" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save Reminder</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function PatientReportsPage() {
  const { currentUser, data, uploadMedicalReport, deleteMedicalReport } = useApp();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ReportCategory>('Blood Test');
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');

  if (!currentUser) return null;
  const reports = data.medicalReports.filter((r) => r.patientId === currentUser.id);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (file && file.size > 10 * 1024 * 1024) {
      toast.error('File too large', 'Please upload PDF or image files under 10 MB.');
      return;
    }
    await uploadMedicalReport({
      patientId: currentUser.id,
      patientName: currentUser.fullName,
      title: title.trim(),
      category,
      file,
      notes,
    });
    toast.success('Report uploaded', 'Document saved securely to your medical reports.');
    setOpen(false);
    setTitle('');
    setFile(null);
    setNotes('');
  };

  return (
    <div>
      <PageHeader
        title="Medical Reports"
        description="Store blood tests, scans, and prescriptions safely. Access is restricted to you and authorized doctors."
        breadcrumbs={[{ label: 'Patient Portal', href: '/patient' }, { label: 'Medical Reports' }]}
        actions={<Button onClick={() => setOpen(true)}><Upload className="h-4 w-4" />Upload Report</Button>}
      />

      {reports.length === 0 ? (
        <EmptyState icon={FolderOpen} title="No reports uploaded" description="Upload lab reports or prescription scans to share securely during consultations." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reports.map((rep) => (
            <Card key={rep.id}>
              <CardContent className="p-5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-block rounded bg-[#E4F7F8] px-2 py-0.5 text-[11px] font-semibold text-[#0A525E]">
                    {rep.category}
                  </span>
                  <h3 className="mt-2 font-display text-sm font-bold text-[#122628] truncate">{rep.title}</h3>
                  <p className="text-xs text-[#597073] mt-0.5 truncate">
                    {rep.fileName} · {(rep.fileSizeBytes / 1024).toFixed(0)} KB · {formatDate(rep.uploadedAt)}
                  </p>
                  {rep.notes && <p className="text-xs text-[#445B5E] mt-2">{rep.notes}</p>}
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  {rep.storageUrl && (
                    <a
                      href={rep.storageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-[#0E6A79] hover:underline"
                    >
                      Open
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => { deleteMedicalReport(rep.id); toast.info('Report deleted'); }}
                    className="text-xs text-[#7B9194] hover:text-[#DC3545]"
                  >
                    Delete
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Upload Medical Report">
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Report Title *</Label>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Complete Blood Count (Dec 2026)" />
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <NativeSelect value={category} onChange={(e) => setCategory(e.target.value as ReportCategory)}>
              <option>Blood Test</option>
              <option>Prescription Scan</option>
              <option>Imaging</option>
              <option>Discharge Summary</option>
              <option>Other</option>
            </NativeSelect>
          </div>
          <div className="space-y-1.5">
            <Label>Select File (PDF, JPG, PNG — max 10 MB)</Label>
            <Input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </div>
          <div className="space-y-1.5">
            <Label>Notes (Optional)</Label>
            <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Upload Report</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function PatientHospitalsPage() {
  return (
    <div>
      <PageHeader
        title="Nearby Hospitals & Facilities"
        description="Locate hospitals, primary health centres, pharmacies, and blood banks."
        breadcrumbs={[{ label: 'Patient Portal', href: '/patient' }, { label: 'Nearby Hospitals' }]}
      />
      <HospitalsDirectoryView embedded />
    </div>
  );
}

export function PatientFinancialAidPage() {
  const { currentUser, data, submitFinancialAidRequest, getPatientProfile } = useApp();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [medicalProblem, setMedicalProblem] = useState('');
  const [financialSituation, setFinancialSituation] = useState('');
  const [expenseBreakdown, setExpenseBreakdown] = useState('');
  const [requestedAmount, setRequestedAmount] = useState('');
  const [docName, setDocName] = useState('');

  if (!currentUser) return null;
  const myApplications = data.financialAidRequests.filter((r) => r.patientId === currentUser.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const profile = getPatientProfile(currentUser.id);
    submitFinancialAidRequest({
      patientId: currentUser.id,
      patientName: currentUser.fullName,
      patientPhone: currentUser.phone,
      village: profile?.village || currentUser.villageOrCity,
      district: profile?.district || currentUser.district || '',
      state: profile?.state || currentUser.state,
      medicalProblem: medicalProblem.trim(),
      financialSituation: financialSituation.trim(),
      expenseBreakdown: expenseBreakdown.trim(),
      requestedAmount: Number(requestedAmount) || 0,
      supportingDocumentName: docName || undefined,
    });
    toast.success('Application submitted', 'Your financial assistance request is now pending NGO review.');
    setOpen(false);
    setMedicalProblem('');
    setFinancialSituation('');
    setExpenseBreakdown('');
    setRequestedAmount('');
    setDocName('');
  };

  return (
    <div>
      <PageHeader
        title="Financial Assistance"
        description="Apply for medical expense support coordinated with partner NGOs and charitable trusts."
        breadcrumbs={[{ label: 'Patient Portal', href: '/patient' }, { label: 'Financial Assistance' }]}
        actions={<Button onClick={() => setOpen(true)}><HandHeart className="h-4 w-4" />New Application</Button>}
      />

      {myApplications.length === 0 ? (
        <EmptyState icon={HandHeart} title="No applications submitted" description="Apply for diagnostic, medication, or referral expense support if needed." />
      ) : (
        <div className="space-y-4">
          {myApplications.map((app) => (
            <Card key={app.id}>
              <CardContent className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold text-[#122628]">{app.id}</h3>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="text-xs text-[#597073] mt-0.5">Submitted {formatDate(app.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#667D80]">Requested</p>
                    <p className="font-display text-lg font-bold text-[#122628]">{formatCurrency(app.requestedAmount)}</p>
                    {app.sanctionedAmount !== undefined && (
                      <p className="text-xs font-semibold text-[#0E6A79]">Sanctioned: {formatCurrency(app.sanctionedAmount)}</p>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-sm text-[#364F52]">{app.medicalProblem}</p>
                {app.remarks && (
                  <p className="mt-2 rounded-lg bg-[#EFF7F8] p-2.5 text-xs text-[#19453B]">
                    <strong>NGO Remarks:</strong> {app.remarks}
                  </p>
                )}
                {app.progressNotes.length > 0 && (
                  <div className="mt-3 border-t border-[#E7EFF0] pt-3 space-y-1.5">
                    {app.progressNotes.map((pn, i) => (
                      <p key={i} className="text-xs text-[#445B5E]">
                        <span className="font-semibold text-[#122628]">{formatDate(pn.date)}</span> — {pn.note}
                      </p>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Apply for Financial Assistance">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Medical Problem & Treatment Needed *</Label>
            <Textarea required rows={2} value={medicalProblem} onChange={(e) => setMedicalProblem(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Financial Situation *</Label>
            <Textarea required rows={2} value={financialSituation} onChange={(e) => setFinancialSituation(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Requested Amount (₹) *</Label>
              <Input type="number" min="100" required value={requestedAmount} onChange={(e) => setRequestedAmount(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Supporting Document (Optional)</Label>
              <Input type="file" onChange={(e) => setDocName(e.target.files?.[0]?.name || '')} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Estimated Expense Breakdown</Label>
            <Input value={expenseBreakdown} onChange={(e) => setExpenseBreakdown(e.target.value)} placeholder="Lab tests: ₹1,500 | Medicines: ₹1,200" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Submit Application</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function PatientEmergencyPage() {
  const { currentUser, getPatientProfile } = useApp();
  const toast = useToast();
  const [coords, setCoords] = useState<string | null>(null);
  const profile = currentUser ? getPatientProfile(currentUser.id) : undefined;

  const shareLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Location not supported', 'Your browser does not support geolocation.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const text = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
        setCoords(text);
        navigator.clipboard?.writeText(`https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`).catch(() => {});
        toast.success('Location copied', 'Google Maps coordinate link copied to clipboard.');
      },
      () => toast.error('Permission denied', 'Allow location access to copy your coordinates.')
    );
  };

  return (
    <div className="max-w-3xl space-y-5">
      <PageHeader
        title="Emergency SOS"
        description="Immediate helpline calling and emergency contact details."
        breadcrumbs={[{ label: 'Patient Portal', href: '/patient' }, { label: 'Emergency SOS' }]}
      />

      <div className="rounded-xl border border-[#F2C7CC] bg-[#FDF5F6] p-5 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-[#DC3545] shrink-0 mt-0.5" />
        <div className="text-sm text-[#6B2D35]">
          <p className="font-bold text-[#DC3545]">Important Notice</p>
          <p className="mt-1 leading-relaxed">
            MediLife provides direct phone dial links to emergency helplines only. This website <strong>does not</strong> automatically dispatch an ambulance or alert hospital emergency rooms. Always place a voice call to <strong>112</strong> or <strong>108</strong> directly.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a
          href="tel:112"
          className="flex items-center justify-between rounded-xl bg-[#DC3545] p-6 text-white hover:bg-[#B82534] transition-colors shadow-card"
        >
          <div>
            <p className="text-xs uppercase tracking-wider text-white/80 font-semibold">National Emergency</p>
            <p className="font-display text-3xl font-extrabold mt-1">112</p>
            <p className="text-xs text-white/90 mt-1">Tap to call directly</p>
          </div>
          <PhoneCall className="h-9 w-9 text-white/90" />
        </a>
        <a
          href="tel:108"
          className="flex items-center justify-between rounded-xl border-2 border-[#DC3545] bg-white p-6 text-[#DC3545] hover:bg-[#FDECEC] transition-colors shadow-card"
        >
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-[#A91F2E]">Ambulance Helpline</p>
            <p className="font-display text-3xl font-extrabold mt-1">108</p>
            <p className="text-xs text-[#6B2D35] mt-1">Tap to call ambulance service</p>
          </div>
          <PhoneCall className="h-9 w-9" />
        </a>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Saved Emergency Contact</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          {profile?.emergencyContact.phone ? (
            <>
              <div>
                <p className="font-semibold text-[#122628]">{profile.emergencyContact.name}</p>
                <p className="text-xs text-[#597073]">
                  {profile.emergencyContact.relationship} · {profile.emergencyContact.phone}
                </p>
              </div>
              <a
                href={`tel:${profile.emergencyContact.phone}`}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0E6A79] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B3F2B]"
              >
                <PhoneCall className="h-4 w-4" />
                Call Contact
              </a>
            </>
          ) : (
            <p className="text-sm text-[#597073]">No emergency contact saved yet. Update your Health Profile to add one.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-sm text-[#122628]">Share Current Location Link</p>
            <p className="text-xs text-[#597073]">
              {coords ? `Last copied coordinates: ${coords}` : 'Copies a Google Maps link of your device coordinates if supported.'}
            </p>
          </div>
          <Button variant="outline" onClick={shareLocation}>
            <MapPin className="h-4 w-4" />
            Copy Location Link
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function RoleSettingsPage({ roleLabel }: { roleLabel: string }) {
  const { currentUser, mode } = useApp();
  const toast = useToast();
  if (!currentUser) return null;

  return (
    <div className="max-w-2xl space-y-5">
      <PageHeader title="Settings" description={`Account and privacy preferences for your ${roleLabel}.`} />
      <Card>
        <CardHeader><CardTitle>Account Summary</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-[#E7EFF0]">
            <span className="text-[#667D80]">Full Name</span>
            <span className="font-medium text-[#122628]">{currentUser.fullName}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#E7EFF0]">
            <span className="text-[#667D80]">Email</span>
            <span className="font-medium text-[#122628]">{currentUser.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#E7EFF0]">
            <span className="text-[#667D80]">Role</span>
            <span className="font-medium capitalize text-[#122628]">{currentUser.role}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-[#667D80]">Backend Mode</span>
            <span className="font-medium text-[#0E6A79]">{mode === 'firebase' ? 'Live Firebase' : 'Interactive Demo Mode'}</span>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Privacy & Notifications</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-[#597073] leading-relaxed">
            Privacy notices on MediLife are designed with reference to India’s Digital Personal Data Protection Act, 2023. Password updates use Firebase Authentication when live credentials are configured.
          </p>
          <Button variant="outline" size="sm" onClick={() => toast.info('Preferences saved', 'Your notification settings are up to date.')}>
            Save Preferences
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
