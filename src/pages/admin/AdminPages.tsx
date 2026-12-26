import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import {
  AlertTriangle,
  Building2,
  ClipboardList,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { PageHeader, StatCard, StatusBadge } from '@/components/shared/Common';
import { formatDate } from '@/lib/utils';

export function AdminOverviewPage() {
  const { data } = useApp();
  const pendingDocs = data.doctors.filter((d) => d.verificationStatus === 'pending').length;
  const pendingNgos = data.ngos.filter((n) => n.approvalStatus === 'pending').length;

  const roleChart = [
    { role: 'Patients', count: data.users.filter((u) => u.role === 'patient').length },
    { role: 'Doctors', count: data.users.filter((u) => u.role === 'doctor').length },
    { role: 'NGOs', count: data.users.filter((u) => u.role === 'ngo').length },
    { role: 'Admins', count: data.users.filter((u) => u.role === 'admin').length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Administration"
        description="Manage accounts, verify doctors, approve NGOs, and monitor platform activity."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={data.users.length} icon={Users} tone="green" />
        <StatCard label="Pending Doctors" value={pendingDocs} icon={ShieldCheck} tone="amber" />
        <StatCard label="Pending NGOs" value={pendingNgos} icon={Building2} tone="teal" />
        <StatCard label="Consultations" value={data.consultationRequests.length} icon={ClipboardList} tone="green" />
      </div>

      <Card>
        <CardHeader><CardTitle>Registered Accounts by Role</CardTitle></CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={roleChart} margin={{ top: 10, right: 24, left: 0, bottom: 5 }}>
              <XAxis dataKey="role" />
              <YAxis allowDecimals={false} width={36} />
              <Tooltip />
              <Bar dataKey="count" fill="#0E6A79" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminUsersPage() {
  const { data, updateUserAccountStatus } = useApp();
  const toast = useToast();

  return (
    <div>
      <PageHeader
        title="Manage Users"
        description="Review registered accounts across all roles. Admin accounts cannot be self-assigned."
      />
      <div className="rounded-xl border border-[#D8E4E6] bg-white shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E1EBED] bg-[#F6FAFB] text-left text-xs uppercase tracking-wider text-[#597073]">
              <th className="px-5 py-3">User</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Location</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7EFF0]">
            {data.users.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#122628]">{u.fullName}</p>
                  <p className="text-xs text-[#667D80]">{u.email}</p>
                </td>
                <td className="px-5 py-3.5 capitalize">{u.role}</td>
                <td className="px-5 py-3.5">{u.villageOrCity}, {u.state}</td>
                <td className="px-5 py-3.5"><StatusBadge status={u.status} /></td>
                <td className="px-5 py-3.5 text-right">
                  {u.role !== 'admin' && (
                    u.status === 'suspended' ? (
                      <Button size="sm" variant="subtle" onClick={() => { updateUserAccountStatus(u.id, 'active'); toast.success('Account reactivated'); }}>
                        Reactivate
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" className="text-[#DC3545]" onClick={() => { updateUserAccountStatus(u.id, 'suspended'); toast.info('Account suspended'); }}>
                        Suspend
                      </Button>
                    )
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminDoctorVerificationPage() {
  const { data, verifyDoctor } = useApp();
  const toast = useToast();

  return (
    <div>
      <PageHeader
        title="Doctor Verification Queue"
        description="Only verified doctors appear in patient discovery searches."
      />
      <div className="space-y-4">
        {data.doctors.map((doc) => (
          <Card key={doc.userId}>
            <CardContent className="p-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-bold text-[#122628]">{doc.fullName}</h3>
                  <StatusBadge status={doc.verificationStatus} />
                </div>
                <p className="text-xs text-[#0E6A79] font-medium mt-0.5">{doc.specialization} · {doc.qualification}</p>
                <p className="text-xs text-[#597073] mt-1">
                  Reg. No: <strong>{doc.registrationNumber}</strong> ({doc.registrationCouncil}) · {doc.experienceYears} yrs exp · Fee: ₹{doc.consultationFee}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {doc.verificationStatus !== 'verified' && (
                  <Button
                    size="sm"
                    onClick={() => {
                      verifyDoctor(doc.userId, 'verified', 'Verified by platform administrator.');
                      toast.success('Doctor verified', `${doc.fullName} is now visible in patient searches.`);
                    }}
                  >
                    Approve & Verify
                  </Button>
                )}
                {doc.verificationStatus !== 'rejected' && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-[#DC3545]"
                    onClick={() => {
                      verifyDoctor(doc.userId, 'rejected', 'Additional documentation required.');
                      toast.info('Doctor verification rejected');
                    }}
                  >
                    Reject
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminNgoApprovalsPage() {
  const { data, approveNgo } = useApp();
  const toast = useToast();

  return (
    <div>
      <PageHeader title="NGO Approvals" description="Verify NGO registrations before granting beneficiary coordination access." />
      <div className="space-y-4">
        {data.ngos.map((ngo) => (
          <Card key={ngo.userId}>
            <CardContent className="p-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-base font-bold text-[#122628]">{ngo.organizationName}</h3>
                  <StatusBadge status={ngo.approvalStatus} />
                </div>
                <p className="text-xs text-[#597073] mt-1">
                  Reg: {ngo.registrationNumber} · Contact: {ngo.contactPerson} ({ngo.phone})
                </p>
                <p className="text-xs text-[#445B5E] mt-0.5">{ngo.address}, {ngo.state}</p>
              </div>
              <div className="flex items-center gap-2">
                {ngo.approvalStatus !== 'approved' && (
                  <Button size="sm" onClick={() => { approveNgo(ngo.userId, 'approved'); toast.success('NGO approved'); }}>
                    Approve
                  </Button>
                )}
                {ngo.approvalStatus !== 'rejected' && (
                  <Button size="sm" variant="outline" className="text-[#DC3545]" onClick={() => { approveNgo(ngo.userId, 'rejected'); toast.info('NGO rejected'); }}>
                    Reject
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminConsultationsMonitorPage() {
  const { data } = useApp();
  return (
    <div>
      <PageHeader title="Consultations Monitor" description="Metadata overview of consultation requests (private clinical contents remain restricted)." />
      <div className="rounded-xl border border-[#D8E4E6] bg-white shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E1EBED] bg-[#F6FAFB] text-left text-xs uppercase tracking-wider text-[#597073]">
              <th className="px-5 py-3">Request ID</th>
              <th className="px-5 py-3">Doctor</th>
              <th className="px-5 py-3">Village</th>
              <th className="px-5 py-3">Consent</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7EFF0]">
            {data.consultationRequests.map((r) => (
              <tr key={r.id}>
                <td className="px-5 py-3.5 font-medium">{r.id}</td>
                <td className="px-5 py-3.5">{r.doctorName}</td>
                <td className="px-5 py-3.5">{r.patientVillage}</td>
                <td className="px-5 py-3.5">{r.consentGrantedToDoctor ? 'Granted' : 'Minimal'}</td>
                <td className="px-5 py-3.5">{formatDate(r.createdAt)}</td>
                <td className="px-5 py-3.5"><StatusBadge status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminReportsModerationPage() {
  const { data, updateReportStatus } = useApp();
  const toast = useToast();
  return (
    <div>
      <PageHeader title="Reported Accounts & Review Flags" description="Review flagged registrations or user reports." />
      <div className="space-y-4">
        {data.reportedAccounts.map((rep) => (
          <Card key={rep.id}>
            <CardContent className="p-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-[#A4540A]" />
                  <h3 className="font-semibold text-[#122628]">{rep.reportedUserName} ({rep.reportedUserRole})</h3>
                  <StatusBadge status={rep.status} />
                </div>
                <p className="text-xs text-[#597073] mt-1">Reason: <strong>{rep.reason}</strong> · Flagged by {rep.reporterName}</p>
                <p className="text-xs text-[#445B5E] mt-1">{rep.details}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="subtle" onClick={() => { updateReportStatus(rep.id, 'resolved'); toast.success('Marked resolved'); }}>
                  Resolve
                </Button>
                <Button size="sm" variant="outline" onClick={() => { updateReportStatus(rep.id, 'dismissed'); toast.info('Report dismissed'); }}>
                  Dismiss
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const { data, updatePlatformSettings } = useApp();
  const toast = useToast();
  const [supportEmail, setSupportEmail] = useState(data.platformSettings.supportEmail);
  const [supportPhone, setSupportPhone] = useState(data.platformSettings.supportPhone);
  const [requireConsent, setRequireConsent] = useState(data.platformSettings.requireConsentBeforeRecordAccess);

  return (
    <div className="max-w-2xl">
      <PageHeader title="Platform Settings" description="Global configuration for MediLife onboarding and consent enforcement." />
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="space-y-1.5">
            <Label>Support Email</Label>
            <Input value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Support Helpline</Label>
            <Input value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#122628]">
            <input type="checkbox" checked={requireConsent} onChange={(e) => setRequireConsent(e.target.checked)} />
            Require explicit patient consent before doctors access full records
          </label>
          <Button onClick={() => { updatePlatformSettings({ supportEmail, supportPhone, requireConsentBeforeRecordAccess: requireConsent }); toast.success('Platform settings updated'); }}>
            Save Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
