import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Building2,
  CheckCircle2,
  HandHeart,
  IndianRupee,
  MapPin,
  Plus,
  UserRound,
  Users,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, NativeSelect, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Badge } from '@/components/ui/card';
import { PageHeader, StatCard, StatusBadge } from '@/components/shared/Common';
import { HospitalsDirectoryView } from '@/pages/public/HospitalsPublicPage';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { FinancialAidRequest, FinancialAidStatus } from '@/types';

const STATUS_COLORS: Record<string, string> = {
  pending: '#E18F2E',
  under_review: '#2C72B8',
  approved: '#0E6A79',
  completed: '#148E99',
  rejected: '#DC3545',
};

export function NgoOverviewPage() {
  const { data } = useApp();
  const requests = data.financialAidRequests;
  const totalSanctioned = requests.reduce((sum, r) => sum + (r.sanctionedAmount || 0), 0);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    requests.forEach((r) => {
      counts[r.status] = (counts[r.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name: name.replace('_', ' '),
      value,
      color: STATUS_COLORS[name] || '#0E6A79',
    }));
  }, [requests]);

  const villageData = data.villages.map((v) => ({
    name: v.name,
    beneficiaries: v.registeredBeneficiaries,
    followUps: v.activeFollowUps,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="NGO & ASHA Overview"
        description="Coordinate financial aid applications, partner hospitals, and village-level follow-up."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Total Aid Apps" value={requests.length} icon={HandHeart} tone="green" />
        <StatCard label="Pending" value={requests.filter((r) => r.status === 'pending').length} icon={HandHeart} tone="amber" />
        <StatCard label="Approved" value={requests.filter((r) => r.status === 'approved').length} icon={CheckCircle2} tone="green" />
        <StatCard label="Completed" value={requests.filter((r) => r.status === 'completed').length} icon={CheckCircle2} tone="teal" />
        <StatCard label="Sanctioned" value={formatCurrency(totalSanctioned)} icon={IndianRupee} tone="teal" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader><CardTitle>Village Beneficiaries & Follow-ups (Sample)</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={villageData} margin={{ top: 10, right: 24, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} width={36} />
                <Tooltip />
                <Bar dataKey="beneficiaries" name="Beneficiaries" fill="#0E6A79" radius={[4, 4, 0, 0]} />
                <Bar dataKey="followUps" name="Active Follow-ups" fill="#E18F2E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader><CardTitle>Aid Application Breakdown</CardTitle></CardHeader>
          <CardContent className="h-72 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {statusData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-3 text-xs capitalize text-[#445B5E]">
              {statusData.map((s) => (
                <span key={s.name} className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.name} ({s.value})
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function NgoAidRequestsPage() {
  const { currentUser, data, updateFinancialAidRequest } = useApp();
  const toast = useToast();
  const [selected, setSelected] = useState<FinancialAidRequest | null>(null);
  const [status, setStatus] = useState<FinancialAidStatus>('under_review');
  const [sanctionedAmount, setSanctionedAmount] = useState('');
  const [hospitalId, setHospitalId] = useState('');
  const [remarks, setRemarks] = useState('');
  const [progressNote, setProgressNote] = useState('');

  const openReview = (req: FinancialAidRequest) => {
    setSelected(req);
    setStatus(req.status);
    setSanctionedAmount(req.sanctionedAmount?.toString() || '');
    setHospitalId(req.assignedHospitalId || '');
    setRemarks(req.remarks || '');
    setProgressNote('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const hosp = data.partnerHospitals.find((h) => h.id === hospitalId);
    updateFinancialAidRequest(selected.id, {
      status,
      sanctionedAmount: sanctionedAmount ? Number(sanctionedAmount) : undefined,
      assignedHospitalId: hosp?.id,
      assignedHospitalName: hosp?.name,
      assignedNgoId: currentUser?.id,
      assignedNgoName: currentUser?.fullName,
      remarks,
      progressNote: progressNote.trim() || `Status updated to ${status.replace('_', ' ')}.`,
    });
    toast.success('Application updated', `${selected.id} is now ${status.replace('_', ' ')}.`);
    setSelected(null);
  };

  return (
    <div>
      <PageHeader
        title="Financial Aid Requests"
        description="Review patient applications, sanction assistance, and assign partner hospitals."
        breadcrumbs={[{ label: 'NGO Portal', href: '/ngo' }, { label: 'Financial Aid Requests' }]}
      />

      <div className="rounded-xl border border-[#D8E4E6] bg-white shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E1EBED] bg-[#F6FAFB] text-left text-xs uppercase tracking-wider text-[#597073]">
              <th className="px-5 py-3">Case ID</th>
              <th className="px-5 py-3">Patient</th>
              <th className="px-5 py-3">Village</th>
              <th className="px-5 py-3">Requested</th>
              <th className="px-5 py-3">Sanctioned</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7EFF0]">
            {data.financialAidRequests.map((req) => (
              <tr key={req.id}>
                <td className="px-5 py-3.5 font-semibold text-[#122628]">{req.id}</td>
                <td className="px-5 py-3.5">
                  <p className="font-medium text-[#122628]">{req.patientName}</p>
                  <p className="text-xs text-[#667D80]">{formatDate(req.createdAt)}</p>
                </td>
                <td className="px-5 py-3.5">{req.village}, {req.district}</td>
                <td className="px-5 py-3.5 font-medium">{formatCurrency(req.requestedAmount)}</td>
                <td className="px-5 py-3.5 font-semibold text-[#0E6A79]">
                  {req.sanctionedAmount ? formatCurrency(req.sanctionedAmount) : '—'}
                </td>
                <td className="px-5 py-3.5"><StatusBadge status={req.status} /></td>
                <td className="px-5 py-3.5 text-right">
                  <Button size="sm" variant="outline" onClick={() => openReview(req)}>Review Case</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Review Aid Case — ${selected?.id || ''}`} maxWidth="lg">
        {selected && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="rounded-lg bg-[#F4F8F8] border border-[#E1EBED] p-3 text-xs space-y-1">
              <p><strong>Patient:</strong> {selected.patientName} ({selected.patientPhone}) · {selected.village}, {selected.district}</p>
              <p><strong>Medical Need:</strong> {selected.medicalProblem}</p>
              <p><strong>Financial Context:</strong> {selected.financialSituation}</p>
              <p><strong>Expense Breakdown:</strong> {selected.expenseBreakdown || '—'}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Status</Label>
                <NativeSelect value={status} onChange={(e) => setStatus(e.target.value as FinancialAidStatus)}>
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="completed">Completed</option>
                </NativeSelect>
              </div>
              <div className="space-y-1">
                <Label>Sanctioned Amount (₹)</Label>
                <Input type="number" min="0" value={sanctionedAmount} onChange={(e) => setSanctionedAmount(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Assign Partner Hospital</Label>
              <NativeSelect value={hospitalId} onChange={(e) => setHospitalId(e.target.value)}>
                <option value="">None assigned</option>
                {data.partnerHospitals.map((h) => (
                  <option key={h.id} value={h.id}>{h.name} ({h.type})</option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-1">
              <Label>Remarks</Label>
              <Textarea rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Add Progress Log Entry</Label>
              <Input value={progressNote} onChange={(e) => setProgressNote(e.target.value)} placeholder="e.g. Voucher issued via ASHA worker" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
              <Button type="submit">Update Case</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export function NgoBeneficiariesPage() {
  const { data } = useApp();
  const [villageFilter, setVillageFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const villages = Array.from(new Set(data.patients.map((p) => p.village)));
  const filtered = data.patients.filter((p) =>
    (villageFilter === 'all' || p.village === villageFilter) &&
    (statusFilter === 'all' || p.followUpStatus === statusFilter)
  );

  return (
    <div>
      <PageHeader
        title="Beneficiaries"
        description="Authorized village-wise beneficiary records and follow-up statuses."
        breadcrumbs={[{ label: 'NGO Portal', href: '/ngo' }, { label: 'Beneficiaries' }]}
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <NativeSelect className="w-48" value={villageFilter} onChange={(e) => setVillageFilter(e.target.value)}>
          <option value="all">All Villages</option>
          {villages.map((v) => <option key={v}>{v}</option>)}
        </NativeSelect>
        <NativeSelect className="w-52" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Follow-up Statuses</option>
          <option value="Stable">Stable</option>
          <option value="Needs Follow-up">Needs Follow-up</option>
          <option value="Under Active Care">Under Active Care</option>
          <option value="Priority">Priority</option>
        </NativeSelect>
      </div>
      <div className="rounded-xl border border-[#D8E4E6] bg-white shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E1EBED] bg-[#F6FAFB] text-left text-xs uppercase tracking-wider text-[#597073]">
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Village / District</th>
              <th className="px-5 py-3">State</th>
              <th className="px-5 py-3">Phone</th>
              <th className="px-5 py-3">Follow-up Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7EFF0]">
            {filtered.map((p) => (
              <tr key={p.userId}>
                <td className="px-5 py-3.5 font-semibold text-[#122628]">{p.fullName}</td>
                <td className="px-5 py-3.5">{p.village}, {p.district}</td>
                <td className="px-5 py-3.5">{p.state}</td>
                <td className="px-5 py-3.5">{p.phone}</td>
                <td className="px-5 py-3.5"><StatusBadge status={p.followUpStatus || 'Stable'} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function NgoAshaWorkersPage() {
  const { currentUser, data, addAshaWorker } = useApp();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [assignedVillage, setAssignedVillage] = useState('Pipili');
  const [district, setDistrict] = useState('Puri');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addAshaWorker({
      ngoId: currentUser?.id || 'usr_ngo_1',
      fullName: fullName.trim(),
      phone: phone.trim(),
      assignedVillage,
      district,
      state: 'Odisha',
      activeHouseholds: 0,
      pendingFollowUps: 0,
      status: 'active',
      joinedDate: new Date().toISOString().slice(0, 10),
    });
    toast.success('ASHA worker added', `${fullName} assigned to ${assignedVillage}.`);
    setOpen(false);
    setFullName('');
    setPhone('');
  };

  return (
    <div>
      <PageHeader
        title="ASHA Workers"
        description="Manage community health workers and their assigned village clusters."
        breadcrumbs={[{ label: 'NGO Portal', href: '/ngo' }, { label: 'ASHA Workers' }]}
        actions={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Add ASHA Worker</Button>}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.ashaWorkers.map((w) => (
          <Card key={w.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E6F3F5] text-[#0E6A79]">
                    <UserRound className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-[#122628]">{w.fullName}</h3>
                    <p className="text-xs text-[#597073]">{w.phone}</p>
                  </div>
                </div>
                <StatusBadge status={w.status} />
              </div>
              <div className="mt-4 pt-3 border-t border-[#E7EFF0] grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-[#667D80]">Assigned Village</p>
                  <p className="font-semibold text-[#122628]">{w.assignedVillage}</p>
                </div>
                <div>
                  <p className="text-[#667D80]">Pending Follow-ups</p>
                  <p className="font-semibold text-[#0E6A79]">{w.pendingFollowUps}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Register ASHA Worker">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="space-y-1.5"><Label>Full Name *</Label><Input required value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Phone *</Label><Input required value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Assigned Village</Label><Input value={assignedVillage} onChange={(e) => setAssignedVillage(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>District</Label><Input value={district} onChange={(e) => setDistrict(e.target.value)} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Add Worker</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function NgoVillagesPage() {
  const { data, assignAshaToVillage } = useApp();
  const toast = useToast();

  return (
    <div>
      <PageHeader
        title="Village Management"
        description="Assign ASHA workers to villages and monitor active follow-up loads."
        breadcrumbs={[{ label: 'NGO Portal', href: '/ngo' }, { label: 'Village Management' }]}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.villages.map((v) => (
          <Card key={v.id}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-[#122628] flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#0E6A79]" />
                    {v.name}
                  </h3>
                  <p className="text-xs text-[#597073]">{v.block} · {v.district}, {v.state}</p>
                </div>
                <Badge variant="teal">{v.registeredBeneficiaries} Beneficiaries</Badge>
              </div>
              <p className="text-xs text-[#445B5E]">Linked Facility: {v.primaryHealthCenter}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E7EFF0]">
                <span className="text-xs text-[#597073]">Assigned ASHA:</span>
                <NativeSelect
                  className="w-48 h-8 text-xs"
                  value={v.assignedAshaWorkerId || ''}
                  onChange={(e) => {
                    if (e.target.value) {
                      assignAshaToVillage(v.id, e.target.value);
                      toast.success('ASHA assigned', `Updated worker assignment for ${v.name}.`);
                    }
                  }}
                >
                  <option value="">Unassigned</option>
                  {data.ashaWorkers.map((w) => (
                    <option key={w.id} value={w.id}>{w.fullName}</option>
                  ))}
                </NativeSelect>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function NgoHospitalsPage() {
  return (
    <div>
      <PageHeader title="Partner Hospitals" description="Facilities available for financial aid referrals." />
      <HospitalsDirectoryView embedded />
    </div>
  );
}

export function NgoReportsPage() {
  const { data } = useApp();
  const totalRequested = data.financialAidRequests.reduce((s, r) => s + r.requestedAmount, 0);
  const totalSanctioned = data.financialAidRequests.reduce((s, r) => s + (r.sanctionedAmount || 0), 0);
  const chartData = data.financialAidRequests.map((r) => ({
    name: r.id,
    requested: r.requestedAmount,
    sanctioned: r.sanctionedAmount || 0,
  }));

  return (
    <div className="space-y-5">
      <PageHeader title="Progress Reports" description="Summary of financial assistance requests vs sanctioned support." />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Requested" value={formatCurrency(totalRequested)} icon={HandHeart} tone="amber" />
        <StatCard label="Total Sanctioned" value={formatCurrency(totalSanctioned)} icon={IndianRupee} tone="green" />
        <StatCard label="Covered Villages" value={data.villages.length} icon={Building2} tone="teal" />
      </div>
      <Card>
        <CardHeader><CardTitle>Requested vs Sanctioned Amount by Case</CardTitle></CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 24, left: 0, bottom: 5 }}>
              <XAxis dataKey="name" />
              <YAxis width={54} />
              <Tooltip />
              <Bar dataKey="requested" name="Requested (₹)" fill="#B0C8CC" radius={[4, 4, 0, 0]} />
              <Bar dataKey="sanctioned" name="Sanctioned (₹)" fill="#0E6A79" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
