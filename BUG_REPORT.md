# CourseMaster Bug Reports

Scope: `courseMaster_frontEnd` and `courseMaster_Backend`. Findings were checked against the supplied source and, where noted, the deployed frontend. Do not use the production database for local verification.

Verification summary: frontend production build passed; ESLint passed for changed frontend files; isolated regression checks passed for backend authentication, enrollment, quiz scoring, persistence, and frontend token storage; local browser checks passed for protected navigation, About page routing, and navbar active state. The full frontend lint command still reports unrelated existing lint errors in other files. The backend was not connected to a database.

Deployment note: Previously published static token values may remain valid until the backend `JWT_SECRET` is rotated; rotate it and reissue sessions before deployment.

## BUG-001 — Valid passwords are rejected by login

1. **Location & Steps to Reproduce:** Backend authentication → register a user, then log in with the same password.
2. **Expected vs. Actual Result:** The password hash should be compared with the submitted password and the user should log in; the service compares plaintext to the stored bcrypt hash, so login rejects the valid password.
3. **Severity & Evidence:** High, P1 — `courseMaster_Backend/src/services/auth.service.js` compares `password` directly with `user.passwordHash`.
4. **Fix & Verification Status:** Replaced plaintext equality with bcrypt comparison; isolated register/login regression check passed. **Fixed & Verified.**

## BUG-002 — Login token is saved under a key the app does not read

1. **Location & Steps to Reproduce:** Frontend login → log in successfully, then open a protected page or make an authenticated API request.
2. **Expected vs. Actual Result:** The saved token should be attached to requests and recognized by route guards; login writes `user_token` while the API client and guards read `token`, leaving the user unauthenticated.
3. **Severity & Evidence:** High, P1 — `src/utils/auth.js` uses inconsistent storage keys.
4. **Fix & Verification Status:** Unified token persistence while retaining legacy reads and clearing both keys; isolated storage regression check passed. **Fixed & Verified.**

## BUG-003 — Protected routes accept failed authentication checks

1. **Location & Steps to Reproduce:** Backend protected endpoints and frontend protected routes → in a local test environment, attempt a protected flow with an invalid/expired session or an unavailable identity endpoint.
2. **Expected vs. Actual Result:** An unverified identity should be rejected and the user should see an authentication error; the backend continues after JWT verification fails and the frontend treats identity lookup failures as authorization.
3. **Severity & Evidence:** High, P1 — `courseMaster_Backend/src/middlewares/authMiddleware.js` calls `next()` on verification failure; `src/routes/ProtectedRoute.jsx` fails open.
4. **Fix & Verification Status:** Invalid JWTs now receive 401; frontend route checks fail closed and admin routes verify role. Invalid-token regression and unauthenticated browser navigation passed. **Fixed & Verified.**

## BUG-004 — Course enrollment rejects first-time students

1. **Location & Steps to Reproduce:** Student course details → choose an available course and enroll with a student account that has no enrollment for it.
2. **Expected vs. Actual Result:** A new enrollment should be created; the service reports “Already enrolled in this course” when no enrollment exists.
3. **Severity & Evidence:** High, P1 — inverted existing-enrollment check in `courseMaster_Backend/src/services/enrollment.service.js`.
4. **Fix & Verification Status:** Corrected the existing-enrollment check; isolated first-enrollment and duplicate-enrollment checks passed. **Fixed & Verified.**

## BUG-005 — Quiz percentage is reported on the wrong scale

1. **Location & Steps to Reproduce:** Complete a quiz with any nonzero score and inspect the submitted result.
2. **Expected vs. Actual Result:** Percentage should be `score / total × 100`; the service multiplies by 10, so a perfect score is reported as 10 instead of 100.
3. **Severity & Evidence:** Medium, P2 — percentage calculation in `courseMaster_Backend/src/services/quiz.service.js`.
4. **Fix & Verification Status:** Corrected the percentage scale; isolated perfect-score check returned 100%. **Fixed & Verified.**

## BUG-006 — Lesson completion responds before persistence finishes

1. **Location & Steps to Reproduce:** Mark a lesson complete, then immediately reload progress or read the enrollment again.
2. **Expected vs. Actual Result:** The completion response should only be sent after the updated enrollment is persisted; `save()` is not awaited, so the response can precede a successful database write.
3. **Severity & Evidence:** Medium, P2 — unawaited save in `courseMaster_Backend/src/services/enrollment.service.js`.
4. **Fix & Verification Status:** Awaited the enrollment save before returning; isolated async-persistence check passed. **Fixed & Verified.**

## BUG-007 — Admin registration key does not create an admin account

1. **Location & Steps to Reproduce:** Configure `ADMIN_REGISTRATION_KEY`, then register through the admin-key form using that key.
2. **Expected vs. Actual Result:** A valid configured key should create an admin account as documented; registration ignores the key and creates a student account.
3. **Severity & Evidence:** Medium, P2 — `adminKey` is accepted by validation and sent by the frontend, but ignored in `courseMaster_Backend/src/services/auth.service.js`.
4. **Fix & Verification Status:** Admin role is assigned only for a valid configured key; valid, invalid, and client-supplied-role regression checks passed. **Fixed & Verified.**

## BUG-008 — Demo bypass controls are shipped in the login UI

1. **Location & Steps to Reproduce:** Open the deployed login page and inspect the demo/route-inspection controls or try its direct portal shortcuts.
2. **Expected vs. Actual Result:** Production authentication should only use verified server-issued sessions; the login UI contains hard-coded session data and a client-side bypass.
3. **Severity & Evidence:** High, P1 — `src/pages/Login/Login.jsx` and `src/routes/ProtectedRoute.jsx`.
4. **Fix & Verification Status:** Removed the hard-coded session data and client-side bypass; local login page no longer displays route-bypass controls. Deployment remains **Unresolved** until `JWT_SECRET` is rotated to invalidate any previously published token.

## BUG-009 — Footer “About Us” link opens a 404 page

1. **Location & Steps to Reproduce:** Open the deployed home page and select Footer → About Us.
2. **Expected vs. Actual Result:** The link should open an About page; the deployed page displays “404 Not Found” because `/about` has no route.
3. **Severity & Evidence:** Low, P4 — reproduced at `https://course-master-front-end.vercel.app/about`.
4. **Fix & Verification Status:** Added the About page route; local browser confirmed it renders instead of the 404 page. **Fixed & Verified.**

## BUG-010 — Home navigation item stays active on every page

1. **Location & Steps to Reproduce:** Frontend navbar → visit any route other than `/`.
2. **Expected vs. Actual Result:** Only the current navigation item should be highlighted; the Home item is styled active on every route.
3. **Severity & Evidence:** Low, P4 — navbar active-state logic in `src/components/shared/Navbar.jsx` always matches the root path.
4. **Fix & Verification Status:** Corrected NavLink active-state matching; local browser confirmed Courses is active while Home is not on `/courses`. **Fixed & Verified.**
