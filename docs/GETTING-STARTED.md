# Getting started

This guide takes you from a fresh copy of the repository to a working job-search routine. It should take about 45-60 minutes for the first setup. You do not need to know how to code to use the templates and the playbook. Node.js 20 or newer is only needed for the optional discovery helper.

## 1. Make your own copy

Choose one:

- **Fork on GitHub** if you want to keep a public copy under your own account. This is the best option if you may contribute improvements back.
- **Clone your fork** to work locally.
- **Download the repository as a ZIP** if you do not use Git. Keep the folder somewhere private.

Example commands:

```bash
# Replace <your-username> with your GitHub username after forking
git clone https://github.com/<your-username>/job.git
cd job
```

```powershell
# Windows PowerShell
git clone https://github.com/<your-username>/job.git
Set-Location job
```

Your local copy will hold personal information. Never push the filled-in files to the public repository, even if the ignore rules are in place. Review `git status` before every push.

## 2. Create your private working files

Copy the blank templates to the repository root, keeping the exact names shown. The root-level names are ignored by Git so they are less likely to be committed by accident.

| Copy this template | To this local file | Purpose |
|---|---|---|
| `templates/profile-template.md` | `profile.md` | Your experience, targets, and reusable application answers |
| `templates/application-tracker.csv` | `applications.csv` | Every role you consider, apply to, or hear back from |
| `templates/outreach-tracker.csv` | `outreach.csv` | People you contact and follow up with |
| `templates/weekly-review.md` | `weekly-review.md` | Weekly metrics and next-week plan |
| `templates/interview-prep.md` | `interview-prep.md` | STAR stories, company research, and questions |

macOS or Linux:

```bash
cp templates/profile-template.md profile.md
cp templates/application-tracker.csv applications.csv
cp templates/outreach-tracker.csv outreach.csv
cp templates/weekly-review.md weekly-review.md
cp templates/interview-prep.md interview-prep.md
```

Windows PowerShell:

```powershell
Copy-Item templates\profile-template.md profile.md
Copy-Item templates\application-tracker.csv applications.csv
Copy-Item templates\outreach-tracker.csv outreach.csv
Copy-Item templates\weekly-review.md weekly-review.md
Copy-Item templates\interview-prep.md interview-prep.md
```

Do not use `git add -f` on these files. If you keep a resume or cover letters in the repository folder, keep them in ignored root-level filenames such as `resume.pdf` or `cover-letter-acme.md`, or outside the repository entirely.

## 3. Fill in your profile

Open `profile.md` and complete it with facts:

- Contact details you are comfortable using for applications.
- Target role families, seniority, locations, work arrangement, and employment type.
- A short professional summary.
- Skills and tools you can honestly use.
- Experience with measurable outcomes.
- Education and certifications.
- Reusable answers for common application questions.

Keep the profile truthful and specific. Do not include your date of birth, government ID numbers, bank details, or passwords. You can add those only to a specific employer's secure application form when you have verified the employer and the form.

Write your results as evidence, not adjectives. "Reduced turnaround time by 30% for a 12-person team" is stronger than "hard-working operations professional."

## 4. Define your target

Use the job-preferences section of your profile to write down:

- **Two or three primary role families.** For example: operations, customer success, and business development.
- **One stretch role family** if you want one.
- **Must-haves:** remote, location eligibility, salary floor, full-time vs contract, timezone.
- **Deal-breakers:** on-site, frequent travel, certain industries, unpaid trials, unclear pay.
- **Your current evidence:** the experience and outcomes that support this target.

A useful target is specific enough to reject roles that do not fit. "Any remote job" is not a target; it makes every listing look relevant and burns your time.

Record the target in your profile and, if you use the discovery helper, translate it into the helper's configuration. The helper can only apply rules you give it.

## 5. Find opportunities

Use more than one channel. Job boards are a discovery tool, not a strategy on their own.

- **Official careers pages** of employers on your target list.
- **Referrals and direct outreach** to people who work at those employers.
- **Community job posts**, including the Issues in this repository.
- **Job boards and public feeds.** The helper supports Remotive, Remote OK, We Work Remotely, and Himalayas. It is intended as a starting point, not a complete source list.
- **Recruiters** who work with employers you can verify.

See [Where to find jobs](JOB-SOURCES.md) for a directory of example sources and search tips.

For each opportunity, capture the role, employer, source, listing URL, official application URL, location, work arrangement, date found, and a link to the original listing. Put it in `applications.csv` before or while you apply.

Check the [job verification checklist](../templates/job-verification-checklist.md) before spending time on an application. Prefer postings with a named employer, a live official application page, clear responsibilities, and a process that does not ask for money or sensitive documents up front.

## 6. Optionally build a review queue with the helper

The discovery helper is optional. It fetches public job feeds, removes roles that do not match your location and keyword rules, ranks the rest, and writes two local files:

- `job-queue.csv` for spreadsheet review and filtering.
- `job-queue.md` for a quick reading list with links.

It does **not** log in to any site, apply to any job, or send your profile anywhere.

Requirements: Node.js 20 or newer. There are no package installs.

```bash
cd automation
cp config.example.json config.json
# edit config.json to match your target
npm run discover
cd ..
```

```powershell
cd automation
Copy-Item config.example.json config.json
# edit config.json to match your target
npm run discover
cd ..
```

Start with 10-20 roles from the queue. Read the listing on the original site. Do not apply just because the score is high. The score is a keyword rule, not a judgment about you or the employer.

See [automation/README.md](../automation/README.md) for all configuration options and source limitations.

## 7. Verify every listing

Before applying:

- Is the employer real, with a website, careers page, and people who can be verified?
- Does the application link live on the employer's domain or on a known applicant-tracking system linked from the employer's careers page?
- Is the role still open, and when was it posted or last checked?
- Is it actually remote and are you eligible to work from your country?
- Is the compensation, employment type, and timezone realistic and stated clearly?
- Does the process make sense? No fees, no crypto, no "buy a starter kit," no requests for passwords or one-time codes, no government ID or bank details before an offer.
- Is there a named person or a real company contact for questions?

If any answer is unclear, slow down or skip it. A missed opportunity is cheaper than a scam or a bad fit.

## 8. Tailor and apply

For each role you choose to pursue:

1. Read the listing twice and identify the three or four most important requirements.
2. Adjust the top third of your resume so the relevant evidence is easy to find.
3. Use the employer's exact language for skills you actually have.
4. Write a short, specific cover note: why this role, why this employer, and the most relevant proof. The template is a structure, not a script to copy unchanged.
5. Fill in every application field truthfully. If you do not know an answer, leave it for later or ask; do not guess salary, notice period, eligibility, or legal declarations.
6. Submit on the official site yourself. Save a confirmation or copy of the submitted material.
7. Update `applications.csv` with the date, status, next step, and follow-up date.

Do not send the same generic application to every employer. Quality and specificity matter more than volume. For a fuller process, use the [job search playbook](JOB-SEARCH-PLAYBOOK.md).

## 9. Follow up

A short, polite follow-up is normal after 5-7 business days if the employer's process does not give a timeline. Keep it to a few sentences:

- Remind them of the role and when you applied.
- Reiterate one relevant qualification.
- Ask whether they need anything else.
- Thank them for their time.

Do not follow up repeatedly in a short period. Record the date and result in `applications.csv` and `outreach.csv`. If the employer says no, update the status and move on.

## 10. Review weekly

Once a week, spend 20-30 minutes with `weekly-review.md`:

- Count applications sent, responses, first interviews, later interviews, and offers.
- Review what is converting and what is not.
- Update stale applications and follow-ups.
- Plan the next week's applications, outreach, and learning.

If you are not getting responses, the problem is often targeting, positioning, or the top of the resume. If you get first interviews but not second interviews, focus on interview evidence and role-fit stories. Keep the review factual. Change one or two things at a time.

## 11. Protect your data

Never commit:

- Filled `profile.md`, applications, outreach logs, resumes, or cover letters.
- Passwords, one-time codes, API keys, `.env` files, cookies, or session data.
- Browser profiles, screenshots of application forms, or logs containing personal data.
- Personal data about anyone else, including recruiters and references.

Read [Security and privacy](SECURITY-AND-PRIVACY.md) for the full list and for what to do if something leaks.

## Repository map

| Path | What it is |
|---|---|
| `README.md` | Project overview and quick start |
| `docs/` | Guides, playbook, plan, automation design, privacy, and roadmap |
| `templates/` | Blank, reusable worksheets and trackers |
| `automation/` | Optional public-feed discovery helper and its documentation |
| `.github/ISSUE_TEMPLATE/` | Community job-posting form |
| `CONTRIBUTING.md` | How to contribute safely |

## Frequently asked questions

**Do I need to know how to code?** No. The templates and playbook work without the helper. The helper is optional and uses a configuration file rather than code changes.

**Does this apply to jobs automatically?** No. It is designed to keep the decision and submission with you. The helper only builds a review queue from public feeds.

**Can I use it outside India?** Yes. The playbook is general. The example helper configuration targets India and remote roles; edit the location, role, and keyword rules for your market.

**Is this repository an employer or recruiter?** No. Job issues are community posts. Verify every listing independently.

**Where do I report a bad listing or a leaked secret?** For a bad listing, comment on the issue. For a secret or personal data, follow [Security and privacy](SECURITY-AND-PRIVACY.md) and avoid repeating the sensitive content in public.
