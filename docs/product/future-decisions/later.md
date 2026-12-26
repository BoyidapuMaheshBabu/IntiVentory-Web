# Later and Production-Readiness Candidates

**Status:** Not part of initial V1; revisit before wider/public production use or when a concrete user need appears.

## 1. User data lifecycle

Before public production use, define and verify:
- User data export and backup expectations.
- Account deletion behavior and associated data-retention rules.
- Support and recovery expectations beyond the existing self-service password-reset/recovery flow.

These lifecycle responsibilities should be addressed before inviting broader real-world use, but they do not need to expand the first inventory workflow.

## 2. Broader notifications and communication

Evaluate richer notification channels only if the basic in-app experience proves insufficient. Do not introduce push, email, or operating-system notification services without a clear need and an approved cost/permission model.

## 3. Localization

App-interface translations (for example Telugu or Hindi labels and messages) may be evaluated separately from saved product names. A language change must not automatically translate or rewrite user-entered product names.
