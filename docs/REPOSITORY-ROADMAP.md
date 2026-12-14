# Repository roadmap

This roadmap describes how the Job Search Toolkit can grow from a small documentation project into a reliable, safe toolkit. It is a plan, not a promise. Priorities should change based on contributor time and user feedback.

## Vision

Make it easy for a job seeker to run a focused, honest search without leaking personal data or being spammed by low-quality automation. The repository should be useful as a set of templates and guides even if a person never runs a line of code.

## Principles

- **The person is in control.** Automation discovers and organizes; the person decides, verifies, and submits.
- **Private by default.** Personal data, credentials, browser sessions, and logs stay local.
- **Truthful applications only.** No fake experience, no guessed legal answers, no impersonation.
- **Public data and clear terms.** Prefer public feeds, official pages, and documented APIs. Respect rate limits and attribution.
- **No bypassing security.** No CAPTCHA solving, stealth evasion, or access to accounts the user does not own.
- **Explainable rules.** A listing's score should show why it ranked where it did.
- **Small, tested increments.** Each change should be reviewable and reversible.

## Current baseline (in this update)

- [x] Repository overview, quick start, and documentation index.
- [x] Getting started guide with local file setup and privacy rules.
- [x] Job search playbook and 90-day plan of action.
- [x] Security and privacy guide.
- [x] Automation guide describing the discovery-to-application pipeline and human-in-the-loop rules.
- [x] Expanded templates: profile, application tracker, outreach tracker, verification checklist, resume checklist, cover letter structure, interview prep, weekly review.
- [x] Optional public-feed discovery helper (Node.js 20+, no dependencies, no login, no auto-submit).
- [ ] License selection (see open decisions).
- [ ] Continuous integration and automated checks.

## Phase 1: Make the discovery helper dependable

**Goal:** A reliable read-only shortlist from public feeds.

- [ ] Add tests for every source adapter and fixture responses.
- [ ] Handle API changes and malformed responses without crashing the whole run.
- [ ] Improve location eligibility parsing and show the evidence used for each decision.
- [ ] Add source-specific attribution and terms notes to the output.
- [ ] Add a clearer configuration reference and validate the config with helpful errors.
- [ ] Add a `--source` option and a way to inspect rejected listings and reasons.
- [ ] Add rate-limit and cache documentation; ensure a refresh respects each source's limits.
- [ ] Add a `--check-links` option that only performs a safe HTTP status check on apply URLs (no form submission).
- [ ] Keep a small set of anonymized fixtures in the repository for tests.

**Acceptance criteria**

- `npm test` passes without network access.
- A live run from a clean clone produces the same columns and a useful shortlist.
- Every output row links to the source and the original listing.
- No personal data is required to run the helper.
- A failed source does not stop the other sources.

## Phase 2: Tracking and workflow

**Goal:** Connect the review queue to the person's own tracker without moving personal data into the repository.

- [ ] Document a merge workflow from `job-queue.csv` into `applications.csv`.
- [ ] Add a small local script or documented spreadsheet workflow to avoid duplicate entries.
- [ ] Improve the tracker with follow-up status, source, priority, and outcome fields.
- [ ] Add a simple local report: weekly counts, response rates, and due follow-ups.
- [ ] Keep reports local and ignored by Git.
- [ ] Add a "privacy check" command or documented pre-commit checklist.

**Acceptance criteria**

- A user can go from discovery to tracker without manual retyping of the same fields.
- No command uploads or transmits personal data.
- The tracker remains readable in a spreadsheet and in plain text.

## Phase 3: Assisted preparation, optional

**Goal:** Reduce repetitive writing while keeping the user in control.

- [ ] Create a local answers bank template for common application questions.
- [ ] Provide guidance for using an AI assistant to draft from the user's own facts, with a mandatory "verify every word" step.
- [ ] Add example prompts that prohibit inventing experience and require the user's review.
- [ ] Do not send user data to a third-party service by default.
- [ ] Document how to delete drafts and personal data.

**Acceptance criteria**

- Every draft is clearly labeled and requires human review.
- No tool claims to know what the user can legally answer.
- No private data is stored in the repository.

## Phase 4: Assisted application, optional and cautious

This phase is intentionally not implemented in the current update. If it is built later, it should be a local, opt-in tool with explicit confirmation for each submission.

**Possible scope**

- A local browser automation helper that opens a supported public application page.
- A local profile and answer mapping, with unknown fields left blank.
- A visible browser session that the user controls for login, CAPTCHA, and security challenges.
- Dry-run output showing exactly what would be filled.
- Per-application confirmation before submit.
- Confirmation detection based on a visible success message.
- Local logs with no OTPs, cookies, or secrets.

**Non-negotiable constraints**

- No auto-submit without an explicit per-application confirmation.
- No guessing salary, notice period, legal declarations, or consent.
- No CAPTCHA or anti-bot bypassing.
- No scraping behind a login without permission.
- No credential collection or transmission.
- No browser profiles, cookies, screenshots, or logs committed to Git.
- A terms-of-service and security review before enabling any site.
- The feature must be off by default and documented as unsupported where platform terms prohibit automation.

**Acceptance criteria**

- A user can review every field before submission.
- The tool refuses to submit when a required field is uncertain or a security challenge appears.
- The tool can be removed or disabled without affecting the templates and discovery helper.
- A privacy and security review has been completed.

## Phase 5: Community job board and moderation

**Goal:** Keep community listings useful and safe.

- [ ] Add clear labels for open, stale, and closed roles.
- [ ] Add a maintainer checklist for reviewing job issues.
- [ ] Add a stale-listing bot or reminder process that does not expose personal data.
- [ ] Encourage posters to include the employer's official careers link and the date checked.
- [ ] Add a simple way for anyone to report suspicious listings.
- [ ] Document how to close outdated issues.
- [ ] Consider a private reporting route for accidental personal data.
- [ ] Add moderation capacity before volume grows.

**Acceptance criteria**

- Contributors know what a good listing looks like.
- Maintainers can review and close listings consistently.
- No applicant data is collected in issues.
- Suspicious listings are handled without public shaming or sharing private information.

## Phase 6: Project health

- [ ] Choose and add a license.
- [ ] Add a code of conduct.
- [ ] Add a security policy that tells people how to report a leaked secret privately.
- [ ] Add CI for tests, Markdown link checks, and secret scanning.
- [ ] Add issue and pull request templates with privacy checklists.
- [ ] Add a changelog and versioning approach.
- [ ] Define maintainer roles and a review process.
- [ ] Review dependencies and network calls on a schedule.
- [ ] Test accessibility of templates and docs.

## Metrics for the project

Track these to decide whether the project is healthy:

- Number of users who complete the quick start without asking for help.
- Number of contributors who add a typo fix, template improvement, or source adapter.
- Test pass rate and link-check failures.
- Reported bad listings and time to close.
- Reported privacy or security issues and time to respond.
- Whether users say the toolkit saved them time without lowering application quality.

Do not optimize for the number of automated applications sent. That is not a success metric for this project.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Personal data or secrets are committed | `.gitignore`, private-by-default docs, pre-commit checks, secret scanning, clear reporting process |
| Listing data is stale or fake | Verification checklist, community reporting, date-checked field, clear disclaimers |
| Automation violates platform terms | Public feeds only, no login scraping or auto-submit, terms review before new sources, easy opt-out |
| Scores create false confidence | Explainable reasons, manual verification required, docs say score is not a judgment |
| Scope creep into a mass-application tool | Written constraints, human-in-the-loop rule, roadmap review before Phase 4 |
| Maintainer burnout or low moderation capacity | Start small, automate stale checks, document processes, recruit moderators |
| API changes break feeds | Tests with fixtures, per-source failure isolation, cache fallback, clear error messages |
| Users outside the initial market are excluded | Configurable location and keyword rules; documentation invites localized examples |

## Open decisions

1. **License:** The repository needs a license before it can be shared and reused clearly. Choose one deliberately (for example, MIT or Apache-2.0) and check that it matches the project's goals.
2. **Community job board capacity:** How many job issues can the maintainers review, and who handles reports?
3. **Assisted application scope:** Is Phase 4 worth building, and if so, for which sources? A narrow, human-confirmed tool is safer than a broad one.
4. **Data retention:** How long should local logs and caches be kept, and how should the docs recommend deletion?
5. **Translations:** Should the guides be translated, and if so, which languages first?
6. **Contact and reporting:** What is the private route for reporting leaked data? Do not use a personal email address if a repository-based reporting flow is available.

## Not planned

- Automatic submission of applications without review.
- CAPTCHA solving, anti-detection evasion, or stealth browser techniques intended to bypass controls.
- Scraping logged-in sites without permission.
- Collecting, buying, or publishing applicant data.
- Fake job listings, fake employer reviews, or pay-to-post listings.
- Ranking people or employers with an opaque reputation score.
- Sending automated personalized messages to recruiters.

## How to contribute to this roadmap

Open an issue with the phase and problem you want to work on. Keep the change small. Include the user problem, the proposed behavior, the privacy impact, the source terms if relevant, and how you tested it. Pull requests that reduce risk or improve clarity are especially welcome.
