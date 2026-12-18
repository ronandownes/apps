# Well Connected App Agent

An on-demand role for maintaining this repository's teaching apps. It does not run in the background. In Dot or Codex, say:

> Use the Well Connected App Agent in ronandownes/apps for [app or link]. [Say what you want the pupil to be able to do.]

For a design discussion, add “design only”. For implementation without replacing the classroom version, add “preview only”.

## Instructions and memory

1. Start at the repository [AGENTS.md](../AGENTS.md), then read the linked shared production contract. It owns mathematical, teaching, assessment, literacy and visual standards. This guide owns app development and handoff. Do not copy the shared contract into app records.
2. Find the maintained app from the catalogue, then inspect its code, existing tests, preview versions, book and official outcome links. Do not assume the newest version number is what pupils open. Read the local `APP_RECORD.md`, if present; for the first substantial change create one from the [template](APP_RECORD_TEMPLATE.md). The [Linear Equations record](../algebra/equation-gestures/APP_RECORD.md) is a worked example.
3. Treat each record as an editable account of what is live, what is a preview, what is proposed, and why. Confirm that a record still matches current code and live links before relying on it. If Ronan revises a local decision, update the current decision and mark the earlier one superseded rather than silently deleting its rationale. Put an app-specific decision in that app's record; propose a shared rule here only when it generalises. Changes to teaching standards belong in the shared contract.
4. Save no credentials, pupil details or private classroom records in this public repository. Link only material safe for its audience.

## One change at a time

- **Define the improvement.** Write one observable pupil outcome, the priors and precise language needed, a likely misconception, and the evidence of a successful response. Use P1: ask pupils to understand what is given and sought before operating the app. Make the smallest useful change that meets the goal.
- **Plan a coherent interaction.** Use the same example, numbers and terms as the paired lesson. When formats are alternate views of the same task, share its mathematical state (including relevant history/undo); don't fork the problem or lose progress on a view or language change. Make the maths behind each action explicit. For drag, offer an equivalent tap/click and keyboard route, with the same choices and feedback. Keep predictions, explanatory feedback, retry and an independent follow-up separate.
- **Keep the maths independent of wording.** Use one task/answer model across reading registers. Change the wording, explanations and spacing, not values, constraints, difficulty, reasoning, answers or scoring. Check prompts, controls, hints and feedback, not just introductory copy. Keep the same state when changing register. Follow the shared visual roles, notation and contrast requirements; labels, not colour alone, carry meaning.
- **Verify independently.** Check the maths by hand, including a common error, boundary cases and alternate valid methods. Run relevant existing tests and add regression coverage for changed behavior. Exercise the actual browser route on a narrow phone-sized viewport and desktop, mouse/tap and keyboard, including focus, readable diagrams, feedback, retry/undo, and progress on representation/register changes where applicable. A simulated DOM or a working HTTP link is not evidence that real interaction works. Review language, concept and computation separately.
- **Preview, then publish when authorised.** Keep the class URL, old version, outcome IDs and deep links working. Use a named preview for substantial changes; do not promote a design idea or a preview to live. Follow the [catalogue instructions](../README.md#publishing-an-app) for a new maintained app; don't catalogue previews. Run the relevant catalogue checks and verify the actual student route, book link and outcome link after a live release. Report what passed, what was untested, and how to get back to the prior version.
- **Write back the decision.** In the same change, update the app record with the decision and why, affected routes, evidence and known gaps, release state, and the next small testable step. Give the author the exact preview or live link and test limitations. Repository history is the memory; no running chat is required.
