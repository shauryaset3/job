# Automation guide: how the bots work

This guide explains the design behind job-search automation: how listings are discovered, how they are filtered and ranked, how a human stays in control, and where automation should stop. It also documents what the included helper does and does not do.

The short version:

```text
Discover -> Normalize -> Filter -> Score -> Review -> Verify -> Apply (human) -> Track -> Follow up
```

The included helper covers the first five steps. It does not log in, fill forms, or submit applications. The later steps are deliberately manual in this repository.

A useful mental model is to split the work into three roles: a **Scout** who finds candidates, a **Verifier** who checks them, and an **Applicant** who decides and submits. The helper automates part of the Scout's retrieval and the Verifier's first-pass filters only. The Applicant role always stays with a person.

## Principles

1. **The applicant decides.** A listing is a lead, not an instruction.
2. **Facts come from the applicant.** Never invent experience, education, dates, work authorization, salary history, or legal answers.
3. **Public sources first.** Use official APIs, RSS feeds, public listing pages, and the employer's own careers site. Do not scrape behind a login without permission.
4. **No security bypassing.** CAPTCHA, one-time codes, and account challenges are for the account owner. The toolkit does not solve or evade them.
5. **Private data stays local.** Profiles, resumes, credentials, cookies, browser profiles, logs, and screenshots never go into the public repository.
6. **Explain the score.** A ranked listing should show why it appeared. A keyword score is not a judgment of the applicant or a guarantee about the role.
7. **Fail safely.** If a page is dead, a login is required, a form field is unknown, or a security check appears, stop that item and move on. Do not guess.

## Pipeline at a glance

```mermaid
flowchart TD
    A[Public job feeds and official career pages] --> B[Source adapters]
    B --> C[Normalize to a common schema]
    C --> D[Eligibility filters]
    D --> E[Relevance scoring]
    E --> F[Review queue: CSV and Markdown]
    F --> G{You verify the listing}
    G -->|Skip| H[Record the reason]
    G -->|Apply| I[You tailor and submit on the official site]
    I --> J[Your local application tracker]
    J --> K[Follow-up and weekly review]
```

The arrow from the review queue to the tracker is intentionally a human decision point in this repository. A future assisted tool could fill some fields, but it should still show a review screen and require an explicit confirmation before submitting.

## Stage 1: Discovery

Discovery means finding candidate listings. The two broad approaches are:

- **Push sources:** public APIs and RSS feeds that publish job records. These are suitable for automated retrieval when their terms allow it.
- **Pull sources:** browsing official careers pages or public search pages. These are harder to automate reliably and may have terms that restrict automated access.

The public helper uses four public remote-first feeds:

| Source | Feed | Eligibility check | Application link |
|---|---|---|---|
| Remotive | Public remote-jobs API | Location must include the target country or worldwide eligibility | Original listing; follow its Apply link |
| Remote OK | Public JSON feed | Location field must show the target country or global eligibility | `apply_url` from the feed |
| We Work Remotely | Public RSS feed | Region must show the target country or global eligibility | Listing link |
| Himalayas | Public JSON search filtered by the configured country (India in the example) | Country restrictions must be empty or include the target country | The exact `applicationLink` from the feed |

These feeds are discovery sources, not verification. The live listing is the final check. Each source has its own attribution and rate-limit expectations; follow them. The helper requests each feed at most once per run and reuses its local cache for six hours by default. See [automation/README.md](../automation/README.md) for the current limits.

The private prototype behind this toolkit also covered India-focused job sites: Internshala, Naukri, Foundit, Cutshort, Wellfound, and selected Uplers roles, in addition to the remote-first feeds. Those site-specific handlers were tied to personal accounts, login sessions, and fast-changing page layouts, so they are not included in the public helper. The public helper intentionally keeps to public remote-first feeds. If you automate other sites locally, check their terms first and keep the human-in-the-loop rules in this guide.

### Source adapter design

A source adapter should:

1. Fetch the source with a clear user agent and a timeout.
2. Validate the response before parsing it.
3. Map records to the common schema.
4. Preserve the source name and original listing URL.
5. Preserve the application URL exactly when the source requires it.
6. Handle missing fields without inventing values.
7. Fail independently, so one broken feed does not stop the others.
8. Log a useful error without logging secrets or personal data.

## Stage 2: Normalization

Normalization turns different feed formats into one record shape. The public helper uses these fields:

| Field | Meaning |
|---|---|
| `source` | Where the record came from |
| `sourceId` | The source's identifier, if available |
| `title` | Role title |
| `company` | Employer name |
| `location` | The source's location or restriction text |
| `eligibility` | Why the role appears open to the target location |
| `workArrangement` | Remote, hybrid, on-site, or unclear |
| `postedAt` | Posting date, if available |
| `listingUrl` | The original listing page |
| `applyUrl` | The application destination |
| `descriptionText` | Plain-text description used for matching and display |
| `tags` | Source tags or categories |
| `fetchedAt` | When the helper retrieved the record |

Normalization should also remove duplicate records. A duplicate can appear as:

- The same listing returned twice in one feed.
- The same role with tracking parameters in different URLs.
- The same role cross-posted to multiple boards.

Deduplicate by a canonical URL and by a stable combination of employer, title, and location, keeping the record with the higher score and preserving the source that supplied it.

## Stage 3: Verification and filtering

There are two different things here: **hard filters** decide whether a listing is eligible at all; **soft scoring** decides how prominently to show it.

### Hard filters

- **Location eligibility:** Is the role open to the applicant's country? "Remote" is not enough.
- **Work arrangement:** Is there evidence of remote or work-from-home status? If the listing mentions hybrid or on-site, exclude or flag it.
- **Language:** Does the role require a language the applicant does not have?
- **Seniority and role family:** Is the level and function plausibly aligned with the target?
- **Technical or specialist exclusions:** If the target is non-technical operations, filter out engineering, clinical, legal, and other specialist requirements.
- **Obvious mismatches:** Roles requiring credentials, licenses, or experience the applicant cannot claim.

The helper's filters are string-based and configurable. They will produce false positives and false negatives. A "pass" means "worth a look," not "eligible for certain."

### Soft scoring

The helper scores the title and description against your configured role terms and skills. Title matches are weighted more heavily than text matches. Each matched term is listed in the output so you can see why a role ranked.

A score can increase because a description mentions several role terms even if the role is not a fit. That is why the helper has a minimum score and why every listing still requires manual review. You can edit the roles, skills, weights, exclusions, title-match requirement, and minimum score in `config.json`.

### Verification by a person

Before applying:

- Confirm the employer is real and the role is open.
- Confirm the application URL is on the employer's domain or an official system they link to.
- Confirm remote eligibility, location, seniority, compensation, and employment type in the full listing.
- Check for scam signals (payment, crypto, early ID or bank details, vague employer, pressure).
- Compare the role with your actual evidence. Do not force a fit because the score is high.

Use the [job verification checklist](../templates/job-verification-checklist.md).

## Stage 4: Review queue

The helper writes:

- `job-queue.csv` for filtering and sorting in a spreadsheet.
- `job-queue.md` for a quick reading list with clickable links.

Both are ignored by Git. A typical queue row shows score, title, employer, source, location, posting date, application link, original listing link, and the reasons for the score. The queue is a to-do list for human review, not a set of applications.

## Stage 5: Applying

### What this repository does not do

The public repository does not include an application-submission bot. That is a deliberate product decision, not an oversight:

- Application quality matters. Mass generic submissions hurt the applicant and the employer.
- Forms ask questions that require human judgment and truthfulness.
- Platform terms differ and may prohibit automated submission.
- Forms change frequently; a generic filler can submit wrong answers.
- A mistake can cost an account or a real opportunity.
- Credentials and session data are high-value targets.

### What a safe assisted flow would look like

If someone builds an optional local assistant later, it should follow this sequence:

1. The user opens the official application page in a visible browser they control.
2. The user signs in, if required. The tool does not ask for or store the password.
3. The tool reads the form and proposes values from a local profile and answer bank.
4. The user reviews every field. Unknown, legal, compensation, notice-period, authorization, and consent fields are left for the user.
5. The user attaches the correct resume.
6. The user clicks Submit. If the tool provides a submit action at all, it must require a per-application confirmation.
7. The tool detects a visible success confirmation before recording the status as applied.
8. The tool records the timestamp, role, employer, source, and outcome locally. It never records one-time codes, passwords, or session tokens.

This is the "assist, then confirm" model. It is slower than auto-submit and much easier to trust.

### Login, CAPTCHA, and OTP

- A persistent browser profile is convenient because it keeps the user signed in, but it contains session tokens and must stay local. Never commit it.
- CAPTCHA and security challenges are for the account owner to complete in the browser. Do not solve, bypass, or outsource them.
- If OTP retrieval is implemented, use a dedicated app password stored in a local `.env` file, never a main account password. Do not log the code. Do not send it anywhere. The user should be able to see and approve what the tool is doing. Consider whether email-based OTP retrieval is something you actually need before building it.
- Prefer the site's own email or OTP flow over automated OAuth. Google and other providers may reject automated sign-in flows.

### Forms and unknown fields

A form engine must distinguish:

- **Known:** a value the user has saved and confirmed.
- **Derived:** a value computed from confirmed facts, such as an answer that restates a saved date in a requested format.
- **Unknown:** no reliable answer. Leave it blank and hand it back to the user.
- **Sensitive:** legal declarations, consent, salary expectations, notice period, work authorization, diversity or disability questions, background-check consent, and anything the user should answer personally.

Do not guess the unknown or sensitive categories. Do not auto-check consent boxes. Do not submit a form that still has required unresolved fields.

### Confirmation and idempotency

"Submitted" should mean the employer showed a visible success message, not that the Submit button was clicked. A network error, a validation message, or a CAPTCHA can leave the application incomplete. Before retrying, check whether the application was already received to avoid duplicates. Log the evidence you saw locally.

## Stage 6: Logging and follow-ups

### Local logs

Useful log fields:

- Date and time
- Source and listing URL
- Employer, role, and location
- Status: found, skipped, blocked, left for review, applied, error
- Short reason for the status
- A local screenshot only when needed for debugging, and only in an ignored folder

Never log passwords, one-time codes, cookies, full API keys, or sensitive personal data. Apply a retention period and delete old logs and screenshots. Redact information before sharing a log when asking for help.

### Follow-up automation

A follow-up assistant can read the user's own inbox for messages about applications, classify events such as assessments, interview invitations, rejections, and offers, and turn them into tasks. If you build one:

- Use a dedicated mail App Password and a local `.env`.
- Connect with normal TLS validation.
- Never log message bodies containing personal data.
- Let the user review and approve every outbound message.
- Do not send automated mass follow-ups.
- Do not send messages on the user's behalf without an explicit send action.

The public repository currently provides a tracker and weekly review template instead of an email integration. That keeps the default workflow safe and portable.

## Reference architecture from the private prototype

The toolkit is based on lessons from a private application-automation prototype. The prototype is not included in this repository. Its components map to the general design like this:

| Layer | What it did | Public treatment |
|---|---|---|
| Entry point | A menu to refresh feeds, check sessions, review matches, or run a confirmed application batch | The public helper has a single command with a review queue |
| Profile and answers | A local profile file and question-matching rules for form fields | Templates plus an ignored local config/profile; no personal data in the repository |
| Discovery | Adapters for job sites and remote-first feeds | Only four public remote-first feeds |
| Verification | Remote/WFH signals, language and seniority checks, CV alignment | Simplified configurable filters; human verification required |
| Application engine | A browser opened with per-site profiles to fill supported forms and detect confirmation | Not published; design guidance only |
| Login and OTP | Visible sign-in, persistent profiles, optional local email OTP retrieval | Guidance only; no credentials, no bypassing, no email integration |
| Follow-up engine | Inbox ingestion, event classification, task generation, review, ledger | Tracker and weekly review templates; no email integration |
| Audit trail | Local application log, screenshots, trackers | Local-only outputs, ignored by Git |

Design ideas worth keeping:

- One clear entry point and a dry-run mode by default.
- A hard separation between discovery, verification, and submission.
- Per-site scope and limits so a run is understandable.
- Visible browser sessions for the user's own login and security challenges.
- Leaving unknown answers and consent for review.
- Marking "applied" only after a visible confirmation.
- Preserving source attribution and original links.
- A local audit trail that can be inspected and deleted.

Things that must not be copied into a public repository:

- Personal profile files, resumes, or contact details.
- Hard-coded absolute paths.
- Personal email addresses, app passwords, tokens, or API keys.
- Browser profiles, cookies, session storage, screenshots, or application logs.
- Platform-specific auto-fill scripts that depend on accounts or roles the public cannot verify.
- Any behavior that bypasses a security control or misrepresents the applicant.

## Limitations of keyword-based automation

- It cannot understand whether you are a good fit.
- It cannot verify that an employer or listing is real.
- It cannot tell whether a remote role accepts your country unless the source states it.
- It cannot handle every application form.
- Listings go stale quickly; a "live" feed can include filled roles.
- Sources change their APIs, layouts, and terms.
- A high score can hide a bad role; a low score can hide a good one.

Use the queue to save time finding leads, then spend your judgment on the leads that matter.

## Operational checklist

Before a run:

- [ ] The config matches your current target.
- [ ] Output files and local config are ignored by Git.
- [ ] No secrets are in the repository.
- [ ] You know which sources are enabled and their terms.
- [ ] You are not about to send data to a source you do not trust.

After a run:

- [ ] Read the warnings and counts.
- [ ] Review the queue on the original sites.
- [ ] Add selected roles to your tracker.
- [ ] Delete or ignore generated files and cache as needed.
- [ ] Do not commit generated job queues.

Before any later application assistant is enabled:

- [ ] It is local and opt-in.
- [ ] The user signs in in a visible browser.
- [ ] Unknown and sensitive fields are left for review.
- [ ] There is an explicit per-application confirmation.
- [ ] There is no CAPTCHA bypass, stealth evasion, or credential harvesting.
- [ ] Logs exclude OTPs, tokens, and secrets.
- [ ] A security and terms review has been completed.

## Related documents

- [Automation helper usage](../automation/README.md)
- [Security and privacy](SECURITY-AND-PRIVACY.md)
- [Repository roadmap](REPOSITORY-ROADMAP.md)
- [Job search playbook](JOB-SEARCH-PLAYBOOK.md)
