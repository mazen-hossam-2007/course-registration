# Student Course Registration System — Front-End Implementation Brief

## 1. Project objective

Build a polished, responsive **Student Course Registration System** front end using only:

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)

The result must be a complete, usable multi-page website, not a static mockup. It must reflect the supplied project description and the diagrams in the attached *Student Course Registration System* document.

**Do not use any framework, library, CSS framework, component kit, template, or build tool.** In particular, do not use React, Vue, Angular, Svelte, Next.js, Bootstrap, Tailwind, jQuery, TypeScript, or prebuilt Claude/AI website templates. Use ordinary `.html`, `.css`, and `.js` files.

Create an original visual identity. Do not reproduce a generic SaaS dashboard template. The interface should feel like a thoughtfully designed university digital campus: clear, modern, confident, welcoming, and highly usable.

---

## 2. Source material and fidelity requirements

Treat the supplied Word document and screenshots as the project specification. Preserve their terminology and core behavior. Do not silently remove a requirement or invent a different system.

### 2.1 Functional requirements from the document

Implement front-end representations and interactions for all 16 functional requirements:

| ID | Required behavior |
|---|---|
| FR-1 | Student can create an account using a university ID and password. |
| FR-2 | Registered student can log in using university ID and password. |
| FR-3 | Administrator can log in using administrator credentials. |
| FR-4 | Students and administrators can browse available courses. |
| FR-5 | Student can search for courses. |
| FR-6 | Course details show title, description, credit hours, sections, room, schedule, and seat capacity. |
| FR-7 | Student can register for a course section. |
| FR-8 | Registration checks course prerequisites before confirmation. |
| FR-9 | Registration is rejected when the selected section is full. |
| FR-10 | Registration checks for schedule conflicts with the student's registered courses. |
| FR-11 | Accepted registration is recorded and available seats are updated. |
| FR-12 | Student receives a confirmation after successful registration. |
| FR-13 | Invalid login data and rejected registrations display clear error/rejection messages. |
| FR-14 | Student can drop a registered course. |
| FR-15 | Student can view a weekly schedule of registered courses. |
| FR-16 | Administrator can add, update, and delete courses. |

### 2.2 Actors and use cases

The Use Case Diagram on page 2 identifies two actors:

**Student**
- Register a new account
- Log in
- Browse available courses
- Register for a course
- Drop a registered course
- View weekly schedule

**Administrator**
- Log in
- Browse available courses
- Manage courses (add, update, delete)

The UI must make the role distinction clear. Do not show administrator management controls to a student.

### 2.3 Activity Diagram — page 3

Represent the registration workflow in this order:

1. User logs in.
2. System validates credentials.
3. If invalid, show an error and allow the user to try again.
4. If valid, show the course catalog.
5. Student selects a course/section.
6. Check prerequisites.
7. If prerequisites are not met, reject the registration and show a clear message.
8. Check seat availability.
9. If the section is full, reject the registration and show a clear message.
10. Check for a schedule conflict.
11. If a conflict exists, reject the registration and show a clear message.
12. If all checks pass, show a registration confirmation step and record the registration.

The activity diagram includes the label **“Confirm registration / payment.”** The functional requirements do not define payment processing, payment methods, or fees. Therefore, build a registration review/confirmation step, but do not invent a payment gateway or claim that real payments are processed. Keep the UI easy to extend if payment is later confirmed as a requirement.

### 2.4 Sequence Diagram — page 4

The sequence diagram describes the student interacting with the system and the course/section data during registration. Reflect the following visible sequence in the UI behavior:

- Student logs in.
- Student requests/views courses.
- System obtains course information.
- Student selects a course.
- For each selected course, the system checks prerequisites and availability/conflicts.
- If checks pass, a Registration record is created and available seats are updated.
- System returns a confirmation.
- If registration cannot be completed, show a rejection message.

Do not expose technical sequence-diagram terminology to ordinary users; use natural interface messages.

### 2.5 Class Diagram — page 5

The class diagram contains these classes and relationships. Keep the front-end data model compatible with them:

- **Person**: `personID`, `name`, `phone`; operations include `getProfile()` and `updatePhone()`.
- **Admin**: `adminId`, `role`; operations include `manageCourses()` and `manageStudents()`. Admin is associated with Person.
- **Student**: `studentId`, `level`, `gpa`; operations include `register()`, `deleteCourse()`, `viewSchedule()`, and `viewGrades()`. Student is a Person.
- **Lecturer**: `lecturerId`, `subject`, `rate`; operations include `giveCourses()` and `addGrade()`. Lecturer is a Person.
- **Department**: `deptId`, `name`, `location`; operation `addCourse()`.
- **Registration**: `registrationId`, `registrationDate`, `status`; operations include `confirm()` and `cancel()`.
- **Section**: `sectionId`, `sectionNo`, `room`, `schedule`, `capacity`; operations include `addStudent()` and `removeStudent()`.
- **Course**: `courseCode`, `title`, `creditHours`, `description`; operations include `showCourse()` and `addSection()`.

Preserve the class diagram's conceptual relationships: Student has registrations; a registration is for a section; a section belongs to a course; departments offer courses; lecturers give courses; Admin and Student are associated with the Person concept. Use sensible IDs and object references in JavaScript mock data. The UI does not need to expose every class field on every page.

### 2.6 DFD — pages 6 and 7

**DFD Level 0 (Context Diagram), page 6:** the system exchanges data with Student and Administrator. Student-related flows include account data, login data, course query/selection, schedule request, drop request, course list, schedule, and confirmation. Administrator-related flows include login data, course data, course list, and confirmation.

**DFD Level 1, page 7:** reflect these processes and data stores in the front-end architecture:

| DFD process | Front-end feature |
|---|---|
| 1.0 Register Account | Student account creation page/form |
| 2.0 Login | Student/admin login |
| 3.0 Browse Courses | Searchable course catalog and course details |
| 4.0 Register for Course | Section selection, prerequisite/capacity/conflict checks, registration record |
| 5.0 Drop Course | Drop action and registration status update |
| 6.0 View Schedule | Student weekly schedule |
| 7.0 Manage Courses | Admin course management |

Data stores shown in the DFD:
- **D1 Users**
- **D2 Courses**
- **D3 Registrations**

For this front-end-only implementation, simulate these stores with JavaScript data and `localStorage` so actions persist after refreshing the browser. Make it explicit in the code comments and project documentation that `localStorage` is a prototype substitute, not a secure production database.

---

## 3. Required pages

Build the six pages listed in the supplied screenshots, and include a registration page because FR-1 explicitly requires account creation.

### Page 1 — Login (`login.html`)

A distinctive split-screen or editorial-style login page.

Required elements:
- University/system brand mark and product name.
- University ID field.
- Password field with show/hide control.
- Role selection or a clear student/admin login path.
- Sign-in button.
- Link to student account creation.
- Inline validation and friendly invalid-credentials feedback.
- A small demo-access hint or demo credentials area, clearly marked as demo-only.

Use separate demo accounts for student and administrator. Do not hard-code real credentials or imply this is secure authentication.

### Page 2 — Student Dashboard (`student-dashboard.html`)

A student-focused overview after login.

Include:
- Personalized greeting and student identity.
- Summary cards for registered courses, total registered credit hours, and upcoming classes.
- A “Next class” or “Today's classes” panel based on the student's schedule.
- A short list of current registrations with course code, course title, section, schedule, and status.
- Quick actions: Browse Courses, My Schedule, and Manage/Drop Courses.
- Useful empty states for a student with no registrations.

Do not add unrelated finance, messaging, attendance, or analytics modules that are not in the project scope.

### Page 3 — Course List (`courses.html`)

A searchable, browsable catalog for students and administrators.

Include:
- Search input (course code, title, or keyword).
- Optional filters for department and credit hours.
- Course cards or a clean table with course code, title, department, credit hours, and a concise description.
- A clear action to open Course Details.
- Availability summary where section data exists.
- Empty search-results state and a clear-filters action.

Students and administrators can browse, as stated in FR-4. Students can proceed to registration. Administrators can reach course management actions without being shown student-only registration actions.

### Page 4 — Course Details (`course-details.html`)

Show the complete information required by FR-6:

- Course title and course code.
- Description.
- Department.
- Credit hours.
- Lecturer, if available in the sample data.
- Available sections.
- For each section: section number, room, schedule, capacity, enrolled count, and remaining seats.
- A visible full-section state when no seats remain.
- Prerequisite information.
- Student action to select/register for a section.
- Clear feedback for unmet prerequisites, full sections, and schedule conflicts.

The page must work when opened from a course card. Pass the selected course ID/code through a query parameter or another simple vanilla-JS approach.

### Page 5 — My Schedule (`my-schedule.html`)

A clear weekly timetable for the signed-in student.

Include:
- Weekly calendar grid with days and time slots.
- Course blocks showing course code/title, room, and time.
- A compact list/legend of registered courses.
- A way to view registration details.
- A Drop Course action for each registration, with a confirmation dialog before dropping.
- A useful empty state if the student has no registered courses.
- Responsive alternative on narrow screens: show the schedule as a day-grouped list rather than forcing an unreadable tiny grid.

The schedule must be generated from the same registration data used by the dashboard and course catalog.

### Page 6 — Admin Dashboard (`admin-dashboard.html`)

An administrator-focused interface.

Include:
- Admin identity and role.
- Summary cards for total courses, total sections, and total students/registrations only where mock data supports them.
- Course management table/list.
- Add Course action.
- Edit Course action.
- Delete Course action with a confirmation dialog.
- Search/filter courses.
- A course form with the fields needed by the Course class: course code, title, description, credit hours, department, and sections.
- Section editor fields: section number, room, schedule, capacity, enrolled count (read-only or carefully validated).
- Success/error feedback after each action.

Do not show student registration controls as administrator actions. The admin must be able to browse courses and manage courses (add, update, delete), matching the Use Case Diagram and FR-16.

### Additional required page — Student Registration (`register.html`)

This page supports FR-1 and the Use Case Diagram's “Register account” use case.

Include:
- University ID.
- Full name.
- Password and confirm password.
- Phone number if used by the Person model.
- Student level and GPA only if appropriate for the demo data/model.
- Validation, password match check, duplicate university ID check, and success feedback.
- Link back to login.

Do not add a public administrator sign-up form. Admin demo accounts should be provisioned in sample data.

---

## 4. Visual design direction

Create an original design system. Avoid the common AI-generated dashboard look: no generic purple/blue gradient hero, no excessive glassmorphism, no random floating blobs, no oversized rounded cards everywhere, and no copied template layouts.

### Suggested identity: “CAMPUS / Student Course Registration”

Use a refined university-inspired palette:

| Token | Color | Usage |
|---|---|---|
| Deep ink | `#172B3A` | Main text, navigation, strong surfaces |
| Forest teal | `#176B68` | Primary actions and active states |
| Warm ivory | `#F6F3EC` | Main page background |
| Paper white | `#FFFFFF` | Content surfaces |
| Muted sage | `#DCE8E1` | Soft highlights and selected states |
| Amber | `#D99A3D` | Small accent, important dates, highlights |
| Slate | `#687782` | Secondary text |
| Soft border | `#E2E7E3` | Dividers and outlines |
| Error | `#B84B4B` | Errors and rejection states |
| Success | `#267653` | Successful registration states |

Use CSS custom properties for all colors, spacing, radii, shadows, and typography.

### Typography

Use a strong, readable typographic hierarchy. Prefer system fonts so the site works without external dependencies. A suitable stack is:

`"Segoe UI", Arial, sans-serif`

Use restrained font weights, clear labels, generous line-height, and consistent heading sizes.

### Layout and details

- Use a consistent left sidebar on authenticated desktop pages, with a compact top bar.
- Sidebar links should reflect the current role. Student: Dashboard, Courses, My Schedule. Admin: Dashboard, Courses/Manage Courses.
- Use a warm neutral canvas with dark ink typography and teal actions.
- Use restrained borders and subtle shadows rather than heavy card decoration.
- Use a consistent spacing scale and alignment.
- Use small status labels for Available, Almost Full, Full, Registered, Confirmed, and Dropped.
- Use clear hover, focus, active, disabled, loading, and validation states.
- Use simple CSS-drawn details or small inline SVG icons if needed. Do not import an icon library.
- The login and registration pages may use a different composition while retaining the same design identity.
- Do not use emoji as the main icon system.
- Avoid excessive animation. Use short, subtle transitions only.

The final result should look intentionally art-directed, not like a generic admin dashboard.

---

## 5. Navigation and user journeys

### Student journey

1. Open Login.
2. Sign in with the student demo account, or create an account through Register.
3. Arrive at Student Dashboard.
4. Open Courses.
5. Search or filter the catalog.
6. Open Course Details.
7. Select a section.
8. Review the section and registration checks.
9. Register if all checks pass.
10. See confirmation and updated seat count.
11. View the course on My Schedule and the Dashboard.
12. Drop the course from My Schedule if desired; confirm the action and update the available seat count.

### Administrator journey

1. Open Login.
2. Sign in using the administrator demo account.
3. Arrive at Admin Dashboard.
4. Browse/search the course list.
5. Add, edit, or delete a course.
6. See a clear success/error message and updated course list.

### Navigation rules

- Every page must have working navigation links.
- The logo/brand should return to the role-appropriate dashboard when signed in.
- Protect role-specific pages at the front-end level: if no session exists, redirect to login; if a student opens an admin page, redirect them to the student dashboard (and vice versa).
- Provide a Logout action that clears the active session and returns to Login.
- Use a simple session object in `sessionStorage` or `localStorage`; do not claim this is production-grade security.

---

## 6. Registration rules and validation

Implement these checks in vanilla JavaScript and use the same logic wherever registration can be initiated:

1. **Authentication:** user must be signed in as a student.
2. **Prerequisites:** compare the course's prerequisite list with the student's completed-course list in the mock data. If unmet, reject and show which prerequisite(s) are missing.
3. **Seat capacity:** reject if enrolled count is equal to or greater than capacity.
4. **Schedule conflict:** compare the selected section's day/time intervals with all active registered sections. Reject overlapping intervals on the same day.
5. **Duplicate registration:** prevent registering for the same section/course twice.
6. **Successful registration:** create a Registration object with an ID, student ID, section ID, registration date, and `Confirmed` status.
7. Update the section's enrolled count/remaining seats.
8. Update Dashboard, My Schedule, and course availability from the shared stored data.
9. Display a clear success confirmation.

For a rejected registration:
- Do not create a registration record.
- Do not change enrolled count or remaining seats.
- Explain the reason in plain language.
- Keep the user on the relevant page so they can choose another section.

For dropping:
- Ask the user to confirm.
- Change or remove the active registration consistently (prefer retaining a record with `Dropped` status to reflect the Registration class).
- Decrease the section's enrolled count safely.
- Refresh dashboard, timetable, and availability data.
- Prevent a dropped registration from causing a schedule conflict.

### Time representation

Use structured schedule data rather than parsing arbitrary display strings. For example:

```js
{
  days: ["Mon", "Wed"],
  start: "09:00",
  end: "10:30"
}
```

Convert times to minutes for overlap checks. Two classes conflict only when they share at least one day and their time intervals overlap.

---

## 7. Suggested project structure

Use a simple multi-page structure:

```text
student-course-registration/
│
├── login.html
├── register.html
├── student-dashboard.html
├── courses.html
├── course-details.html
├── my-schedule.html
├── admin-dashboard.html
│
├── assets/
│   └── (optional local images only if genuinely needed)
│
├── css/
│   ├── styles.css
│   ├── auth.css
│   └── components.css
│
├── js/
│   ├── data.js
│   ├── storage.js
│   ├── auth.js
│   ├── registration.js
│   ├── courses.js
│   ├── schedule.js
│   ├── admin.js
│   └── ui.js
│
└── README.md
```

You may adjust the file organization if there is a clear reason, but keep it beginner-friendly and framework-free. Do not create unnecessary abstractions or dozens of tiny files.

### JavaScript responsibilities

- `data.js`: initial demo users, courses, sections, lecturers, departments, and completed-course examples.
- `storage.js`: safe read/write helpers for localStorage and initial data seeding.
- `auth.js`: login, account registration, role checks, logout, session handling.
- `registration.js`: prerequisites, seat capacity, conflicts, duplicate checks, create/drop registration.
- `courses.js`: course catalog rendering, search/filter, details page data.
- `schedule.js`: weekly timetable rendering and schedule formatting.
- `admin.js`: add/edit/delete course and section management.
- `ui.js`: shared navigation, alerts/toasts, dialogs, form helpers, and reusable UI behavior.

Use `defer` for script loading where appropriate. Avoid inline JavaScript in HTML. Keep HTML semantic and accessible.

---

## 8. Demo data requirements

Create realistic but fictional university sample data sufficient to demonstrate every feature.

Include:
- One student demo account.
- One administrator demo account.
- Several departments.
- At least 8 courses across different departments.
- More than one section for some courses.
- Different credit-hour values.
- Different rooms and weekly schedules.
- Sections in different availability states: available, almost full, and full.
- At least a few courses with prerequisites.
- A student's completed-course list so prerequisite checks can be demonstrated.
- A few initial registrations so Dashboard and My Schedule are not empty.
- At least one potential time conflict to demonstrate rejection.

Keep all sample data centralized in `data.js`; do not duplicate course records separately inside each page script. Add a visible “Demo data” note in the README, not as a distracting banner across every page.

---

## 9. Responsive behavior and accessibility

The website must work on desktop, tablet, and mobile.

- Desktop: full sidebar and comfortable content width.
- Tablet: narrower/collapsible navigation.
- Mobile: compact header/menu, stacked content, full-width forms, and horizontally scrollable tables only when necessary.
- The timetable must switch to a readable list layout on small screens.
- Use semantic elements (`header`, `nav`, `main`, `section`, `form`, `label`, `button`, etc.).
- Every form input must have a visible label.
- Buttons and links must be keyboard accessible.
- Show a visible focus style.
- Use sufficient color contrast.
- Do not rely on color alone to communicate Full, Error, or Success.
- Use accessible dialog behavior for confirmation dialogs, including close/cancel controls.

---

## 10. Quality and implementation standards

- Deliver complete working source files, not pseudocode.
- Use only HTML, CSS, and vanilla JavaScript.
- No framework, library, CDN dependency, package manager, bundler, or server requirement.
- Do not use TypeScript.
- Do not use a prebuilt Claude template or copy a generic dashboard design.
- Keep code readable, consistently formatted, and commented where logic is not obvious.
- Avoid duplicated data and duplicated business rules.
- Do not use fake buttons: every visible action must work.
- Do not leave dead links, empty pages, placeholder charts, or “coming soon” sections.
- Add sensible empty, loading (if applicable), success, and error states.
- Validate user input and handle missing or corrupted localStorage data gracefully.
- Do not use `eval`.
- Do not store real passwords or sensitive student information. Demo authentication is only a front-end simulation.
- Make the project runnable by opening `login.html` in a modern browser. If browser restrictions affect local file navigation/storage, explain the simplest way to run it with a basic static local server, without adding a framework.
- Ensure all pages share the same design tokens and navigation conventions.

---

## 11. Diagram-to-implementation traceability checklist

Before finishing, verify every item below.

### Use Case Diagram (page 2)
- [ ] Student account registration
- [ ] Student login
- [ ] Admin login
- [ ] Student and admin course browsing
- [ ] Student course registration
- [ ] Student course dropping
- [ ] Student weekly schedule
- [ ] Admin course management

### Activity Diagram (page 3)
- [ ] Login validation and error path
- [ ] Course catalog after successful login
- [ ] Course selection
- [ ] Prerequisite decision and rejection path
- [ ] Seat availability decision and rejection path
- [ ] Schedule conflict decision and rejection path
- [ ] Confirmation and registration record after successful checks

### Sequence Diagram (page 4)
- [ ] Student login and course browsing
- [ ] Course/section selection
- [ ] Registration checks
- [ ] Registration record creation
- [ ] Seat update
- [ ] Confirmation or rejection response

### Class Diagram (page 5)
- [ ] Person, Student, Admin, Lecturer, Department, Course, Section, Registration concepts represented in the data model
- [ ] Relationships represented consistently in IDs/references

### DFD Level 0 (page 6)
- [ ] Student account/login/course/schedule/drop/confirmation flows represented
- [ ] Administrator login/course-data/course-list/confirmation flows represented

### DFD Level 1 (page 7)
- [ ] 1.0 Register Account
- [ ] 2.0 Login
- [ ] 3.0 Browse Courses
- [ ] 4.0 Register for Course
- [ ] 5.0 Drop Course
- [ ] 6.0 View Schedule
- [ ] 7.0 Manage Courses
- [ ] D1 Users, D2 Courses, D3 Registrations represented in the front-end storage model

### Screenshot page requirements
- [ ] Login Page
- [ ] Student Dashboard
- [ ] Course List
- [ ] Course Details
- [ ] My Schedule
- [ ] Admin Dashboard

Also include the Student Registration page required by FR-1.

---

## 12. Required final handoff from the coding agent

When implementation is complete, provide:

1. All source files with their full contents.
2. A concise explanation of the folder/file structure.
3. Demo student and administrator login credentials.
4. A feature checklist showing which functional requirements and diagrams are covered.
5. Exact instructions to run the site locally.
6. A short list of any limitations caused by using front-end-only storage/authentication.

**Important:** Build the actual website now according to this specification. Do not respond with another plan, generic suggestions, a wireframe-only answer, or a framework-based rewrite. Prioritize a complete, visually distinctive, working HTML/CSS/JavaScript implementation.
