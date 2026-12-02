# University — Student Course Registration System

A responsive, multi-page **Student Course Registration System** front-end built exclusively with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** with no external libraries, frameworks, or runtime dependencies.

## Demo Accounts (Prototype Simulation)

> **Important:** All user accounts, courses, sections, and registration records are **demo data** persisted locally in `localStorage` and `sessionStorage`. This is a front-end prototype substitute and is **not** a secure production authentication or database system.

| Role | University ID | Password | Notes |
|---|---|---|---|
| **Student** | `STU2026001` | `student123` | Pre-enrolled in `CS201`, `MATH202`, `HUM105`; completed `CS101`, `CS102`, `MATH101`, `ENG101` |
| **Administrator** | `ADM1001` | `admin123` | University Registrar console for creating, editing, and deleting courses & sections |

You can also create new student accounts on `register.html`.

## Folder & File Structure

```text
student-course-registration/
├── index.html                  # Redirects to login.html (or active dashboard)
├── login.html                  # Split-screen student/admin sign-in page
├── register.html               # Student account creation page (FR-1)
├── student-dashboard.html      # Student overview, KPI cards, daily classes, active registrations
├── courses.html                # Searchable & filterable course catalog (Student & Admin)
├── course-details.html         # Course details, prerequisites, section seats & registration flow
├── my-schedule.html            # Responsive weekly timetable (grid on desktop, day-list on mobile) & drop action
├── admin-dashboard.html        # Admin course & section CRUD management console
├── css/
│   ├── styles.css              # Design tokens, base typography, responsive sidebar & topbar shell
│   ├── auth.css                # Split-screen editorial styles for login & registration
│   └── components.css          # Buttons, alerts, status labels, tables, timetable, accessible dialogs
├── js/
│   ├── data.js                 # Centralized sample data (Departments, Lecturers, D1 Users, D2 Courses, D3 Registrations)
│   ├── storage.js              # Safe localStorage persistence & lookup helpers
│   ├── auth.js                 # Account registration, login validation, sessionStorage & role guards
│   ├── registration.js         # Prerequisite, seat capacity, duplicate & schedule conflict checks + drop logic
│   ├── courses.js              # Catalog search/filtering & course details registration confirmation modal
│   ├── schedule.js             # Student dashboard & weekly timetable rendering
│   ├── admin.js                # Admin course & dynamic section editor + delete confirmation
│   └── ui.js                   # Shared navigation shell, HTML escaping, dismissible alerts & accessible dialogs
└── README.md                   # Project documentation
```

## Implemented Requirements & Scenarios

- **FR-1 – FR-3 (Accounts & Authentication):** Student account registration (`register.html`) with duplicate University ID checks and password confirmation; student and administrator sign-in (`login.html`) with role-based route protection.
- **FR-4 – FR-6 (Catalog & Course Details):** Search by code/title/keyword/instructor and filter by department and credit hours (`courses.html`); view full course descriptions, credit hours, lecturer, prerequisites, and section capacity/room/schedule (`course-details.html`).
- **FR-7 – FR-13 (Registration Validation & Confirmation):**
  - **Unmet prerequisite rejection:** Try registering for `CS301` (requires `CS201`) or `MATH304` (requires `MATH202`).
  - **Full section rejection:** Try registering for `CS310` Section `01` (`25/25` enrolled).
  - **Schedule conflict rejection:** Try registering for `CS205` Section `01` (overlaps `CS201` Sat/Mon `09:00–10:30`) or `EE210` Section `01` (partial overlap with `MATH202` Sun/Tue `10:00–11:30`).
  - **Successful registration confirmation:** Register for `CS215`, `MATH215`, `EE230`, `BUS201`, `BUS240`, or `HUM210` to see the review confirmation modal, updated seat count, and live timetable update.
- **FR-14 – FR-15 (Schedule & Dropping):** Inspect the Sat–Thu weekly grid (`my-schedule.html`), view registration details, and drop courses with a confirmation dialog that releases seats and marks the record `Dropped`.
- **FR-16 (Admin Management):** Sign in as `ADM1001` to add new courses with multiple sections, edit existing courses/capacities, or delete courses with confirmation (`admin-dashboard.html`).

## Running Locally

### Option 1: Direct Browser Open
Open `login.html` directly in any modern browser (Chrome, Edge, Firefox, Safari).

### Option 2: Static Local Server (Recommended)
If your browser restricts `localStorage` or `sessionStorage` across `file://` URLs, serve the folder using any static HTTP server:

```bash
# Using Python 3
python3 -m http.server 8080

# Or using Node.js
npx serve .
```

Then visit `http://localhost:8080/login.html`.

## Prototype Limitations

1. **Client-Side Storage Only:** Data persists per-browser via `localStorage` (`D1 Users`, `D2 Courses`, `D3 Registrations`) and resets if browser storage is cleared.
2. **Simulated Authentication:** Passwords are checked against demo objects in `localStorage` without cryptographic hashing, backend sessions, or server-side authorization.
3. **No Payment Gateway:** Per the specification, the confirmation dialog provides a registration review step without processing tuition payments.
