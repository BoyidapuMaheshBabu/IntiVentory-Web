# IntiVentory Web — Post-Completion Product Demo Video

**Status:** Deferred — do not start during active product implementation  
**Timing:** Begin after the IntiVentory Web MVP is complete and its release candidate has passed the project's acceptance checks  
**Document type:** Post-completion deliverable brief  
**Reference:** [Recordly](https://github.com/webadderallorg/Recordly) — visual presentation and screen-recording style reference only

## 1. Objective

Produce a concise, polished product demonstration video that explains the real IntiVentory Web experience. The video should help viewers understand the product quickly and can later be used in the repository README, portfolio, project presentations, and internship applications.

This is a presentation deliverable. It is not an MVP feature, a release blocker, or authorization to expand the product scope.

## 2. Creative direction

Use a clean software-product-demo presentation inspired by the recording style demonstrated by Recordly:

- Smooth, deliberate cursor movement.
- Focused zooms that draw attention to important interactions.
- Clean transitions between product workflows.
- A composed application window and uncluttered surrounding frame.
- Optional voice-over and subtle background music, subject to a later decision.

Recordly is a reference for presentation technique, not a dependency or a template to copy. Preserve IntiVentory's own product UI, approved logo, app icon, typography, and brand palette. Do not redesign the application to imitate the reference.

## 3. Timing and prerequisites

Start this work only after:

- The agreed MVP scope is implemented.
- The main user journeys work end-to-end.
- The release candidate has passed the project's acceptance and regression checks.
- Demo data and an appropriate recording environment are ready.
- The product owner approves the video scope and recording approach.

If any workflow is not implemented or verified at that point, omit it or label it accurately. Never present planned behavior as shipped functionality.

## 4. Proposed story structure

The final sequence must be based on the product as actually implemented at recording time. The following is a proposed outline, not a claim that these capabilities are currently complete.

1. **Opening:** IntiVentory name, approved logo, and a one-sentence product purpose.
2. **Overview:** Introduce the home experience and spending summary, if implemented.
3. **Inventory:** Show the available household-item categories and product list.
4. **Product workflow:** Demonstrate adding or viewing a product.
5. **Stock workflow:** Demonstrate a real stock update and low-stock behavior, if implemented.
6. **History:** Show a product's purchase/transaction history, if implemented.
7. **Closing:** Return to the IntiVentory identity with a concise product message.

Keep the video focused on representative workflows rather than attempting to show every screen or edge case.

## 5. Production approach

1. Review the completed product and select only stable, representative workflows.
2. Write and approve a short shot list and narration script, if narration is desired.
3. Prepare a clean demo account with fictional data; do not expose real household, account, or personal information.
4. Confirm the recording tool's current availability, supported operating system, export options, and licensing. Evaluate Recordly at that time rather than assuming it is still the best or compatible choice.
5. Record the workflows with deliberate cursor movement and focused zooms.
6. Edit pacing, transitions, captions, narration, and audio where appropriate.
7. Review the full export for factual accuracy, legibility, privacy, audio quality, and consistency with the product's brand.
8. Obtain product-owner approval before publishing or linking the video.

## 6. Deliverables

Expected deliverables, to be finalized after MVP completion:

- A final product-demo video, with resolution and aspect ratio chosen for the intended destinations.
- A web-friendly compressed version if needed.
- A concise video description and accessible captions or transcript when narration is used.
- A selected thumbnail or poster image if the hosting destination needs one.
- A README link or embedded preview, added only after the final video is approved and hosted at a stable location.

Do not commit large rendered video files to the source repository by default. Choose an appropriate hosting location and keep only lightweight supporting assets or links in GitHub unless repository storage is explicitly approved.

## 7. Quality and release checks

Before publishing, verify that:

- Every shown workflow exists and behaves as recorded in the approved release.
- No credentials, tokens, email addresses, private records, or sensitive browser content are visible.
- Cursor movement, zooms, transitions, and captions do not obscure important UI.
- Text remains readable at the intended playback size.
- Audio is clear and appropriately balanced; music is optional.
- The approved IntiVentory identity is used without unauthorized redesign.
- The video does not make unsupported claims about features, performance, security, or user adoption.
- The product owner has reviewed and approved the final export.

## 8. Scope boundaries

- This task does not change the IntiVentory Web MVP requirements or implementation plan.
- It does not authorize new product features solely to make the video look more impressive.
- It does not require paid software, subscriptions, or paid media services. Check cost and licensing before selecting tools.
- Do not assume Recordly's current feature set, platform support, maintenance status, or license terms; verify them when this deferred task begins.
- The video is a post-completion portfolio and product-communication asset, not a substitute for product documentation or functional testing.

## 9. Completion criteria

This task can be marked complete when the approved video has been exported, reviewed against the quality checks above, hosted at an agreed stable location, and linked from the appropriate project documentation or README.

**Current disposition:** Keep this brief as a deferred item. Resume only after the IntiVentory Web MVP completion and release checks.
