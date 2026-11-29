# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

## MANDATORY ARCHITECTURAL RULES (CITIZEN SERVICES & SAFETY SUPPORT)
1. **Safety Support Hub Location**:
   - "Safety Support Hub" must NEVER be placed in the top-level menu bar, sidebar drawer, or top navigation as a standalone entry.
   - It must strictly reside INSIDE **Citizen Services** (`ServicesScreen`).
2. **Citizen Services Hub Presentation**:
   - The Citizen Services Hub screen must show cards with ONLY the official **Logo** and **Title** of each feature (e.g. Locked Home Surveillance, Senior Citizen Welfare, Safety Support Services).
   - Do NOT display data, counts, case lists, or complex stats on the Citizen Services hub view.
3. **Logo Click Action**:
   - Clicking a feature logo/card must open its dedicated details/registry page with full details (search, status filters, citizen dossiers, actions).
   - Each details page must provide a `← Back to Citizen Services` button to return to the hub.
4. **Unified Safety Support & Category Options**:
   - In Citizen Services Hub, do NOT have 2 separate features for travelling and threat.
   - Both Travelling Safety and Threat/General Safety Support are unified under the SAME single "Safety Support Services" feature.
   - When the Safety Support logo/card is clicked, an interactive modal displays the 2 direct options (do not ask "Are you travelling?"):
     1. **General Safety Service** (Category B — Threat, Harassment, Anti-Stalking registry).
     2. **Travelling Safety** (Category A — Transit Escort & Commuter Tracking registry).
5. **Backend & Database Pluggability**:
   - Keep service layers (`lockedHomeService.js`, `seniorCitizenService.js`, `safetySupportService.js`) decoupled, reactive, and convenient for database (Firestore/REST) and citizen app sync without disturbing existing progress.
6. **Citizen Dossier Scope (View & Manage Data, Not Assigning Work)**:
   - In Citizen Services detail dossiers (Locked Home, Senior Citizen, Travelling Safety, Threat Support):
     - Focus strictly on allowing admin to view and manage citizen data (citizen telemetry, profiles, itineraries, premises details, emergency contacts, tactical map coordinates, assigned officers, and incident/action history).
     - Do NOT include operational pipeline work/task assignments or field patrol logging workflows (such as logging night beat checks, logging wellness visits, lifecycle status alteration pipelines, or adding operational remarks). Keep citizen dossiers clean and data-centric.
7. **Event Permission Module (Module 10)**:
   - Resides inside Citizen Services (`ServicesScreen`) with its dedicated `EventPermissionLogo` and title "Event Permission".
   - Citizen Services Hub displays Logo + Title only (no raw counts).
   - Clicking opens the dedicated Event Permission Registry view (`EventPermissionView.js`) with search, status filters, and event requests.
   - In Event Permission Dossier:
     - Admin can view all details submitted by citizen: Event Information, Route Information (start, waypoints, end, distance), Crowd Information (total, male, female counts and demographics), Additional Information (previous events, disclosures, submission date), and Submitted Documents (with document view preview).
     - Admin can view Event Location on Tactical Map.
     - Strictly display data given by user; do NOT include organizer verification, approval/rejection decision buttons, or officer work-assignment operations.
