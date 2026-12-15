# CoachPro 2.0 — Architecture & Delivery Decisions

**Status:** Foundation plan approved  
**Branch:** `coachpro-v2-foundation`  
**Reference production app:** CoachPro current production (main)  
**Date:** 2026-12-16

## 1. Product direction

CoachPro 2.0 is one basketball platform with two product paths:

- **Personal:** independent coaches managing their own basketball work.
- **Club:** clubs managing multiple teams, coaches, players, and club operations.

Commercial model:
- **Free:** limited personal plan.
- **Premium:** monthly subscription for an individual coach.
- **Club:** annual organization subscription.

The first pilot organization will be USMA. The platform must later support unrelated clubs without cross-tenant data access.

## 2. Non-negotiable production safety

- The current production app remains the functional reference and rollback point.
- Do not delete, rename, truncate, overwrite, or bulk-transform existing production tables or records.
- Do not change production authentication, storage, RLS, or schema as part of the initial foundation work.
- All CoachPro 2.0 code work happens on a separate Git branch and is reviewed in Preview before any release.
- Preview must never connect to the production Supabase project.
- Any data migration must be additive, repeatable, validated, and backed up; retain original IDs wherever possible.
- No production promotion until functional, security, and data-integrity tests pass.

## 3. Initial repository and database observations

The current Supabase project used for USMA is active and healthy. A read-only schema inspection found existing entities including:

- `clubs`, `club_members`, `teams`, `team_members`
- `profiles`, `players`
- `sessions`, `attendance`
- `matches`, `match_player_stats`, `match_rotations`
- `medical_records`, `training_plans`
- media, development-goal, financial-prime, and absence-justification tables

Existing data counts observed during inspection include 17 players, 81 sessions, 1,306 attendance records, 12 matches, and 84 match-player-stat records. These are observations at inspection time, not permanent counts.

Several existing business tables already contain `club_id` and/or `team_id`. This means multi-club concepts have already been started. CoachPro 2.0 should audit and complete the existing model rather than inventing a parallel schema or duplicating records.

All listed public tables inspected had RLS enabled. This alone does not prove the policies are correct; every policy must be audited before multi-tenant launch.

A private Storage bucket named `coachpro-private` exists. Its access policies and object path conventions must be audited before using it for multi-club files.

### Preliminary security review finding

The current `team_media_assets` INSERT and UPDATE policies include a condition equivalent to `t.club_id = t.club_id`, which is tautological and does not verify the media row's club against the team's club. This is a review finding, not a confirmed exploit. Do not patch production in place. Reproduce and correct it in staging, then test with two separate clubs before any release.

Some existing policies use broad role targets such as `public`; these must be checked together with their row predicates and tested for anonymous and authenticated access. RLS being enabled is not by itself proof of tenant isolation.

## 4. Architecture decisions

### 4.1 Application structure

Build a modular responsive web application / PWA with these modules:

1. Identity, sign-in, invitation, and account recovery.
2. Organizations and club membership.
3. Teams, seasons, coaches, and players.
4. Attendance and session management.
5. Training plans and coach notebook.
6. Match centre and player/team statistics.
7. Basketball tactical board and rotations.
8. Medical and availability records with restricted access.
9. Financial primes and configurable sanctions.
10. Reports, exports, and notifications.
11. Subscription entitlements and billing.
12. Platform administration and audit history.

### 4.2 Tenant and authorization model

- A user has one identity and may belong to multiple clubs.
- A club owns its teams, seasons, and club-scoped operational records.
- Club membership links users to clubs and assigns a role.
- Team membership grants access to specific teams.
- Roles are enforced on the server and by database RLS, not merely hidden in the interface.
- Never trust user-editable profile metadata for authorization.
- Platform support/admin access is separate, explicit, and auditable.
- Medical data receives narrower permissions than ordinary team data.

Proposed roles:
- Platform administrator
- Club owner / club administrator
- Sporting director
- Coach / assistant coach
- Medical staff
- Player
- Read-only staff

### 4.3 Subscription model

Subscription status and entitlements must be server-verified.

- Free: one coach workspace, one team, limited roster and basic modules.
- Premium: individual coach monthly subscription, expanded limits and advanced coaching modules.
- Club: annual organization subscription, multi-team administration and delegated roles.

Exact quotas, prices, grace periods, cancellation behavior, and payment provider are to be decided after cost and market validation. No payment integration is to be activated before this review.

### 4.4 Database strategy

Do not point a Preview deployment at production data.

First inspect the existing inactive Supabase project and the available organization/billing options. Prefer a dedicated staging Supabase project for development and Preview. If a new project incurs a charge, obtain the exact cost confirmation before creation.

Use the existing USMA production database only for read-only schema inspection until a separately reviewed migration plan is approved.

### 4.5 Security requirements

- RLS enabled on every exposed table.
- Policies combine authenticated role with explicit club/team membership predicates.
- Verify SELECT, INSERT, UPDATE, and DELETE policies separately.
- UPDATE policies require both USING and WITH CHECK.
- No service-role or secret key in browser code.
- No authorization based on user-editable user metadata.
- Storage buckets and object paths are tenant-scoped and access-controlled.
- Medical records, player personal information, and documents are protected by least privilege.
- Audit sensitive administrative actions.
- Test cross-club isolation with two unrelated test clubs and accounts.

## 5. Delivery sequence

### Phase 0 — Baseline and inventory
- Record current production deployment and source commit.
- Inventory repository modules, existing tables, constraints, RLS policies, storage buckets, and auth flows.
- Verify backup/restore options.
- Do not alter production.

### Phase 1 — Staging foundation
- Establish a separate staging database.
- Configure Preview-only environment variables.
- Add automated build and smoke checks.
- Create migration files and a documented rollback plan.

### Phase 2 — Multi-tenant core
- Audit existing clubs, teams, club_members, team_members, profiles, and role model.
- Define the canonical membership and permission rules.
- Add only missing structures through reviewed additive migrations.
- Test cross-tenant isolation.

### Phase 3 — Coach and player workflows
- Coach onboarding and team setup.
- Player invitations and secure account linking.
- Attendance and history.
- Training and match workflows.
- Player portal and permissions.

### Phase 4 — Club operations
- Multiple teams and seasons.
- Delegated staff roles.
- Club-wide reporting.
- Financial and administrative controls.

### Phase 5 — Commercial launch
- Free/Premium/Club entitlements.
- Subscription lifecycle and billing.
- Terms, privacy, support, and onboarding.
- Pilot with USMA before inviting other clubs.

### Phase 6 — Mobile distribution
- PWA quality and installability.
- Native iOS/Android packaging only after web workflows are stable.
- Store compliance, privacy disclosures, and release testing.

## 6. Acceptance gates

A release cannot move to production unless:

- Coach and player login flows pass.
- Existing attendance save/edit/export workflows pass.
- Existing player records, photos, statistics, and reports remain available.
- Club A cannot read or modify Club B data.
- Coach permissions are limited to assigned clubs/teams.
- Player access is limited to their own permitted information.
- Medical records are restricted.
- Subscription entitlements are enforced server-side.
- Mobile and desktop smoke tests pass.
- Backup and rollback procedure is documented and tested.

## 7. Immediate next actions

1. Inspect repository structure and current production deployment.
2. Audit current database policies and storage access without changing them.
3. Inspect the inactive Supabase project and determine whether it is suitable for staging.
4. Produce a table-by-table migration map: keep, extend, or add; never delete existing production data.
5. Implement the first CoachPro 2.0 shell on this branch, with no production credentials.
6. Present a Preview for review before connecting any real user data.

## 8. Progress log — 16 December 2026

### Completed: isolated visual dashboard prototype
- Added `coachpro-v2/index.html` on branch `coachpro-v2-foundation`.
- The prototype is a responsive French dashboard with Personnel / Club views, navigation for the core coaching modules, team overview, schedule, activity feed, and quick actions.
- All displayed values are fictional demonstration data. The page does not connect to Supabase, read production records, or perform writes.
- Vercel Preview build completed successfully (READY) for commit `02a7cc523b761b6b7783a3ced090a840867d842a`.
- Preview URL: https://hafidtougbasket-2wt43v3xx-toug1.vercel.app/coachpro-v2/
- Vercel reports SSO protection enabled for Preview deployments; access may require the authorized Vercel team session.
- The production deployment remains the `main` deployment. No production promotion or production database changes were made.

### Staging decision
- The separate Supabase project `vvvoaqzqjzlzlwrndzai` is currently `INACTIVE`.
- It was not restored because restoring it may have billing implications that have not yet been established.
- The Vercel project environment-variable listing returned no visible variables. The prototype therefore remains intentionally static and disconnected.
- Do not connect Preview to the USMA production project.

### Security review follow-up
- Supabase's current issue scan returned warnings covering leaked-password protection, RLS policy performance, multiple permissive policies, and authenticated execution of SECURITY DEFINER functions.
- These are review items, not proof of an exploitable vulnerability. Each function and policy must be checked for intended access before any change.
- No database policies, functions, or records were modified.

**Guiding principle:** preserve the working CoachPro product, build CoachPro 2.0 alongside it, and migrate only after evidence proves the new version is safe.
