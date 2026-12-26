import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  addDoc,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, db, storage, isFirebaseConfigured } from '@/config/firebase';
import { DEMO_ACCOUNTS, INITIAL_DEMO_DB } from '@/data/demoData';
import { generateId, sanitizeFilename } from '@/lib/utils';
import type {
  Appointment,
  AppointmentStatus,
  AshaWorker,
  ChatMessage,
  ConsultationRequest,
  ContactSubmission,
  DemoDatabase,
  DoctorProfile,
  DoctorVerificationStatus,
  FinancialAidRequest,
  FinancialAidStatus,
  MedicalReport,
  MedicineReminder,
  NgoApprovalStatus,
  NgoProfile,
  PatientProfile,
  PlatformSettings,
  Prescription,
  ReportedAccount,
  UserAccount,
  UserRole,
  VillageRecord,
} from '@/types';

const DEMO_SESSION_KEY = 'medilife_demo_active_uid_v1';

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  villageOrCity: string;
  district?: string;
  state: string;
  role: Exclude<UserRole, 'admin'>;
  // Doctor fields
  qualification?: string;
  registrationNumber?: string;
  registrationCouncil?: string;
  specialization?: string;
  experienceYears?: number;
  consultationFee?: number;
  languages?: string[];
  // NGO fields
  organizationName?: string;
  ngoRegistrationDetails?: string;
  organizationAddress?: string;
  contactPerson?: string;
  // Consent
  dpdpConsentGiven?: boolean;
}

interface AppContextValue {
  mode: 'firebase' | 'demo';
  authLoading: boolean;
  currentUser: UserAccount | null;
  data: DemoDatabase;

  // Auth
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string; user?: UserAccount }>;
  loginDemoRole: (role: UserRole) => Promise<UserAccount | null>;
  register: (payload: RegisterPayload) => Promise<{ ok: boolean; error?: string; user?: UserAccount }>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  resetDemoData: () => void;

  // Patient Profile
  updatePatientProfile: (patientId: string, patch: Partial<PatientProfile>) => void;

  // Doctor Profile & Availability
  updateDoctorProfile: (doctorId: string, patch: Partial<DoctorProfile>) => void;

  // Consultation Requests
  createConsultationRequest: (req: Omit<ConsultationRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => ConsultationRequest;
  updateConsultationStatus: (id: string, status: ConsultationRequest['status'], doctorNote?: string) => void;
  toggleConsultationConsent: (id: string, consent: boolean) => void;

  // Messaging
  ensureConversation: (patientId: string, patientName: string, doctorId: string, doctorName: string, consultationRequestId?: string) => string;
  sendMessage: (conversationId: string, text: string) => void;
  markConversationRead: (conversationId: string, role: 'patient' | 'doctor') => void;

  // Appointments
  createAppointment: (apt: Omit<Appointment, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => Appointment;
  updateAppointmentStatus: (id: string, status: AppointmentStatus, notes?: string) => void;

  // Prescriptions
  createPrescription: (rx: Omit<Prescription, 'id' | 'issuedAt'>) => Prescription;

  // Medicine Reminders
  addMedicineReminder: (rem: Omit<MedicineReminder, 'id' | 'takenDates' | 'createdAt'>) => void;
  updateMedicineReminder: (id: string, patch: Partial<MedicineReminder>) => void;
  deleteMedicineReminder: (id: string) => void;
  toggleReminderTakenToday: (id: string, dateIso: string) => void;

  // Medical Reports
  uploadMedicalReport: (input: {
    patientId: string;
    patientName: string;
    title: string;
    category: MedicalReport['category'];
    file: File | null;
    notes?: string;
    sharedWithDoctorIds?: string[];
  }) => Promise<MedicalReport>;
  deleteMedicalReport: (id: string) => void;
  toggleReportShare: (reportId: string, doctorId: string) => void;

  // Financial Aid
  submitFinancialAidRequest: (req: Omit<FinancialAidRequest, 'id' | 'status' | 'progressNotes' | 'createdAt' | 'updatedAt'>) => FinancialAidRequest;
  updateFinancialAidRequest: (
    id: string,
    patch: {
      status?: FinancialAidStatus;
      sanctionedAmount?: number;
      remarks?: string;
      assignedHospitalId?: string;
      assignedHospitalName?: string;
      assignedNgoId?: string;
      assignedNgoName?: string;
      progressNote?: string;
    }
  ) => void;

  // NGO / ASHA / Villages
  addAshaWorker: (worker: Omit<AshaWorker, 'id'>) => void;
  updateAshaWorker: (id: string, patch: Partial<AshaWorker>) => void;
  addVillage: (village: Omit<VillageRecord, 'id'>) => void;
  assignAshaToVillage: (villageId: string, ashaId: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;

  // Admin
  verifyDoctor: (doctorId: string, status: DoctorVerificationStatus, note?: string) => void;
  approveNgo: (ngoId: string, status: NgoApprovalStatus) => void;
  updateUserAccountStatus: (userId: string, status: UserAccount['status']) => void;
  updateReportStatus: (reportId: string, status: ReportedAccount['status']) => void;
  updatePlatformSettings: (patch: Partial<PlatformSettings>) => void;

  // Contact form
  submitContactForm: (entry: Omit<ContactSubmission, 'id' | 'createdAt'>) => void;

  // Helpers
  getPatientProfile: (userId: string) => PatientProfile | undefined;
  getDoctorProfile: (userId: string) => DoctorProfile | undefined;
  getNgoProfile: (userId: string) => NgoProfile | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

function deepCloneDemo(): DemoDatabase {
  return JSON.parse(JSON.stringify(INITIAL_DEMO_DB)) as DemoDatabase;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const mode: 'firebase' | 'demo' = isFirebaseConfigured ? 'firebase' : 'demo';
  const [data, setData] = useState<DemoDatabase>(() => deepCloneDemo());
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  // Demo-only password map held in memory (never written to localStorage)
  const [demoPasswords, setDemoPasswords] = useState<Record<string, string>>(() => ({
    [DEMO_ACCOUNTS.patient.email]: DEMO_ACCOUNTS.patient.password,
    [DEMO_ACCOUNTS.doctor.email]: DEMO_ACCOUNTS.doctor.password,
    [DEMO_ACCOUNTS.ngo.email]: DEMO_ACCOUNTS.ngo.password,
    [DEMO_ACCOUNTS.admin.email]: DEMO_ACCOUNTS.admin.password,
    'sunita.devi@demo.medilife.in': 'DemoUser@2026',
    'mahesh.yadav@demo.medilife.in': 'DemoUser@2026',
    'dr.meera.kulkarni@demo.medilife.in': 'DemoUser@2026',
    'dr.rajesh.mohanty@demo.medilife.in': 'DemoUser@2026',
    'dr.ananya.sen@demo.medilife.in': 'DemoUser@2026',
  }));

  // Initialize auth state
  useEffect(() => {
    if (mode === 'firebase' && auth && db) {
      const firestore = db;
      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (!fbUser) {
          setCurrentUser(null);
          setAuthLoading(false);
          return;
        }
        try {
          const snap = await getDoc(doc(firestore, 'users', fbUser.uid));
          if (snap.exists()) {
            const profile = snap.data() as UserAccount;
            setCurrentUser(profile);
          } else {
            setCurrentUser(null);
          }
          // Hydrate core collections if available
          const [docSnap, patSnap, ngoSnap, hospSnap] = await Promise.allSettled([
            getDocs(collection(firestore, 'doctors')),
            getDocs(collection(firestore, 'patients')),
            getDocs(collection(firestore, 'ngos')),
            getDocs(collection(firestore, 'partner_hospitals')),
          ]);
          setData((prev) => ({
            ...prev,
            doctors: docSnap.status === 'fulfilled' && !docSnap.value.empty
              ? docSnap.value.docs.map((d) => d.data() as DoctorProfile)
              : prev.doctors,
            patients: patSnap.status === 'fulfilled' && !patSnap.value.empty
              ? patSnap.value.docs.map((d) => d.data() as PatientProfile)
              : prev.patients,
            ngos: ngoSnap.status === 'fulfilled' && !ngoSnap.value.empty
              ? ngoSnap.value.docs.map((d) => d.data() as NgoProfile)
              : prev.ngos,
            partnerHospitals: hospSnap.status === 'fulfilled' && !hospSnap.value.empty
              ? hospSnap.value.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DemoDatabase['partnerHospitals'][0], 'id'>) }))
              : prev.partnerHospitals,
          }));
        } catch (err) {
          console.error('Failed to load user profile:', err);
        } finally {
          setAuthLoading(false);
        }
      });
      return () => unsub();
    } else {
      // Demo mode: restore active session UID from sessionStorage (no secrets stored)
      try {
        const savedUid = sessionStorage.getItem(DEMO_SESSION_KEY);
        if (savedUid) {
          const found = INITIAL_DEMO_DB.users.find((u) => u.id === savedUid);
          if (found) setCurrentUser(found);
        }
      } catch {
        // ignore storage errors
      }
      setAuthLoading(false);
    }
  }, [mode]);

  const pushNotification = useCallback(
    (userId: string, title: string, message: string, type: DemoDatabase['notifications'][0]['type'], link?: string) => {
      setData((prev) => ({
        ...prev,
        notifications: [
          {
            id: generateId('notif'),
            userId,
            title,
            message,
            type,
            read: false,
            link,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
    },
    []
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (mode === 'firebase' && auth && db) {
        try {
          const cred = await signInWithEmailAndPassword(auth, normalized, password);
          const snap = await getDoc(doc(db, 'users', cred.user.uid));
          if (!snap.exists()) {
            return { ok: false, error: 'Account profile not found. Please contact support.' };
          }
          const user = snap.data() as UserAccount;
          if (user.status === 'suspended') {
            await firebaseSignOut(auth);
            return { ok: false, error: 'This account has been suspended by an administrator.' };
          }
          setCurrentUser(user);
          return { ok: true, user };
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Unable to sign in.';
          return { ok: false, error: msg.replace('Firebase: ', '') };
        }
      }

      const found = data.users.find((u) => u.email.toLowerCase() === normalized);
      if (!found) {
        return { ok: false, error: 'No account found with this email in the current session.' };
      }
      const expected = demoPasswords[normalized];
      if (!expected || expected !== password) {
        return { ok: false, error: 'Incorrect password. Use the demo credentials shown below or your registered password.' };
      }
      if (found.status === 'suspended') {
        return { ok: false, error: 'This account is suspended by an administrator.' };
      }
      setCurrentUser(found);
      try {
        sessionStorage.setItem(DEMO_SESSION_KEY, found.id);
      } catch {
        // ignore
      }
      return { ok: true, user: found };
    },
    [mode, data.users, demoPasswords]
  );

  const loginDemoRole = useCallback(
    async (role: UserRole) => {
      if (mode === 'firebase') return null;
      const acct = DEMO_ACCOUNTS[role];
      const found = data.users.find((u) => u.email.toLowerCase() === acct.email.toLowerCase());
      if (found) {
        setCurrentUser(found);
        try {
          sessionStorage.setItem(DEMO_SESSION_KEY, found.id);
        } catch {
          // ignore
        }
        return found;
      }
      return null;
    },
    [mode, data.users]
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const normalized = payload.email.trim().toLowerCase();
      // Security: never permit self-assigned admin role
      if ((payload.role as string) === 'admin') {
        return { ok: false, error: 'Administrator accounts cannot be self-registered.' };
      }

      const now = new Date().toISOString();
      let newUid = generateId(`usr_${payload.role}`);

      if (mode === 'firebase' && auth && db) {
        try {
          const cred = await createUserWithEmailAndPassword(auth, normalized, payload.password);
          newUid = cred.user.uid;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Registration failed.';
          return { ok: false, error: msg.replace('Firebase: ', '') };
        }
      } else {
        if (data.users.some((u) => u.email.toLowerCase() === normalized)) {
          return { ok: false, error: 'An account with this email already exists.' };
        }
      }

      const userAccount: UserAccount = {
        id: newUid,
        fullName: payload.fullName.trim(),
        email: normalized,
        phone: payload.phone.trim(),
        role: payload.role,
        villageOrCity: payload.villageOrCity.trim(),
        district: payload.district?.trim() || '',
        state: payload.state.trim(),
        // New doctors and NGOs start as pending until administrator review
        status: payload.role === 'patient' ? 'active' : 'pending',
        createdAt: now,
        updatedAt: now,
      };

      let patientProfile: PatientProfile | null = null;
      let doctorProfile: DoctorProfile | null = null;
      let ngoProfile: NgoProfile | null = null;

      if (payload.role === 'patient') {
        patientProfile = {
          userId: newUid,
          fullName: userAccount.fullName,
          email: userAccount.email,
          phone: userAccount.phone,
          existingDiseases: [],
          allergies: [],
          currentMedications: [],
          emergencyContact: { name: '', relationship: '', phone: '' },
          village: userAccount.villageOrCity,
          district: userAccount.district || '',
          state: userAccount.state,
          address: '',
          dpdpConsentGiven: Boolean(payload.dpdpConsentGiven),
          dpdpConsentDate: payload.dpdpConsentGiven ? now : undefined,
          followUpStatus: 'Stable',
          updatedAt: now,
        };
      } else if (payload.role === 'doctor') {
        doctorProfile = {
          userId: newUid,
          fullName: userAccount.fullName.startsWith('Dr.') ? userAccount.fullName : `Dr. ${userAccount.fullName}`,
          email: userAccount.email,
          phone: userAccount.phone,
          qualification: payload.qualification || 'MBBS',
          registrationNumber: payload.registrationNumber || '',
          registrationCouncil: payload.registrationCouncil || 'State Medical Council',
          specialization: payload.specialization || 'General Medicine',
          experienceYears: Number(payload.experienceYears || 0),
          consultationFee: Number(payload.consultationFee || 150),
          languages: payload.languages?.length ? payload.languages : ['English', 'Hindi'],
          bio: '',
          villageOrCity: userAccount.villageOrCity,
          state: userAccount.state,
          verificationStatus: 'pending',
          verificationNote: 'Pending administrator verification of medical credentials.',
          isAcceptingRequests: true,
          availability: [
            { day: 'Monday', startTime: '09:00', endTime: '13:00', enabled: true },
            { day: 'Tuesday', startTime: '09:00', endTime: '13:00', enabled: true },
            { day: 'Wednesday', startTime: '09:00', endTime: '13:00', enabled: true },
            { day: 'Thursday', startTime: '09:00', endTime: '13:00', enabled: true },
            { day: 'Friday', startTime: '09:00', endTime: '13:00', enabled: true },
            { day: 'Saturday', startTime: '10:00', endTime: '13:00', enabled: false },
            { day: 'Sunday', startTime: '10:00', endTime: '12:00', enabled: false },
          ],
          updatedAt: now,
        };
        userAccount.fullName = doctorProfile.fullName;
      } else if (payload.role === 'ngo') {
        ngoProfile = {
          userId: newUid,
          organizationName: payload.organizationName || userAccount.fullName,
          registrationNumber: payload.ngoRegistrationDetails || '',
          registrationType: 'Registered NGO / Trust',
          address: payload.organizationAddress || userAccount.villageOrCity,
          district: userAccount.district || '',
          state: userAccount.state,
          contactPerson: payload.contactPerson || userAccount.fullName,
          email: userAccount.email,
          phone: userAccount.phone,
          focusAreas: ['Rural Healthcare Support'],
          approvalStatus: 'pending',
          updatedAt: now,
        };
        userAccount.fullName = ngoProfile.organizationName;
      }

      if (mode === 'firebase' && db) {
        await setDoc(doc(db, 'users', newUid), userAccount);
        if (patientProfile) await setDoc(doc(db, 'patients', newUid), patientProfile);
        if (doctorProfile) await setDoc(doc(db, 'doctors', newUid), doctorProfile);
        if (ngoProfile) await setDoc(doc(db, 'ngos', newUid), ngoProfile);
      } else {
        setDemoPasswords((prev) => ({ ...prev, [normalized]: payload.password }));
      }

      setData((prev) => ({
        ...prev,
        users: [userAccount, ...prev.users],
        patients: patientProfile ? [patientProfile, ...prev.patients] : prev.patients,
        doctors: doctorProfile ? [doctorProfile, ...prev.doctors] : prev.doctors,
        ngos: ngoProfile ? [ngoProfile, ...prev.ngos] : prev.ngos,
      }));

      if (payload.role === 'doctor') {
        pushNotification(
          'usr_admin_1',
          'New doctor awaiting verification',
          `${userAccount.fullName} (${doctorProfile?.specialization}) submitted credentials for review.`,
          'verification',
          '/admin/doctors'
        );
      } else if (payload.role === 'ngo') {
        pushNotification(
          'usr_admin_1',
          'New NGO awaiting approval',
          `${userAccount.fullName} requested partner approval.`,
          'verification',
          '/admin/ngos'
        );
      }

      setCurrentUser(userAccount);
      try {
        sessionStorage.setItem(DEMO_SESSION_KEY, userAccount.id);
      } catch {
        // ignore
      }
      return { ok: true, user: userAccount };
    },
    [mode, data.users, pushNotification]
  );

  const logout = useCallback(async () => {
    if (mode === 'firebase' && auth) {
      await firebaseSignOut(auth);
    }
    setCurrentUser(null);
    try {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // ignore
    }
  }, [mode]);

  const requestPasswordReset = useCallback(
    async (email: string) => {
      if (mode === 'firebase' && auth) {
        try {
          await sendPasswordResetEmail(auth, email.trim());
          return { ok: true, message: 'Password reset instructions have been sent to your email address.' };
        } catch (err: unknown) {
          return { ok: false, message: err instanceof Error ? err.message : 'Could not send reset email.' };
        }
      }
      return {
        ok: true,
        message: 'Demo Mode: Password reset emails are disabled without live Firebase configuration. You can use the demo credentials on the login page.',
      };
    },
    [mode]
  );

  const resetDemoData = useCallback(() => {
    setData(deepCloneDemo());
    setCurrentUser(null);
    try {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const updatePatientProfile = useCallback(
    (patientId: string, patch: Partial<PatientProfile>) => {
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        patients: prev.patients.map((p) => (p.userId === patientId ? { ...p, ...patch, updatedAt: now } : p)),
        users: prev.users.map((u) =>
          u.id === patientId
            ? {
                ...u,
                fullName: patch.fullName ?? u.fullName,
                phone: patch.phone ?? u.phone,
                villageOrCity: patch.village ?? u.villageOrCity,
                state: patch.state ?? u.state,
                updatedAt: now,
              }
            : u
        ),
      }));
      if (currentUser?.id === patientId) {
        setCurrentUser((prev) =>
          prev
            ? {
                ...prev,
                fullName: patch.fullName ?? prev.fullName,
                phone: patch.phone ?? prev.phone,
                villageOrCity: patch.village ?? prev.villageOrCity,
                state: patch.state ?? prev.state,
              }
            : prev
        );
      }
      if (mode === 'firebase' && db) {
        updateDoc(doc(db, 'patients', patientId), { ...patch, updatedAt: now }).catch(() => {});
      }
    },
    [currentUser?.id, mode]
  );

  const updateDoctorProfile = useCallback(
    (doctorId: string, patch: Partial<DoctorProfile>) => {
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        doctors: prev.doctors.map((d) => (d.userId === doctorId ? { ...d, ...patch, updatedAt: now } : d)),
        users: prev.users.map((u) =>
          u.id === doctorId ? { ...u, fullName: patch.fullName ?? u.fullName, updatedAt: now } : u
        ),
      }));
      if (mode === 'firebase' && db) {
        updateDoc(doc(db, 'doctors', doctorId), { ...patch, updatedAt: now }).catch(() => {});
      }
    },
    [mode]
  );

  const ensureConversation = useCallback(
    (patientId: string, patientName: string, doctorId: string, doctorName: string, consultationRequestId?: string) => {
      const existing = data.conversations.find((c) => c.patientId === patientId && c.doctorId === doctorId);
      if (existing) return existing.id;
      const id = generateId('conv');
      setData((prev) => ({
        ...prev,
        conversations: [
          {
            id,
            patientId,
            patientName,
            doctorId,
            doctorName,
            consultationRequestId,
            status: 'active',
            unreadByDoctor: 0,
            unreadByPatient: 0,
            lastMessageAt: new Date().toISOString(),
          },
          ...prev.conversations,
        ],
      }));
      return id;
    },
    [data.conversations]
  );

  const createConsultationRequest = useCallback(
    (req: Omit<ConsultationRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>): ConsultationRequest => {
      const now = new Date().toISOString();
      const record: ConsultationRequest = {
        ...req,
        id: generateId('creq'),
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      setData((prev) => ({
        ...prev,
        consultationRequests: [record, ...prev.consultationRequests],
      }));
      pushNotification(
        req.doctorId,
        'New consultation request',
        `${req.patientName} (${req.patientVillage}) requested a consultation.`,
        'consultation',
        '/doctor/requests'
      );
      if (mode === 'firebase' && db) {
        addDoc(collection(db, 'consultation_requests'), record).catch(() => {});
      }
      return record;
    },
    [mode, pushNotification]
  );

  const updateConsultationStatus = useCallback(
    (id: string, status: ConsultationRequest['status'], doctorNote?: string) => {
      const now = new Date().toISOString();
      let target: ConsultationRequest | undefined;
      setData((prev) => {
        const nextRequests = prev.consultationRequests.map((r) => {
          if (r.id === id) {
            target = { ...r, status, doctorNote: doctorNote ?? r.doctorNote, updatedAt: now };
            return target;
          }
          return r;
        });
        let nextConversations = prev.conversations;
        if (target && status === 'accepted') {
          const exists = prev.conversations.some(
            (c) => c.patientId === target!.patientId && c.doctorId === target!.doctorId
          );
          if (!exists) {
            nextConversations = [
              {
                id: generateId('conv'),
                patientId: target.patientId,
                patientName: target.patientName,
                doctorId: target.doctorId,
                doctorName: target.doctorName,
                consultationRequestId: target.id,
                status: 'active',
                unreadByDoctor: 0,
                unreadByPatient: 1,
                lastMessage: 'Consultation request accepted. You may begin messaging.',
                lastMessageAt: now,
              },
              ...prev.conversations,
            ];
          }
        }
        return { ...prev, consultationRequests: nextRequests, conversations: nextConversations };
      });
      if (target) {
        pushNotification(
          target.patientId,
          `Consultation ${status}`,
          `${target.doctorName} marked your consultation request as ${status}.`,
          'consultation',
          '/patient/requests'
        );
      }
    },
    [pushNotification]
  );

  const toggleConsultationConsent = useCallback((id: string, consent: boolean) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      consultationRequests: prev.consultationRequests.map((r) =>
        r.id === id ? { ...r, consentGrantedToDoctor: consent, updatedAt: now } : r
      ),
    }));
  }, []);

  const sendMessage = useCallback(
    (conversationId: string, text: string) => {
      if (!currentUser || !text.trim()) return;
      const now = new Date().toISOString();
      const msg: ChatMessage = {
        id: generateId('msg'),
        conversationId,
        senderId: currentUser.id,
        senderName: currentUser.fullName,
        senderRole: currentUser.role,
        text: text.trim(),
        createdAt: now,
        read: false,
      };
      setData((prev) => ({
        ...prev,
        messages: [...prev.messages, msg],
        conversations: prev.conversations.map((c) => {
          if (c.id !== conversationId) return c;
          return {
            ...c,
            lastMessage: msg.text,
            lastMessageAt: now,
            unreadByDoctor: currentUser.role === 'patient' ? c.unreadByDoctor + 1 : 0,
            unreadByPatient: currentUser.role === 'doctor' ? c.unreadByPatient + 1 : 0,
          };
        }),
      }));
    },
    [currentUser]
  );

  const markConversationRead = useCallback((conversationId: string, role: 'patient' | 'doctor') => {
    setData((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              unreadByPatient: role === 'patient' ? 0 : c.unreadByPatient,
              unreadByDoctor: role === 'doctor' ? 0 : c.unreadByDoctor,
            }
          : c
      ),
      messages: prev.messages.map((m) =>
        m.conversationId === conversationId && m.senderRole !== role ? { ...m, read: true } : m
      ),
    }));
  }, []);

  const createAppointment = useCallback(
    (apt: Omit<Appointment, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Appointment => {
      const now = new Date().toISOString();
      const record: Appointment = {
        ...apt,
        id: generateId('apt'),
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      setData((prev) => ({
        ...prev,
        appointments: [record, ...prev.appointments],
      }));
      pushNotification(
        apt.doctorId,
        'New appointment request',
        `${apt.patientName} requested an appointment for ${apt.scheduledDate} at ${apt.scheduledTime}.`,
        'appointment',
        '/doctor/appointments'
      );
      return record;
    },
    [pushNotification]
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus, notes?: string) => {
      const now = new Date().toISOString();
      let target: Appointment | undefined;
      setData((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) => {
          if (a.id === id) {
            target = { ...a, status, notes: notes ?? a.notes, updatedAt: now };
            return target;
          }
          return a;
        }),
      }));
      if (target) {
        pushNotification(
          currentUser?.role === 'doctor' ? target.patientId : target.doctorId,
          `Appointment ${status}`,
          `Appointment on ${target.scheduledDate} (${target.scheduledTime}) is now ${status}.`,
          'appointment',
          currentUser?.role === 'doctor' ? '/patient/appointments' : '/doctor/appointments'
        );
      }
    },
    [currentUser?.role, pushNotification]
  );

  const createPrescription = useCallback(
    (rx: Omit<Prescription, 'id' | 'issuedAt'>): Prescription => {
      const record: Prescription = {
        ...rx,
        id: `RX-${Date.now().toString().slice(-6)}`,
        issuedAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        prescriptions: [record, ...prev.prescriptions],
      }));
      pushNotification(
        rx.patientId,
        'New digital prescription',
        `${rx.doctorName} issued prescription ${record.id}.`,
        'prescription',
        '/patient/prescriptions'
      );
      return record;
    },
    [pushNotification]
  );

  const addMedicineReminder = useCallback(
    (rem: Omit<MedicineReminder, 'id' | 'takenDates' | 'createdAt'>) => {
      const record: MedicineReminder = {
        ...rem,
        id: generateId('rem'),
        takenDates: [],
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, medicineReminders: [record, ...prev.medicineReminders] }));
    },
    []
  );

  const updateMedicineReminder = useCallback((id: string, patch: Partial<MedicineReminder>) => {
    setData((prev) => ({
      ...prev,
      medicineReminders: prev.medicineReminders.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  }, []);

  const deleteMedicineReminder = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      medicineReminders: prev.medicineReminders.filter((r) => r.id !== id),
    }));
  }, []);

  const toggleReminderTakenToday = useCallback((id: string, dateIso: string) => {
    setData((prev) => ({
      ...prev,
      medicineReminders: prev.medicineReminders.map((r) => {
        if (r.id !== id) return r;
        const has = r.takenDates.includes(dateIso);
        return {
          ...r,
          takenDates: has ? r.takenDates.filter((d) => d !== dateIso) : [...r.takenDates, dateIso],
        };
      }),
    }));
  }, []);

  const uploadMedicalReport = useCallback(
    async ({
      patientId,
      patientName,
      title,
      category,
      file,
      notes,
      sharedWithDoctorIds = [],
    }: {
      patientId: string;
      patientName: string;
      title: string;
      category: MedicalReport['category'];
      file: File | null;
      notes?: string;
      sharedWithDoctorIds?: string[];
    }): Promise<MedicalReport> => {
      const id = generateId('rep');
      const safeName = file ? sanitizeFilename(file.name) : 'document_record.pdf';
      let storageUrl: string | undefined;

      if (mode === 'firebase' && storage && file) {
        const storageRef = ref(storage, `medical_reports/${patientId}/${id}_${safeName}`);
        await uploadBytes(storageRef, file);
        storageUrl = await getDownloadURL(storageRef);
      } else if (file) {
        storageUrl = URL.createObjectURL(file);
      }

      const record: MedicalReport = {
        id,
        patientId,
        patientName,
        title,
        category,
        fileName: safeName,
        fileType: file?.type || 'application/pdf',
        fileSizeBytes: file?.size || 0,
        storageUrl,
        notes,
        sharedWithDoctorIds,
        uploadedAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, medicalReports: [record, ...prev.medicalReports] }));
      return record;
    },
    [mode]
  );

  const deleteMedicalReport = useCallback((id: string) => {
    setData((prev) => ({ ...prev, medicalReports: prev.medicalReports.filter((r) => r.id !== id) }));
  }, []);

  const toggleReportShare = useCallback((reportId: string, doctorId: string) => {
    setData((prev) => ({
      ...prev,
      medicalReports: prev.medicalReports.map((r) => {
        if (r.id !== reportId) return r;
        const exists = r.sharedWithDoctorIds.includes(doctorId);
        return {
          ...r,
          sharedWithDoctorIds: exists
            ? r.sharedWithDoctorIds.filter((id) => id !== doctorId)
            : [...r.sharedWithDoctorIds, doctorId],
        };
      }),
    }));
  }, []);

  const submitFinancialAidRequest = useCallback(
    (req: Omit<FinancialAidRequest, 'id' | 'status' | 'progressNotes' | 'createdAt' | 'updatedAt'>): FinancialAidRequest => {
      const now = new Date().toISOString();
      const record: FinancialAidRequest = {
        ...req,
        id: `AID-${Date.now().toString().slice(-5)}`,
        status: 'pending',
        progressNotes: [
          {
            date: now.slice(0, 10),
            note: 'Financial assistance application submitted.',
            author: req.patientName,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      setData((prev) => ({
        ...prev,
        financialAidRequests: [record, ...prev.financialAidRequests],
      }));
      pushNotification(
        'usr_ngo_1',
        'New financial aid request',
        `${req.patientName} (${req.village}) requested ₹${req.requestedAmount}.`,
        'financial_aid',
        '/ngo/aid-requests'
      );
      return record;
    },
    [pushNotification]
  );

  const updateFinancialAidRequest = useCallback(
    (
      id: string,
      patch: {
        status?: FinancialAidStatus;
        sanctionedAmount?: number;
        remarks?: string;
        assignedHospitalId?: string;
        assignedHospitalName?: string;
        assignedNgoId?: string;
        assignedNgoName?: string;
        progressNote?: string;
      }
    ) => {
      const now = new Date().toISOString();
      let target: FinancialAidRequest | undefined;
      setData((prev) => ({
        ...prev,
        financialAidRequests: prev.financialAidRequests.map((req) => {
          if (req.id !== id) return req;
          const nextNotes = patch.progressNote
            ? [
                ...req.progressNotes,
                {
                  date: now.slice(0, 10),
                  note: patch.progressNote,
                  author: currentUser?.fullName || 'NGO Coordinator',
                },
              ]
            : req.progressNotes;
          target = {
            ...req,
            status: patch.status ?? req.status,
            sanctionedAmount: patch.sanctionedAmount ?? req.sanctionedAmount,
            remarks: patch.remarks ?? req.remarks,
            assignedHospitalId: patch.assignedHospitalId ?? req.assignedHospitalId,
            assignedHospitalName: patch.assignedHospitalName ?? req.assignedHospitalName,
            assignedNgoId: patch.assignedNgoId ?? req.assignedNgoId,
            assignedNgoName: patch.assignedNgoName ?? req.assignedNgoName,
            progressNotes: nextNotes,
            updatedAt: now,
          };
          return target;
        }),
      }));
      if (target) {
        pushNotification(
          target.patientId,
          'Financial aid update',
          `Application ${target.id} status updated to ${target.status.replace('_', ' ')}.`,
          'financial_aid',
          '/patient/financial-aid'
        );
      }
    },
    [currentUser?.fullName, pushNotification]
  );

  const addAshaWorker = useCallback((worker: Omit<AshaWorker, 'id'>) => {
    setData((prev) => ({
      ...prev,
      ashaWorkers: [{ ...worker, id: generateId('asha') }, ...prev.ashaWorkers],
    }));
  }, []);

  const updateAshaWorker = useCallback((id: string, patch: Partial<AshaWorker>) => {
    setData((prev) => ({
      ...prev,
      ashaWorkers: prev.ashaWorkers.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    }));
  }, []);

  const addVillage = useCallback((village: Omit<VillageRecord, 'id'>) => {
    setData((prev) => ({
      ...prev,
      villages: [{ ...village, id: generateId('vil') }, ...prev.villages],
    }));
  }, []);

  const assignAshaToVillage = useCallback((villageId: string, ashaId: string) => {
    setData((prev) => {
      const worker = prev.ashaWorkers.find((w) => w.id === ashaId);
      if (!worker) return prev;
      return {
        ...prev,
        villages: prev.villages.map((v) =>
          v.id === villageId
            ? { ...v, assignedAshaWorkerId: worker.id, assignedAshaWorkerName: worker.fullName }
            : v
        ),
        ashaWorkers: prev.ashaWorkers.map((w) =>
          w.id === ashaId
            ? {
                ...w,
                assignedVillage: prev.villages.find((v) => v.id === villageId)?.name || w.assignedVillage,
              }
            : w
        ),
      };
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback((userId: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n)),
    }));
  }, []);

  const verifyDoctor = useCallback(
    (doctorId: string, status: DoctorVerificationStatus, note?: string) => {
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        doctors: prev.doctors.map((d) =>
          d.userId === doctorId
            ? { ...d, verificationStatus: status, verificationNote: note ?? d.verificationNote, updatedAt: now }
            : d
        ),
        users: prev.users.map((u) =>
          u.id === doctorId
            ? { ...u, status: status === 'verified' ? 'active' : status === 'rejected' ? 'suspended' : 'pending', updatedAt: now }
            : u
        ),
      }));
      pushNotification(
        doctorId,
        `Doctor verification ${status}`,
        status === 'verified'
          ? 'Your profile is now verified and visible in patient doctor searches.'
          : `Verification status updated to ${status}. ${note || ''}`,
        'verification',
        '/doctor/profile'
      );
    },
    [pushNotification]
  );

  const approveNgo = useCallback(
    (ngoId: string, status: NgoApprovalStatus) => {
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        ngos: prev.ngos.map((n) => (n.userId === ngoId ? { ...n, approvalStatus: status, updatedAt: now } : n)),
        users: prev.users.map((u) =>
          u.id === ngoId
            ? { ...u, status: status === 'approved' ? 'active' : status === 'rejected' ? 'suspended' : 'pending', updatedAt: now }
            : u
        ),
      }));
    },
    []
  );

  const updateUserAccountStatus = useCallback((userId: string, status: UserAccount['status']) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, status, updatedAt: now } : u)),
    }));
  }, []);

  const updateReportStatus = useCallback((reportId: string, status: ReportedAccount['status']) => {
    setData((prev) => ({
      ...prev,
      reportedAccounts: prev.reportedAccounts.map((r) => (r.id === reportId ? { ...r, status } : r)),
    }));
  }, []);

  const updatePlatformSettings = useCallback((patch: Partial<PlatformSettings>) => {
    setData((prev) => ({
      ...prev,
      platformSettings: { ...prev.platformSettings, ...patch },
    }));
  }, []);

  const submitContactForm = useCallback((entry: Omit<ContactSubmission, 'id' | 'createdAt'>) => {
    setData((prev) => ({
      ...prev,
      contactSubmissions: [
        { ...entry, id: generateId('contact'), createdAt: new Date().toISOString() },
        ...prev.contactSubmissions,
      ],
    }));
  }, []);

  const getPatientProfile = useCallback(
    (userId: string) => data.patients.find((p) => p.userId === userId),
    [data.patients]
  );

  const getDoctorProfile = useCallback(
    (userId: string) => data.doctors.find((d) => d.userId === userId),
    [data.doctors]
  );

  const getNgoProfile = useCallback(
    (userId: string) => data.ngos.find((n) => n.userId === userId),
    [data.ngos]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      mode,
      authLoading,
      currentUser,
      data,
      login,
      loginDemoRole,
      register,
      logout,
      requestPasswordReset,
      resetDemoData,
      updatePatientProfile,
      updateDoctorProfile,
      createConsultationRequest,
      updateConsultationStatus,
      toggleConsultationConsent,
      ensureConversation,
      sendMessage,
      markConversationRead,
      createAppointment,
      updateAppointmentStatus,
      createPrescription,
      addMedicineReminder,
      updateMedicineReminder,
      deleteMedicineReminder,
      toggleReminderTakenToday,
      uploadMedicalReport,
      deleteMedicalReport,
      toggleReportShare,
      submitFinancialAidRequest,
      updateFinancialAidRequest,
      addAshaWorker,
      updateAshaWorker,
      addVillage,
      assignAshaToVillage,
      markNotificationRead,
      markAllNotificationsRead,
      verifyDoctor,
      approveNgo,
      updateUserAccountStatus,
      updateReportStatus,
      updatePlatformSettings,
      submitContactForm,
      getPatientProfile,
      getDoctorProfile,
      getNgoProfile,
    }),
    [
      mode,
      authLoading,
      currentUser,
      data,
      login,
      loginDemoRole,
      register,
      logout,
      requestPasswordReset,
      resetDemoData,
      updatePatientProfile,
      updateDoctorProfile,
      createConsultationRequest,
      updateConsultationStatus,
      toggleConsultationConsent,
      ensureConversation,
      sendMessage,
      markConversationRead,
      createAppointment,
      updateAppointmentStatus,
      createPrescription,
      addMedicineReminder,
      updateMedicineReminder,
      deleteMedicineReminder,
      toggleReminderTakenToday,
      uploadMedicalReport,
      deleteMedicalReport,
      toggleReportShare,
      submitFinancialAidRequest,
      updateFinancialAidRequest,
      addAshaWorker,
      updateAshaWorker,
      addVillage,
      assignAshaToVillage,
      markNotificationRead,
      markAllNotificationsRead,
      verifyDoctor,
      approveNgo,
      updateUserAccountStatus,
      updateReportStatus,
      updatePlatformSettings,
      submitContactForm,
      getPatientProfile,
      getDoctorProfile,
      getNgoProfile,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
