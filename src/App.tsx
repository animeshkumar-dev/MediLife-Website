import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { ToastProvider } from '@/context/ToastContext';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { MessagingView } from '@/components/shared/MessagingView';

// Public pages
import { HomePage } from '@/pages/public/HomePage';
import { AboutPage, ContactPage, HowItWorksPage, ServicesPage } from '@/pages/public/PublicPages';
import { DoctorProfilePublicPage, DoctorsPublicPage } from '@/pages/public/DoctorsPublicPage';
import { HospitalsPublicPage } from '@/pages/public/HospitalsPublicPage';

// Auth pages
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';

// Patient pages
import {
  PatientFindDoctorsPage,
  PatientHealthProfilePage,
  PatientOverviewPage,
  PatientRequestsPage,
} from '@/pages/patient/PatientCorePages';
import {
  PatientAppointmentsPage,
  PatientEmergencyPage,
  PatientFinancialAidPage,
  PatientHospitalsPage,
  PatientPrescriptionsPage,
  PatientRemindersPage,
  PatientReportsPage,
  RoleSettingsPage,
} from '@/pages/patient/PatientCarePages';

// Doctor pages
import {
  DoctorAppointmentsPage,
  DoctorAvailabilityPage,
  DoctorHistoryPage,
  DoctorOverviewPage,
  DoctorPatientsPage,
  DoctorPrescriptionsPage,
  DoctorProfilePage,
  DoctorRequestsPage,
} from '@/pages/doctor/DoctorPages';

// NGO pages
import {
  NgoAidRequestsPage,
  NgoAshaWorkersPage,
  NgoBeneficiariesPage,
  NgoHospitalsPage,
  NgoOverviewPage,
  NgoReportsPage,
  NgoVillagesPage,
} from '@/pages/ngo/NgoPages';

// Admin pages
import {
  AdminConsultationsMonitorPage,
  AdminDoctorVerificationPage,
  AdminNgoApprovalsPage,
  AdminOverviewPage,
  AdminReportsModerationPage,
  AdminSettingsPage,
  AdminUsersPage,
} from '@/pages/admin/AdminPages';

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/doctors" element={<DoctorsPublicPage />} />
              <Route path="/doctors/:doctorId" element={<DoctorProfilePublicPage />} />
              <Route path="/hospitals" element={<HospitalsPublicPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            </Route>

            {/* Patient Dashboard */}
            <Route
              path="/patient"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<PatientOverviewPage />} />
              <Route path="profile" element={<PatientHealthProfilePage />} />
              <Route path="doctors" element={<PatientFindDoctorsPage />} />
              <Route path="requests" element={<PatientRequestsPage />} />
              <Route path="messages" element={<MessagingView role="patient" />} />
              <Route path="appointments" element={<PatientAppointmentsPage />} />
              <Route path="prescriptions" element={<PatientPrescriptionsPage />} />
              <Route path="reminders" element={<PatientRemindersPage />} />
              <Route path="reports" element={<PatientReportsPage />} />
              <Route path="hospitals" element={<PatientHospitalsPage />} />
              <Route path="financial-aid" element={<PatientFinancialAidPage />} />
              <Route path="emergency" element={<PatientEmergencyPage />} />
              <Route path="settings" element={<RoleSettingsPage roleLabel="Patient Portal" />} />
            </Route>

            {/* Doctor Dashboard */}
            <Route
              path="/doctor"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DoctorOverviewPage />} />
              <Route path="profile" element={<DoctorProfilePage />} />
              <Route path="requests" element={<DoctorRequestsPage />} />
              <Route path="patients" element={<DoctorPatientsPage />} />
              <Route path="messages" element={<MessagingView role="doctor" />} />
              <Route path="appointments" element={<DoctorAppointmentsPage />} />
              <Route path="prescriptions" element={<DoctorPrescriptionsPage />} />
              <Route path="availability" element={<DoctorAvailabilityPage />} />
              <Route path="history" element={<DoctorHistoryPage />} />
              <Route path="settings" element={<RoleSettingsPage roleLabel="Doctor Portal" />} />
            </Route>

            {/* NGO / ASHA Dashboard */}
            <Route
              path="/ngo"
              element={
                <ProtectedRoute allowedRoles={['ngo']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<NgoOverviewPage />} />
              <Route path="aid-requests" element={<NgoAidRequestsPage />} />
              <Route path="beneficiaries" element={<NgoBeneficiariesPage />} />
              <Route path="hospitals" element={<NgoHospitalsPage />} />
              <Route path="asha-workers" element={<NgoAshaWorkersPage />} />
              <Route path="villages" element={<NgoVillagesPage />} />
              <Route path="reports" element={<NgoReportsPage />} />
              <Route path="settings" element={<RoleSettingsPage roleLabel="NGO / ASHA Portal" />} />
            </Route>

            {/* Admin Console */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverviewPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="doctors" element={<AdminDoctorVerificationPage />} />
              <Route path="ngos" element={<AdminNgoApprovalsPage />} />
              <Route path="consultations" element={<AdminConsultationsMonitorPage />} />
              <Route path="reports" element={<AdminReportsModerationPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ToastProvider>
  );
}
