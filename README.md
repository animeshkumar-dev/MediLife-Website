# MediLife – Rural Health Bridge (Web Platform)

**MediLife – Rural Health Bridge** is an independent, full-stack React + TypeScript + Firebase web platform connecting rural patients, admin-verified doctors, NGOs, and ASHA workers through one coordinated workflow.

> **Independent Project Notice:** This website is completely separate from any Flutter mobile application. Do **not** connect it to or reuse the mobile app's Firebase project.

## Key Features

- **Public Healthcare Portal** — Home, About, Services, How It Works, Verified Doctor Directory (unverified doctors are excluded), Hospital/Facility Directory, Contact form, Login, Registration, and Password Reset.
- **Role-Based Dashboards**
  - **Patient Portal:** Health profile, verified doctor search, consultation requests with explicit consent toggle, private messaging, appointments, downloadable digital prescriptions, medicine reminders, medical report uploads, nearby hospitals, NGO financial assistance applications, and Emergency SOS (112 / 108 quick-dial).
  - **Doctor Portal:** Verification-gated profile, minimum-data consultation triage, consent-gated full patient records, private messaging, appointment management, manual digital prescription composer (no automated AI diagnosis), weekly availability editor, and consultation history.
  - **NGO / ASHA Portal:** Overview analytics (Recharts), financial aid review (approve/reject/sanctioned amount/hospital assignment/progress notes), beneficiary filtering, ASHA worker management, village assignment manager, and progress reports.
  - **Admin Console:** Platform analytics, user suspension/reactivation, doctor verification queue, NGO approval queue, consultation metadata monitor, report moderation, and platform settings.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, React Router DOM, React Hook Form, Zod, date-fns.
- **Backend Ready:** Firebase Authentication, Cloud Firestore, Firebase Storage, plus `firestore.rules` and `storage.rules`.

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Firebase Configuration (Independent Project)

1. Create a **brand-new Firebase project** in the Firebase Console.
2. Enable **Email/Password Authentication**, **Cloud Firestore**, and **Firebase Storage**.
3. Copy your web app configuration into `.env` following `.env.example`.
4. Optionally add `VITE_GOOGLE_MAPS_API_KEY` (restricted to your HTTP referrers) for live Google Maps integration.
5. Deploy security rules:
   ```bash
   firebase deploy --only firestore:rules,storage
   ```

## Interactive Demo Mode

When Firebase environment variables in `.env` are left blank, MediLife clearly indicates **Interactive Demo Mode** at the top of the screen and uses realistic sample data stored strictly in session memory so judges can test all four roles end-to-end immediately.

**Demo Credentials (Password: `DemoUser@2026`):**
- **Patient:** `ramesh.das@demo.medilife.in`
- **Doctor:** `dr.arvind.nair@demo.medilife.in`
- **NGO / ASHA:** `seva.trust@demo.medilife.in`
- **Admin:** `admin@demo.medilife.in`

You can also switch roles directly from the dashboard header **Switch Role** button while in Demo Mode.

## Privacy, Legal & Scope Notes

- Designed with reference to India’s **Digital Personal Data Protection Act, 2023** and **Telemedicine Practice Guidelines, 2020** (prototype implementation — formal legal review is required before production clinical deployment).
- Self-registration strictly prevents assigning the `admin` role.
- Emergency SOS provides direct `tel:112` and `tel:108` calling only; it does **not** dispatch ambulances automatically.
- AI health assistant, voice reminders, regional language localization, and offline-first sync are future possibilities and are not represented as implemented features.
