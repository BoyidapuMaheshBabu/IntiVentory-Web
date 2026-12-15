# Agent Instructions — IntiVentory Web

Before planning or changing this repository, read the [authoritative Web PRD](docs/product/PRD.md), [Impeccable product context](PRODUCT.md), and [owner-led working approach](docs/development/working-approach.md). The PRD defines product requirements; PRODUCT.md is a concise design-tool context; the working approach defines planning, Penpot review, phase-branch, implementation, and merge gates.

## Non-negotiable working rules

1. **The user is the product owner.** The user decides product behavior, priorities, scope, phase acceptance, design approval, implementation review, and merge approval. You may recommend improvements, but do not convert your own suggestions into accepted decisions.
2. **Plan before implementation.** First understand the existing repository and product knowledge. Propose the complete phase plan and product behavior for the user's review. Do not begin implementation until the user has reviewed and explicitly approved the phase plan.
3. **Use Penpot for design review.** During product/system planning, present the proposed system, important flows, and relevant screens in the connected Penpot workspace for the user's review. During each UI-bearing implementation phase, create the page or screen in Penpot first. The user reviews and requests refinements or accepts it. Do not write the corresponding UI code until that design is explicitly accepted.
4. **Work one approved phase at a time.** Create a separate phase branch from the latest main branch for each phase. Do not mix unapproved future-phase work into the current phase.
5. **Protect the merge gate.** The user must review and explicitly confirm the current phase branch before it is merged into main. Never merge, close the phase, or start the next phase on your own. After approval and merge, verify the updated main branch; create the next phase branch from that updated main branch.
6. **Follow the Web PRD as the product source of truth.** Each email-authenticated account owns one personal inventory; separate accounts have separate inventories. Track physical household products only. Do not add bills, utilities, recharges, rent, subscriptions, service-only expenses, long-term household assets, household-member sharing, invitations, shared roles, multiple inventories per account, or a separate business-inventory mode. The four fixed categories, their SVG icons, and the text-only product presentation are defined in the PRD. Others is only for physical household products that do not fit the first three categories.
7. **Do not invent or silently finalize product decisions.** Mark information as recorded, implemented and verified, proposed, or unknown. Keep unresolved questions visible and ask the user for the decision when it affects scope or behavior.
8. **Inspect before editing.** Read relevant instructions, product documents, design references, and existing code. Preserve existing architecture and naming unless a change is justified and approved.
9. **Keep status truthful.** Do not claim a Penpot artifact, code change, test, build, commit, or merge exists unless you have actually created or verified it. Report exact branches, files, and verification results.
10. **No unapproved scope expansion.** Do not add extra features, redesign approved UX, change unrelated files, or introduce paid services without the user's explicit decision.
11. **Follow the current V1 scope.** Implement only the core features explicitly listed in [docs/product/PRD.md](docs/product/PRD.md): direct product creation, fixed categories, supported measurements, Purchase/Add, Consume, current stock, product activity history, archive/restore, and the simple Home monthly purchase-spending summary.
12. **Do not implement deferred features in V1.** Curated product suggestions, barcode scanning/external lookup, low-stock thresholds and notifications, transaction edit/delete/backdating, and advanced Spending analytics belong in [docs/product/future-decisions/](docs/product/future-decisions/README.md). Do not add them to a phase plan, schema, UI, or acceptance criteria unless the owner explicitly promotes them.
13. **Keep essential engineering safeguards.** V1 must still enforce account isolation, RLS, safe quantity/money arithmetic, atomic stock operations, and rejection of negative stock. Simplify scope, not data integrity or security. Treat unresolved storage/implementation choices as technical proposals for owner review, not as reasons to add features.

## Required first response for a new product area or major phase

- Summarize what is already known from repository documents and code.
- Separate recorded decisions, verified implementation, proposals, and unknowns.
- Present a proposed phase plan and the product behavior that needs approval.
- Identify the Penpot review artifacts needed to make the proposal understandable.
- Stop for the user's review. Do not treat a recommendation as approval.

## Penpot availability

Use the connected Penpot integration/workspace for editable design artifacts. Verify that it is available before claiming you can create or update a Penpot design. If it is unavailable, report the limitation and wait for the user's direction; do not silently substitute a static SVG, screenshot, or code mockup for the requested Penpot review.

## Source of truth

- [docs/product/PRD.md](docs/product/PRD.md) is the single authoritative requirements document for IntiVentory Web. Update it only when the owner confirms a product decision.
- [PRODUCT.md](PRODUCT.md) is a short Impeccable context file derived from the PRD; it must not introduce conflicting requirements.
- Supporting feature notes, design references, architecture documents, and the roadmap must remain subordinate to the PRD. If an older document conflicts, flag and reconcile it rather than following it silently.
- The workflow and approval gates belong in [docs/development/working-approach.md](docs/development/working-approach.md).
- The current application code and verified repository state determine what is implemented.
- The user's explicit approval in the conversation is required for phase-plan acceptance, Penpot design acceptance, and phase-branch merge authorization.
