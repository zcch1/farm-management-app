# Authentication / Authorization Problems (business logic)

Scope: logic only. Network, CORS, CSRF, TLS, cookies, hashing/password-policy ignored.

Ordered easy -> hard.

---

# Easy

## 1. Logout hygiene [x]

`logout` invalidates session only; does not call `SecurityContextHolder.clearContext()`
(filter clears at request end, so mostly hygiene).

## 2. Anonymous request reaches `/api/user/me`

`/api/user/me` is `permitAll()`. Spring anonymous auth yields `AnonymousAuthenticationToken`
with `isAuthenticated() == true` and `getName() == "anonymousUser"`.

- `getMe` passes the `auth != null && auth.isAuthenticated()` check.
- Falls through to `readUser("anonymousUser")` -> 404 instead of 401.
- Needs `auth instanceof AnonymousAuthenticationToken` check, or remove `permitAll()`.

## 3. `GET /api/organization/{oid}` has no role check

`OrganizationController.getDetail`: any authenticated role (USER, COLLECTOR, ADMIN) reads any
organization. TODO in controller already says restrict to ROOT.

## 4. `postUser` does not validate COLLECTOR membership

`UserController.postUser`: ROOT creates ADMIN is blocked; USER requires org id length 16 and
existing org; COLLECTOR gets neither check -> can be created with null/arbitrary organizationId.

## 5. Unvalidated pagination inputs (enables 500 / unbounded reads)

`size=0` -> `totalRows % size` ArithmeticException -> 500. Negative page/size -> SQL error.
Large size -> bulk dump. Applies to user list, collector list, organization list. Business-level
validation missing (e.g. `size <= 100`, `page >= 0`).

---

# Medium

## 6. `patch /api/user/{id}/password` has no ownership check

`UserController.patchPassword` -> `UserService.updatePassword`.

- No `@PreAuthorize` and no `uid == currentUid` check. Any authenticated user can target any id.
- Only protection is knowing target's current password.
- No session invalidation after password change.
- `selectPasswordById` returns null for unknown/deleted id -> NPE -> 500.

## 7. Terminal `patch /api/user/{uid}` has no access control

`UserController.patch` -> `UserService.update` (line ~131-161).

- `currentUid != uid` uses reference equality on `String`. Session principal object vs path
  variable object are different instances -> `!=` is always true -> USER/COLLECTOR always get
  403, even for themselves. Self-update path is broken; correct check is `!currentUid.equals(uid)`.
- ADMIN is not scoped to own organization. ADMIN of org A can patch any user in org B.
- ADMIN can patch ROOT and other ADMINs (email/name). Privilege boundary violation; can lock
  ROOT out.
- ROOT can pass `role=ADMIN` for its own uid -> sets self to ADMIN, demotes org ADMIN -> system
  left with no ROOT while session still claims ROLE_ROOT.
- `organizationId` in request body is silently ignored by `updateById` SQL (only email/name
  updated) -> no org-move bypass, but confusing dead field.

## 8. Cross-organization reads by ADMIN

- `GET /api/user/list?oid=...` requires ROLE ROOT or ADMIN but never checks
  `currentAdmin.organizationId == oid`. ADMIN can list users of any organization.
- `GET /api/user/collector/list` returns all collectors globally to any ADMIN.
  Confirm whether global collector visibility is intended.

## 9. Login logic

- `AuthController.login` (`/api/auth/user/login`) accepts ROOT as well; ROOT-only boundary
  exists only on `/console/login`. Confirm intended.
- `AuthService.validateUser` returns null for unknown email without hashing, giving response
  timing difference between unknown email and wrong password (user enumeration side channel).
- No lockout / attempt limit on either login endpoint (business decision).

---

# Hard

## 10. Stale identity in session (no revalidation per request)

Auth state (`userId` + `ROLE_*`) is stored in the session security context and never rechecked
against DB.

- Deleted user (`DELETE /api/user/{uid}`) keeps full access until session expires (1 day).
- Demoted user (ADMIN -> USER, or ADMIN replaced by ROOT) keeps old role until re-login.
- Promoted user (USER -> ADMIN) does not get new role until re-login.
- Password change does not invalidate sessions (self or admin-initiated).

Impact: privilege changes are not enforced at time of change.

### 10a. Role source of truth mismatch

Authority is derived once at login (`ROLE_ + user.role()`) and stored in session. DB `users.role`
can diverge afterwards (see #10). No mechanism ties session role back to `users.role`.
