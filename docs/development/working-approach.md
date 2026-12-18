# Owner-Led Product Planning and Development Approach

**Project:** IntiVentory Web  
**Owner:** Mahesh  
**Primary implementation agent:** OpenCode + DeepSeek  
**Design review workspace:** Penpot  
**Status:** Owner-provided working approach, recorded on 2026-12-01

This document records how the project is planned, designed, implemented, reviewed, and advanced between phases. It is a workflow agreement for the assistant and coding agents, not a product feature specification.

## 1. Roles and ownership

| Participant | Responsibility |
|---|---|
| **Mahesh — Product owner** | Owns product vision, priorities, product behavior, phase approval, design review, implementation review, and merge approval |
| **ChatGPT — Development copilot** | Helps clarify intent, evaluate product behavior, research options, structure requirements, and prepare accurate instructions when asked |
| **OpenCode + DeepSeek — Implementation agent** | Inspects the repository, proposes phase plans and designs, creates Penpot artifacts, implements approved work, verifies changes, and reports exact results |
| **Penpot — Design review** | Holds editable proposed system designs, flows, pages, and screens for the owner's review before corresponding code is written |

The coding agent may recommend improvements, but it must not take product ownership or convert its own suggestions into accepted decisions.

## 2. Overall workflow

The project follows this sequence:

1. Understand the product area and existing repository.
2. Plan product behavior and divide the work into phases.
3. Present the phase plan and proposed system in Penpot for the owner's review.
4. Refine the plan until the owner explicitly approves it.
5. Create a separate branch for the first approved phase from the latest main branch.
6. Design the phase's page or screen in Penpot and obtain design approval before writing the corresponding UI code.
7. Implement only the approved phase scope.
8. Verify the implementation and present the branch for owner review.
9. Merge the branch into main only after the owner explicitly confirms.
10. Verify the merged main branch, then create the next phase branch from that updated main branch.

The project advances phase by phase. Do not skip an approval gate to move faster.

## 3. Product planning and phase definition

Planning happens before implementation.

OpenCode + DeepSeek should first inspect the relevant product knowledge, existing design references, current code, and backend structure. Then it should propose:

- The product behavior and user workflows for the area.
- A complete, ordered phase breakdown.
- The goal and user-visible outcome of each phase.
- Frontend and backend responsibilities.
- Relevant data and security implications.
- Dependencies and sequencing.
- Acceptance criteria and verification expectations.
- Risks, unknowns, and decisions that require the owner's input.

OpenCode + DeepSeek should show the proposed system and relevant user flows/screens in Penpot so the owner can understand and review the direction visually.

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
- The relevant Penpot design and implementation preview/review evidence, where applicable.

The branch remains open for refinement until the owner accepts it.

### Merge and next phase

- OpenCode + DeepSeek must not merge a phase branch based on its own judgment.
- The owner explicitly confirms when the branch is ready to merge.
- Only after that confirmation may the merge be performed.
- Verify the merge commit and confirm the required phase changes exist on main.
- Create the next phase branch from the newly updated main branch, never from the previous phase branch.

If the owner requests changes, continue working on the current phase branch and repeat review. Do not create the next phase branch prematurely.

## 5. Penpot-first design and implementation review

Penpot is part of both the planning process and the implementation process.

### During product/system planning

OpenCode + DeepSeek should use Penpot to present the proposed system in a form the owner can review. Depending on the feature, this can include:

- Page and screen structures.
- User journeys and interaction flows.
- Important application states.
- Relationships between screens and major product areas.
- Relevant system or data-flow views when they help explain behavior.

The objective is to make the proposed product behavior understandable before implementation.

### During an implementation phase

For every UI-bearing page or screen in the phase:

1. Create the proposed page/screen in Penpot first.
2. Keep the design editable in Penpot.
3. Present it to the owner for review.
4. Apply requested refinements.
5. Obtain explicit acceptance from the owner.
6. Only then implement the accepted design in code.
7. Compare the resulting application with the accepted Penpot design and report any intentional differences.

A static SVG, screenshot, or code mockup is not a substitute for the requested editable Penpot review artifact.

For a backend-only phase with no page or screen, present the relevant backend/system design or data flow for owner review before implementation. Do not invent a UI screen just to satisfy the design step.

### Tool availability

OpenCode + DeepSeek must verify that the Penpot connection and required capabilities are actually available. If it cannot create or edit the Penpot artifact, it must report the exact blocker and stop at that review gate. It must not claim that a design was created or approved when it was not.

## 6. Implementation boundaries

After the phase plan and the relevant Penpot design are approved:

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
| **Proposed** | Suggested by OpenCode + DeepSeek or another contributor; not accepted yet |
| **Approved** | Explicitly accepted by the owner |
| **Designed** | Created in Penpot; this alone does not mean approved |
| **Design approved** | Owner explicitly accepted the Penpot artifact |
| **In progress** | Work is actively being implemented on the current phase branch |
| **Implemented** | Code has been written; verification may still be pending |
| **Verified** | Relevant checks or review were actually completed and their results are known |
| **Owner accepted** | The owner reviewed and accepted the phase implementation |
| **Merged** | The accepted phase branch is merged into main and the merge is verified |

Do not treat "designed", "implemented", "verified", and "owner accepted" as interchangeable.

## 8. Approval checkpoints

Explicit owner approval is required at these points:

1. **Phase plan:** Before phase execution begins.
2. **Penpot system proposal:** Before treating the proposed system/flows as the accepted direction.
3. **Penpot page/screen:** Before coding the corresponding UI.
4. **Phase implementation:** Before merging the phase branch.
5. **Next phase transition:** Only after the previous phase is merged and the next branch is based on updated main.

Approval of one checkpoint does not automatically approve later checkpoints.

## 9. Practical rule for agents

When uncertain, stop at the current approval gate and explain what needs review. Do not infer approval from silence, a previous approval of a different screen, an approved phase plan, or the agent's confidence.

**The owner decides what to build and when to proceed. OpenCode + DeepSeek prepares, designs, implements, and verifies according to those approved decisions.**
