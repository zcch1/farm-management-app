# Authentication / Authorization Problems (business logic)

Scope: logic only. Network, CORS, CSRF, TLS, cookies, hashing/password-policy ignored.

Ordered easy -> hard.

---

# Easy

## 1. [x] Logout hygiene

`logout` invalidates session only; does not call `SecurityContextHolder.clearContext()`
(filter clears at request end, so mostly hygiene).

> NOTE:
> Previously, I only invalidated the session during logout.
> However, the `SecurityContext` is still hold by the spring security.
> This might cause stale authentication information to be accessed in the same logout request, even though I don't have the subsequent code in the logout request.
>
> SOLUTION:
> And the solution is using the spring security logout API instead of creating the endpoint manually.

## 2. [x] Anonymous request reaches `/api/user/me`

`/api/user/me` is `permitAll()`. Spring anonymous auth yields `AnonymousAuthenticationToken`
with `isAuthenticated() == true` and `getName() == "anonymousUser"`.

- `getMe` passes the `auth != null && auth.isAuthenticated()` check.
- Falls through to `readUser("anonymousUser")` -> 404 instead of 401.
- Needs `auth instanceof AnonymousAuthenticationToken` check, or remove `permitAll()`.

> NOTE:
> This is actually not a problem in my previous code I guess.
> The problem is i handled the authentication in the `/api/user/me` manually,
> all I need to do is keep this endpoint be able to accessed only after the user authentication by spring security internally.
>
> SOLUTION:
> Just remove the `/api/user/me` from the `permitAll()` request list.

## 3. [x] `GET /api/organization/{oid}` has no role check

`OrganizationController.getDetail`: any authenticated role (USER, COLLECTOR, ADMIN) reads any
organization. TODO in controller already says restrict to ROOT.

> NOTE:
> The problem is not all users need to get their own organization details,
> but it is an authenticated user could request this for other organization details.
>
> SOLUTION:
> Keep the login endpoint just for authentication, and the `/api/user/me` responds the
> user profiles and the other data including this organization details.
> So the frontend need to request `/api/user/me` after logging in successfully.

## 4. [x] `postUser` does not validate COLLECTOR membership

`UserController.postUser`: ROOT creates ADMIN is blocked; USER requires org id length 16 and
existing org; COLLECTOR gets neither check -> can be created with null/arbitrary organizationId.

> NOTE:
> This is deliberately designed. Collectors don't belongs to any organization.

## 5. [x] Unvalidated pagination inputs (enables 500 / unbounded reads)

`size=0` -> `totalRows % size` ArithmeticException -> 500. Negative page/size -> SQL error.
Large size -> bulk dump. Applies to user list, collector list, organization list. Business-level
validation missing (e.g. `size <= 100`, `page >= 0`).

> NOTE:
> This is a small point, but it makes sense.
>
> SOLUTION:
> Constraint the pagination inputs with boundaries. Like `page >= 0` and `1 <= size <= 100`.

---

# Medium

## 6. [x] `patch /api/user/{id}/password` has no ownership check

`UserController.patchPassword` -> `UserService.updatePassword`.

- No `@PreAuthorize` and no `uid == currentUid` check. Any authenticated user can target any id.
- Only protection is knowing target's current password.
- No session invalidation after password change.
- `selectPasswordById` returns null for unknown/deleted id -> NPE -> 500.

> NOTE:
> Read the user ID from the security context instead of the path variable.
> And invalidate the session and related context.
> Furthermore, we could use the spring session or manage it manually with a database table
> to keep only one user device is logged in or when the user changes his password,
> log out all the other logged in devices' sessions.
>
> SOLUTION:
> Use `SecurityContextLogoutHandler` to call it's method `logout()` we defined it in the security config.

## 7. [x] Terminal `patch /api/user/{uid}` has no access control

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

> NOTE:
> There is not much to say, this API just needs to be refactored by the conditions above.
>
> SOLUTION:
> Refactored the API.

## 8. [x] Cross-organization reads by ADMIN

- `GET /api/user/list?oid=...` requires ROLE ROOT or ADMIN but never checks
  `currentAdmin.organizationId == oid`. ADMIN can list users of any organization.
- `GET /api/user/collector/list` returns all collectors globally to any ADMIN.
  Confirm whether global collector visibility is intended.

> NOTE:
> Collector list could be fetched by all ADMINs globally, I intended for this design.
>
> SOLUTION:
> Just validate if the ADMIN is requesting the user lists of his own organization.

## 9. [x] Login logic

- `AuthController.login` (`/api/auth/user/login`) accepts ROOT as well; ROOT-only boundary
  exists only on `/console/login`. Confirm intended.
- `AuthService.validateUser` returns null for unknown email without hashing, giving response
  timing difference between unknown email and wrong password (user enumeration side channel).
- No lockout / attempt limit on either login endpoint (business decision).

> SOLUTION:
> Disallow ROOT to log into the user platform.
> And add a hard coded timeout when the user logs in with a incorrect email or password.

---

# Hard

## 10. [ ] Stale identity in session (no revalidation per request)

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
