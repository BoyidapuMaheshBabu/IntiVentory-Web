# Owner-Led Product Planning and Development Approach

**Project:** IntiVentory Web  
**Owner:** Mahesh  
**Implementation partner:** OpenCode + DeepSeek  
**Status:** Owner-provided working approach, updated 2026-12-18 after owner-approved V1 cleanup

This document records how the project is planned, designed, implemented, reviewed, and advanced between phases. It is a workflow agreement for the assistant and coding agents, not a product feature specification.

## 1. Roles and ownership

| Participant | Responsibility |
|---|---|
| **Mahesh — Product owner** | Owns product vision, priorities, product behavior, task approval, design approval in the PR, implementation review, and merge. Performs the merge on GitHub |
| **Reasoning partner (separate DeepSeek chat)** | Designs and plans product behavior, technical approach, and phases. Does not edit code |
| **OpenCode + DeepSeek — Implementation partner** | Inspects the repository, implements approved work, verifies changes, opens pull requests, and reports exact results. Does not design product behavior, plan phases, or merge pull requests |

The implementation partner may recommend improvements, but it must not take product ownership or convert its own suggestions into accepted decisions.

## 2. Overall workflow

The project follows this sequence:

1. Understand the product area and existing repository.
2. The reasoning partner plans product behavior and divides the work into phases.
3. The owner reviews and explicitly approves the plan.
4. Create a separate branch for the first approved phase from the latest main branch.
5. Implement only the approved phase scope.
6. For UI-bearing work, include screenshots in the PR for design review; the owner approves the design in the PR before merge.
7. Verify the implementation and present the branch and PR for owner review.
8. The owner reviews and explicitly approves the PR.
9. Only the owner merges the PR on GitHub. The implementation partner never merges, even after owner confirmation.
10. Verify the merged main branch, then create the next phase branch from that updated main branch.

The project advances phase by phase. Do not skip an approval gate to move faster.

## 3. Product planning and phase definition

Planning happens before implementation.

The reasoning partner should first inspect the relevant product knowledge, existing design references, current code, and backend structure. Then it should propose:

- The product behavior and user workflows for the area.
- A complete, ordered phase breakdown.
- The goal and user-visible outcome of each phase.
- Frontend and backend responsibilities.
- Relevant data and security implications.
- Dependencies and sequencing.
- Acceptance criteria and verification expectations.
- Risks, unknowns, and decisions that require the owner's input.

**Approval gate:** The owner reviews the plan, requests refinements as needed, and explicitly approves the phase plan. Until then, the plan remains a proposal. No implementation branch or code work for those phases should be treated as approved execution.

If the owner changes product behavior or scope during planning, update the proposal before asking for approval again.

## 4. Phase branch lifecycle

Each approved phase must have its own branch.

### Starting a phase

- Confirm the latest main branch commit.
- Create the phase branch from that latest main branch.
- Keep the branch focused on that phase.
- Do not start the next phase on the current phase branch.

Use the repository's established branch naming style. Branch names should clearly identify the phase and its purpose.

### Reviewing a phase

When implementation is complete, OpenCode + DeepSeek must report:

- Exact branch name and base commit.
- What changed and which files changed.
- Which approved requirements were completed.
- Build, tests, and other checks actually run, including failures or checks not run.
- Any known limitations or remaining work.
- Screenshots for any UI-bearing work so the owner can review the design in the PR.

The branch remains open for refinement until the owner accepts it.

### Merge and next phase

- OpenCode + DeepSeek must not merge a pull request based on its own judgment.
- The owner explicitly confirms when the branch is ready to merge.
- Only the owner merges the pull request on GitHub. The implementation partner never merges, even after owner confirmation.
- Verify the merge commit and confirm the required phase changes exist on main.
- Create the next phase branch from the newly updated main branch, never from the previous phase branch.

If the owner requests changes, continue working on the current phase branch and repeat review. Do not create the next phase branch prematurely.

## 5. Design review via screenshots in the PR

UI design review for V1 happens via screenshots in the PR. Owner approves the design in the PR before merge.

For every UI-bearing page or screen in a phase:

1. Prepare the proposed page or screen as part of the approved phase work.
2. Include clear screenshots of the relevant screens and states in the pull request.
3. Present the PR to the owner for review.
4. Apply requested refinements.
5. Obtain explicit design acceptance from the owner in the PR.
6. The owner merges the PR only after explicit approval.

For a backend-only phase with no page or screen, present the relevant backend/system design or data flow in the PR for owner review before merge. Do not invent a UI screen just to satisfy the design step.

## 6. Implementation boundaries

After the phase plan is approved, and while respecting design review via screenshots in the PR:

- Implement only the current phase.
- Follow the approved product behavior and acceptance criteria.
- Preserve existing architecture, security boundaries, and project conventions.
- Keep frontend and backend work aligned with the approved scope.
- Do not silently change product behavior to match implementation convenience.
- Do not add unrelated features or begin future phases.
- Keep documentation synchronized with verified behavior, but do not label proposals as implemented.
- Ask the owner when a new decision materially changes scope, behavior, data ownership, or security.

## 7. Status language

Use these labels consistently:

| Label | Meaning |
|---|---|
| **Recorded** | Captured in project documentation or the owner's stated direction |
| **Proposed** | Suggested by the reasoning partner, implementation partner, or another contributor; not accepted yet |
| **Approved** | Explicitly accepted by the owner |
| **Designed** | UI design has been prepared and shown via screenshots in the PR; this alone does not mean approved |
| **Design approved** | Owner explicitly accepted the UI design shown in the PR |
| **In progress** | Work is actively being implemented on the current phase branch |
| **Implemented** | Code has been written; verification may still be pending |
| **Verified** | Relevant checks or review were actually completed and their results are known |
| **Owner accepted** | The owner reviewed and accepted the phase implementation |
| **Merged** | The accepted phase branch is merged into main by the owner and the merge is verified |

Do not treat "designed", "implemented", "verified", and "owner accepted" as interchangeable.

## 8. Approval checkpoints

Explicit owner approval is required at these points:

1. **Phase plan:** Before implementation begins.
2. **UI design:** Via screenshots in the PR; before merge, for UI-bearing work.
3. **Phase implementation:** Before merging the phase branch.
4. **Next phase transition:** Only after the previous phase is merged by the owner and the next branch is based on updated main.

Approval of one checkpoint does not automatically approve later checkpoints.

## 9. Practical rule for agents

When uncertain, stop at the current approval gate and explain what needs review. Do not infer approval from silence, a previous approval of a different screen, an approved phase plan, or the agent's confidence.

**The owner decides what to build and when to proceed. The reasoning partner designs and plans; OpenCode + DeepSeek implements and verifies according to approved decisions; only the owner approves and merges pull requests.**
