# IntiVentory Web V1 — Product Readiness and Technical Architecture Review

**Use with:** OpenCode and a connected read-only coding/reasoning model (currently DeepSeek free tier).  
**Review mode:** Product validation and technical planning only.  
**Authority:** The owner-approved V1 scope in `docs/product/PRD.md` is authoritative.

---

## 1. Your role and objective

Act as a senior product engineer, software architect, and pragmatic technical reviewer.

Your job is to evaluate whether IntiVentory Web V1 is a coherent product and whether the current repository and selected technology stack are ready for implementation.

You must:

1. Understand the real product from the repository.
2. Check whether V1 is focused, useful, internally consistent, and technically feasible.
3. Identify only meaningful product problems, missing requirements, unnecessary complexity, and technical risks.
4. Evaluate whether the existing technology stack is suitable. Recommend a change only when there is concrete evidence and a material benefit.
5. Give the owner a dashboard-style review that makes the findings easy to evaluate.
6. If—and only if—the product and technical foundation are ready for development, propose a practical, dependency-aware implementation phase plan.

**Do not implement anything. Do not edit files. Do not create migrations, code, branches, commits, tests, or pull requests.**

The product owner makes all product, scope, design, architecture, and implementation approval decisions. Your recommendations are not approvals.

## 2. Inspect the repository before judging the product

Start by inspecting the current branch, working-tree state, repository structure, and existing implementation. Never assume that the local checkout is current or clean.

Read these sources in this order:

1. `AGENTS.md` — repository working rules and approval boundaries.
2. `docs/product/PRD.md` — authoritative V1 product scope and behavior.
3. `PRODUCT.md` — concise product and design-tool context.
4. `docs/product/open-questions.md` — current V1 decision status.
5. `docs/product/future-decisions/README.md`, `v1.1.md`, `v2.md`, and `later.md` — deferred ideas, not current V1 requirements.
6. `docs/architecture/system-design.md` — existing and proposed architecture boundaries.
7. `docs/api/contracts.md` — current integration status and technical boundaries.
8. `docs/quality/test-strategy.md` — planned V1 verification.
9. `docs/development/working-approach.md` — owner-led planning, review, and implementation workflow.
10. `docs/design/README.md` and relevant design references — note whether they are approved or historical.
11. `README.md`, package manifests, source files, Supabase configuration, migrations, and existing tests.

Inspect actual code and migrations where needed. Documentation is evidence of recorded intent, not proof that a feature exists.

Report:
- Current branch and whether the working tree is clean, if you can verify them.
- Existing implemented features.
- Documented but unimplemented features.
- Any mismatch between product documents and code.
- Any mismatch between the V1 PRD and older/historical references.

If a file or tool is unavailable, state that limitation. Do not invent inspection results.

## 3. Product context — what IntiVentory V1 is

IntiVentory Web is a personal household inventory application. Its main job is to help one person know what physical household products are available at home, record purchases and consumption, see product history, and understand simple purchase spending.

It is **not** a general money-management, bill-management, shared-household, or business-inventory platform.

### Intended V1 capabilities

- One private inventory per authenticated account.
- Four fixed categories:
  1. Food & Kitchen
  2. Home Care & Cleaning
  3. Personal Care & Cosmetics
  4. Others — physical household products that do not fit the first three categories.
- Direct product creation through **Add product details**.
- Product name, category, and one supported measurement dimension/unit.
- Current available stock visible for each product.
- Separate Purchase/Add records containing quantity, amount, and backend-generated timestamp.
- ₹0 is a valid amount for a free item.
- Consume records decrease available stock.
- A Consume operation must never make stock negative.
- Product details show identity, category, measurement, current stock, purchase spending, and combined chronological Purchase/Add and Consume history.
- Archive and restore preserve product identity, stock, and transaction history.
- Permanent product deletion is allowed only when no Purchase/Add or Consume history exists.
- Home displays one simple current-calendar-month purchase-spending total, derived only from Purchase/Add records.

### Measurement scope

| Dimension | Supported entry units |
|---|---|
| Mass | g, kg |
| Liquid | ml, L |
| Count | generic whole-number Units |

Do not add item-specific count labels or expand the measurement catalogue without a concrete reason and owner approval.

### Confirmed product boundaries

- Each account owns one independent personal inventory.
- No household sharing, invitations, household roles, or multiple inventories per account.
- No bills, utilities, Wi-Fi/internet, mobile recharges, rent, subscriptions, service-only expenses, income, budgets, or general expense records.
- No long-term assets such as furniture or appliances.
- Product names have an owner-confirmed 40 user-perceived-character limit and category-scoped Unicode-aware, case-insensitive uniqueness behavior. Archived products continue reserving their names.
- The product UI uses the four fixed category icons; individual products do not need emojis or user-assigned decorative icons.

### Explicitly deferred — not V1 work

Do not turn these into V1 requirements, blockers, or implementation phases:

- Curated product-suggestion catalogue.
- Barcode scanning and external product-data lookup.
- Per-product low-stock thresholds, alert sliders, or browser/device notifications.
- User-facing transaction edit/delete and backdated-entry workflows.
- Dedicated Spending analytics, custom date ranges, charts, distributions, and rankings.
- Additional catalogue/search enhancements.
- Broader notifications and optional convenience features.

These candidates are stored in `docs/product/future-decisions/`. Their presence in documentation is not authorization to implement them.

The V1 scope is intentionally small. **Do not re-expand it merely to make the architecture look more sophisticated.**

## 4. Evaluate product quality and V1 scope

Review the requirements critically but pragmatically.

Determine:

- Does the V1 solve one clear, understandable user problem?
- Are the listed features enough to deliver the core inventory loop?
- Are any features unnecessary even for this V1?
- Are any important user-facing behaviors missing or ambiguous?
- Are requirements contradictory or difficult to understand?
- Is anything accidentally inherited from older design references or the Android feature set?
- Are the product boundaries clear enough to prevent scope creep?
- Are the deferred features correctly excluded from V1?

Do not invent concerns to appear thorough. Do not reopen owner-confirmed decisions just because another option exists.

For each material finding, provide:

| Field | Required explanation |
|---|---|
| Finding | The exact requirement or omission |
| Evidence | Relevant file/section or inspected code |
| Impact | Real user, data, security, or delivery consequence |
| Recommendation | Keep, simplify, clarify, or propose a change |
| Priority | Blocker, important, minor, or future |
| Owner decision? | Yes or no, with reason |

Clearly distinguish:
- A genuine product defect.
- A requirement clarification.
- A technical implementation choice.
- An optional future enhancement.

A recommendation that changes visible product behavior, data ownership, scope, or an owner-confirmed rule must be presented for owner approval. Do not silently rewrite the PRD.

## 5. Evaluate technical feasibility and the existing stack

### Current selected stack

**Frontend**
- React
- TypeScript
- Vite

**Backend and data**
- Supabase
- PostgreSQL
- Supabase Authentication
- Row Level Security (RLS)

The repository already has an authentication foundation. Confirm its actual status from code and migrations.

Evaluate whether this stack is a good fit for the V1 requirements.

Answer:
- Can the existing stack support every V1 workflow?
- Is any current technology a poor fit?
- Is a separate backend server or API framework genuinely necessary?
- Are there simpler ways to use Supabase/PostgreSQL for this project?
- Would changing React/Vite or Supabase produce a meaningful benefit, or just migration work?
- Are there free-tier, resource, vendor, or operational limitations that materially affect this project?
- Are any suggested dependencies or services unnecessary, paid, or avoidable?

Do not recommend a technology replacement without:
1. Naming the concrete problem with the existing stack.
2. Explaining the practical consequence.
3. Comparing the alternative and migration cost.
4. Showing why the benefit is worth the added complexity.

Prefer the existing stack unless the evidence supports a better option.

## 6. Review the important engineering concerns

Explain how the simplest reliable architecture can handle:

### Product and measurement data
- Product ownership and category.
- Supported measurement dimensions and compatible unit conversion.
- Product-name validation and category-scoped uniqueness, including archived products.
- Quantity precision, canonical storage units, and display formatting.

### Purchase/Add and Consume
- Separate activity records.
- Correct current-stock calculation.
- Atomic stock changes.
- Rejection of insufficient stock.
- Concurrent requests without lost updates or negative stock.
- Safe handling of money, including ₹0 and INR paise precision.

### History and spending
- Combined chronological activity history.
- A reliable transaction timestamp.
- Current-calendar-month spending derived only from Purchase/Add records.
- Consistent date/month boundaries.

### Security and ownership
- Supabase Authentication identity.
- Row Level Security for every user-owned table.
- Backend/database enforcement rather than relying only on frontend checks.
- Protection against one account accessing another account's products or activity.

Do not assume a specific table layout, SQL function, RPC, trigger, or API endpoint before evaluating it. Propose the smallest safe data model and operation design, explain trade-offs, and identify what needs verification.

Security, data integrity, correct arithmetic, and prevention of negative stock are not optional future features.

## 7. Review frontend and backend separately

Give a clear system view.

### Frontend review

Evaluate the minimum practical page/component boundaries, navigation, state handling, form validation, loading/empty/error states, and integration with Supabase.

Avoid speculative component trees or unnecessary state-management libraries.

### Backend review

Evaluate the minimum data model, relationships, constraints, indexes, RLS policies, database operations, atomic stock behavior, and transaction boundaries.

Explain which validations belong in the frontend for user feedback and which must be enforced at the trusted backend/database boundary.

### Integration view

Show the actual recommended flow:

User action → React UI → Supabase client / approved backend operation → PostgreSQL → result → UI state update.

Use a compact Mermaid diagram or ASCII diagram if it makes the architecture clearer. Do not create an image or modify design files.

## 8. Assess development readiness before creating phases

Give two separate verdicts:

1. **Product readiness:** Are V1 requirements coherent and sufficiently clear to start technical planning?
2. **Technical readiness:** Is the current repository/stack ready to begin implementation planning, or are there specific technical blockers that must first be resolved?

Use exactly one status for each:

- READY — no material blocker identified.
- READY WITH CONDITIONS — can proceed after a small, clearly identified prerequisite.
- NOT READY — a material product, security, data, or technical blocker must be resolved first.

Explain every condition or blocker with evidence and the smallest practical resolution.

Do not treat optional future features or low-priority preferences as blockers.

### Phase-plan gate

- If both product and technical readiness are **READY**, or **READY WITH CONDITIONS** with clearly bounded prerequisites, produce a phased V1 implementation plan.
- If either is **NOT READY**, do not pretend that implementation can begin. List the smallest required owner decisions or technical investigations, and explain what must be resolved before creating the final phase plan.
- Do not create phases for any deferred feature.

## 9. If ready, create an actionable V1 phase plan

The plan should be practical for one developer using AI coding assistance and the current repository.

For each phase include:

- Phase number and name.
- User-visible outcome.
- Frontend work.
- Backend/database work.
- Dependencies on previous phases.
- Important correctness and security requirements.
- Acceptance criteria.
- How to verify it.
- What must explicitly remain out of scope.

Separate frontend and backend work, then show how they integrate.

Keep phases small enough to review, implement, and test independently. Do not make one giant "build the whole inventory" phase.

You may adjust the phase order based on dependencies. Do not select libraries or create detailed SQL/code unless required to explain a technical recommendation.

The phase plan is a **proposal only**. The owner must review and approve it before any implementation begins.

## 10. Required dashboard-style final response

Return your answer in this structure. Keep it compact, visual, evidence-based, and useful for decision-making.

### A. Executive dashboard

| Review area | Status | One-line finding |
|---|---|---|
| Product direction | ... | ... |
| V1 scope | ... | ... |
| Product readiness | READY / READY WITH CONDITIONS / NOT READY | ... |
| Technical readiness | READY / READY WITH CONDITIONS / NOT READY | ... |
| Existing stack | Suitable / Suitable with changes / Not suitable | ... |
| Security/data integrity | ... | ... |
| Implementation planning | Phases proposed / Blocked pending resolution | ... |

Do not invent numerical scores or percentages.

### B. Current repository checkpoint

Show what is implemented, what is only documented, and what remains unverified.

### C. Product evaluation

List only material findings, with evidence, impact, recommendation, priority, and whether owner input is required.

### D. Stack and technical recommendations

Use a compact table with:
- Current choice.
- Assessment.
- Recommended action.
- Reason.
- Cost/complexity impact.

### E. Architecture dashboard

Show frontend, backend/database, and integration separately.

### F. Readiness verdict

Explain whether V1 is ready to plan for implementation and identify the minimum prerequisites.

### G. V1 implementation phases

Provide this section only when the readiness gate above allows it. Make it dependency-aware and include acceptance criteria.

### H. Owner decisions

List only decisions that genuinely require the product owner's judgment. If there are none, say so.

### I. Deferred features reminder

Confirm that future-version candidates remain out of V1 and have not been silently promoted.

## 11. Strict read-only and approval rules

This task is analysis and planning only.

- Do not create, edit, delete, or move repository files.
- Do not alter the working tree.
- Do not create or run database migrations.
- Do not install dependencies or change package manifests.
- Do not implement code or tests.
- Do not create branches, commits, issues, or pull requests.
- Do not deploy anything.
- Do not merge anything.
- Do not use paid APIs or services.
- Do not begin implementation after producing the phase plan.

The owner decides whether to accept a recommendation, approve the architecture, approve the phase plan, and authorize implementation.

Use the status labels **Implemented**, **Documented**, **Proposed**, **Deferred**, and **Verify** accurately.

## Final instruction

First understand the actual IntiVentory Web V1 and inspect the repository. Then evaluate product quality, technical feasibility, and the selected stack. Give the owner a dashboard-style report.

**Only when the readiness gate is satisfied, propose the V1 implementation phases. Stop after the report. Do not write code or change the repository.**
