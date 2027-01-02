# Refactor: hand-rolled DB sessions (fix for #10)

Goal: replace `HttpSession`-based Spring Security authentication with own opaque token + DB session table. Filter revalidates every request against DB.

> [!NOTE] WHY TO REFACTOR?
>
> Until the session is expired or the user logs out, there will be 2 problems with the past implementation (spring security session only).
> This refactor exists to resolve the problem #10 in `authentication_problems.md`.
>
> - **Stale Identity**: when the user is deleted, the session is still valid.
> - **Stale Role**: when the user role is changed by ROOT, the session has a stale role.

> [!NOTE] REMEMBER
>
> When the password change API is allowed, remember to expire all the related sessions.

---

## Decisions to make first

- [x] Session cookie name: reuse `SESSION_ID` or new name (old Tomcat cookie may shadow).
- [x] Session TTL / expiry: keep 1d or change.
- [x] Store token hash or raw token in DB.
- [-] Token generator: do NOT reuse `RandomId.get16()` (weak entropy).
- [-] Password change: invalidate all sessions including current, or keep current device alive.
- [x] Logout endpoint: keep Spring Security `.logout()` + custom handler, or plain controller endpoint.
- [-] Response for password change: force re-login (401/204) vs reissue session for current device.
- [x] Expired session cleanup: lazy on access, on login, or scheduled job.

## New things to add

- [x] Flyway migration: create `sessions` table (id PK, user_id FK, created_at, expires_at).
- [-] Index on `sessions.user_id` (needed for kill-all / cleanup queries).
- [x] Session repository (insert / lookup-valid-with-user-join / delete-by-id / delete-by-user).
- [x] Session service (create, validate, revoke, revoke-all-for-user).
- [x] Auth session filter: read cookie, validate, populate SecurityContext with fresh uid + role from DB.
- [x] Decide filter placement: after security-context load, before authorization filter.
- [x] Cookie helper (create / clear) or set policy in one place.

## Places to touch

- [x] `config/SecurityConfig.java`
    - [x] switch session policy to stateless.
    - [x] register auth session filter at correct position.
    - [x] remove/replace `.logout(...)` HttpSession-based config (keep or replace with DB logout).
    - [x] keep all other config: cors, csrf, authorizeHttpRequests, exceptionHandling, headers.
- [x] `auth/AuthController.java`
    - [x] `/api/auth/user/login`: drop old-session invalidation, drop SecurityContext setup/save, create DB session, set cookie.
    - [x] `/api/auth/console/login`: same changes, keep ROOT-only check.
    - [x] logout handling: revoke DB session + clear cookie (wherever it lives).
    - [x] login hygiene: delete/replace any existing session for incoming cookie (session fixation).
- [x] `auth/AuthService.java`
    - [x] login flow creates session (or controller calls session service).
    - [x] logout helper / revocation hook if service-owned.
- [x] `user/UserController.java`
    - [x] confirm auth-related methods (`getMe`, `getList`, `patch`, `patchPassword`) need no other change.
- [x] `user/UserService.java`
    - [x] `update` (role changes): confirm NO session work needed (filter reads DB).
    - [x] `delete`: confirm NO session work needed (join filters deleted users).
- [x] `user/UserRepository.java`
    - [x] `selectMyByUid`: add `deleted_at IS NULL` (latent bug).
    - [x] add session queries or new session mapper file.
- [x] `resources/application.yaml`
    - [x] remove `server.servlet.session.cookie` block (dead once Tomcat session unused).
    - [x] keep session timeout decision recorded somewhere if still relevant.
- [ ] Frontend check
    - [x] login response sets cookie (no token in body).
    - [x] logout still `POST /api/auth/logout`, handles 204.
    - [ ] password change triggers re-login / redirect per decision.
    - [ ] 401 handling already exists? verify.

## Things that must NOT change

- [x] Controller auth usage (`auth.getName()` = uid, `Authentication` args).
- [x] `@PreAuthorize` annotations.
- [x] `authorizeHttpRequests` rules + 401 entry point.
- [x] CORS config, CSRF (keep disabled for now, revisit before deploy).
- [x] Password encoder / hashing logic.
- [x] Business logic in Organization/User services (except password-change revocation hook).
- [x] DTOs / response shapes (cookie-based, no token in body).
- [x] Collector / org membership rules (#4, #8).

## Edge cases checklist

- [ ] Deleted user with live cookie → 401 on next request (no table write needed).
- [ ] Demoted / promoted user → new role enforced on next request.
- [ ] Password changed → all other devices dead.
- [ ] Expired row → treated invalid, cookie cleared or ignored, row cleaned eventually.
- [ ] Logout with no/invalid cookie → still success (idempotent).
- [ ] Invalid/absent cookie on public login routes → filter ignores, no error.
- [ ] Filter never throws; invalid auth = anonymous → single 401 path.
- [ ] Never trust any value from cookie other than the token.
- [ ] Don't store raw token in DB if hashing chosen; don't log token values.
- [ ] Cookie flags: httpOnly, sameSite, path, maxAge, secure (when TLS on).
- [ ] Stateless mode must not create `HttpSession` anywhere (no `getSession()` calls left).
- [ ] CSRF note for later: cookie-based auth + re-enabled CSRF needs cookie-based token repo, not session repo.
- [ ] Cleanup query for expired sessions (which strategy chosen).
- [ ] Multi-instance / restart behavior: sessions survive restart (DB) — intended.

## Manual verification tests

- [x] Login user → cookie set → `/api/user/me` 200.
- [x] Login without cookie → 401 on protected routes.
- [x] Logout → next request 401.
- [ ] Delete user → that user's existing cookie → 401.
- [ ] ROOT demotes ADMIN → ADMIN's next request denied per new role.
- [ ] ROOT promotes USER → next request allowed per new role.
- [ ] Change password → all sessions dead (or current kept, per decision).
- [ ] Expired session (shorten TTL temporarily) → 401.
- [ ] Two devices login same user → both work; password change kills both.
- [ ] Console login (ROOT) still separate from user login boundary.

## Related docs

- `docs/authentication_problems.md` #10 / #10a.
