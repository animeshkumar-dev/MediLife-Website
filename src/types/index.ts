export type UserRole = 'patient' | 'doctor' | 'ngo' | 'admin';

export type AccountStatus = 'active' | 'pending' | 'suspended';

export type DoctorVerificationStatus = 'pending' | 'verified' | 'rejected';

export type NgoApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  villageOrCity: string;
  state: string;
  district?: string;
  status: AccountStatus;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface PatientProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  bloodGroup?: string;
  heightCm?: number;
  weightKg?: number;
  existingDiseases: string[];
  allergies: string[];
  currentMedications: string[];
  emergencyContact: EmergencyContact;
  village: string;
  district: string;
  state: string;
  address: string;
  dpdpConsentGiven: boolean;
  dpdpConsentDate?: string;
  ashaWorkerId?: string;
  followUpStatus?: 'Stable' | 'Needs Follow-up' | 'Under Active Care' | 'Priority';
  updatedAt: string;
}

export interface DoctorAvailabilitySlot {
  day: string;
  startTime: string;
  endTime: string;
  enabled: boolean;
}

export interface DoctorProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  qualification: string;
  registrationNumber: string;
  registrationCouncil: string;
  specialization: string;
  experienceYears: number;
  consultationFee: number;
  languages: string[];
  bio: string;
  villageOrCity: string;
  state: string;
  verificationStatus: DoctorVerificationStatus;
  verificationNote?: string;
  availability: DoctorAvailabilitySlot[];
  isAcceptingRequests: boolean;
  clinicName?: string;
  updatedAt: string;
}

export interface NgoProfile {
  userId: string;
  organizationName: string;
  registrationNumber: string;
  registrationType: string;
  address: string;
  district: string;
  state: string;
  contactPerson: string;
  email: string;
  phone: string;
  focusAreas: string[];
  approvalStatus: NgoApprovalStatus;
  updatedAt: string;
}

export interface AshaWorker {
  id: string;
  ngoId: string;
  fullName: string;
  phone: string;
  email?: string;
  assignedVillage: string;
  district: string;
  state: string;
  activeHouseholds: number;
  pendingFollowUps: number;
  status: 'active' | 'on_leave' | 'inactive';
  joinedDate: string;
}

export interface VillageRecord {
  id: string;
  name: string;
  block: string;
  district: string;
  state: string;
  primaryHealthCenter: string;
  assignedAshaWorkerId?: string;
  assignedAshaWorkerName?: string;
  registeredBeneficiaries: number;
  activeFollowUps: number;
  lastVisitDate: string;
}

export type ConsultationRequestStatus = 'pending' | 'accepted' | 'rejected' | 'completed';

export interface ConsultationRequest {
  id: string;
  patientId: string;
  patientName: string;
  patientAge?: number;
  patientVillage: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  problemSummary: string;
  symptoms: string[];
  duration?: string;
  preferredDate?: string;
  attachedReportId?: string;
  attachedReportName?: string;
  /** Minimum-necessary privacy rule: full records require doctor acceptance + explicit patient consent */
  consentGrantedToDoctor: boolean;
  status: ConsultationRequestStatus;
  doctorNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  consultationRequestId?: string;
  status: 'active' | 'closed';
  lastMessage?: string;
  lastMessageAt?: string;
  unreadByPatient: number;
  unreadByDoctor: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  createdAt: string;
  read: boolean;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'rejected' | 'completed';

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  consultationRequestId?: string;
  scheduledDate: string;
  scheduledTime: string;
  mode: 'video' | 'audio' | 'in_person';
  reason: string;
  fee: number;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PrescriptionMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface Prescription {
  id: string;
  consultationRequestId?: string;
  patientId: string;
  patientName: string;
  patientAge?: number;
  patientVillage: string;
  doctorId: string;
  doctorName: string;
  doctorQualification: string;
  doctorRegNumber: string;
  doctorSpecialization: string;
  clinicalAssessment: string;
  medications: PrescriptionMedication[];
  generalAdvice: string;
  followUpDate?: string;
  issuedAt: string;
}

export interface MedicineReminder {
  id: string;
  patientId: string;
  medicationName: string;
  dosage: string;
  timeOfDay: string; // HH:mm
  startDate: string;
  endDate: string;
  notes?: string;
  takenDates: string[]; // ISO YYYY-MM-DD
  createdAt: string;
}

export type ReportCategory = 'Blood Test' | 'Prescription Scan' | 'Imaging' | 'Discharge Summary' | 'Other';

export interface MedicalReport {
  id: string;
  patientId: string;
  patientName: string;
  title: string;
  category: ReportCategory;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  storageUrl?: string;
  notes?: string;
  sharedWithDoctorIds: string[];
  uploadedAt: string;
}

export type FinancialAidStatus = 'pending' | 'under_review' | 'approved' | 'rejected' | 'completed';

export interface FinancialAidRequest {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  village: string;
  district: string;
  state: string;
  medicalProblem: string;
  financialSituation: string;
  expenseBreakdown: string;
  requestedAmount: number;
  sanctionedAmount?: number;
  supportingDocumentName?: string;
  supportingDocumentUrl?: string;
  assignedNgoId?: string;
  assignedNgoName?: string;
  assignedHospitalId?: string;
  assignedHospitalName?: string;
  remarks?: string;
  progressNotes: { date: string; note: string; author: string }[];
  status: FinancialAidStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerHospital {
  id: string;
  name: string;
  type: 'Hospital' | 'PHC / Clinic' | 'Pharmacy' | 'Blood Bank';
  address: string;
  district: string;
  state: string;
  phone: string;
  emergencyAvailable: boolean;
  specialties: string[];
  isPartnerNgo: boolean;
  notes?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'consultation' | 'appointment' | 'prescription' | 'financial_aid' | 'verification' | 'system';
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface ReportedAccount {
  id: string;
  reportedUserId: string;
  reportedUserName: string;
  reportedUserRole: UserRole;
  reporterName: string;
  reason: string;
  details: string;
  status: 'open' | 'reviewed' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface PlatformSettings {
  allowNewDoctorRegistrations: boolean;
  allowNewNgoRegistrations: boolean;
  requireConsentBeforeRecordAccess: boolean;
  maintenanceNotice: string;
  supportEmail: string;
  supportPhone: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface DemoDatabase {
  users: UserAccount[];
  patients: PatientProfile[];
  doctors: DoctorProfile[];
  ngos: NgoProfile[];
  ashaWorkers: AshaWorker[];
  villages: VillageRecord[];
  consultationRequests: ConsultationRequest[];
  conversations: Conversation[];
  messages: ChatMessage[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  medicineReminders: MedicineReminder[];
  medicalReports: MedicalReport[];
  financialAidRequests: FinancialAidRequest[];
  partnerHospitals: PartnerHospital[];
  notifications: NotificationItem[];
  reportedAccounts: ReportedAccount[];
  contactSubmissions: ContactSubmission[];
  platformSettings: PlatformSettings;
}
