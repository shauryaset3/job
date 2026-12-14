# Security and privacy

A job search creates lots of personal data: your resume, phone number, email, application history, salary expectations, copies of identity documents, interview notes, and sometimes account credentials. Treat that data as private. This guide explains what to keep out of the repository and how to recognize common scams.

## The rule

Public repository content should be useful to anyone and harmful to no one. If a file contains information that identifies you or another person, a credential, or a private conversation, it stays local.

## Never commit

- Filled-in `profile.md`, `applications.csv`, `outreach.csv`, weekly reviews, or interview notes.
- Resumes, CVs, cover letters, portfolios, or work samples unless they are deliberately public and sanitized.
- Passwords, one-time codes, recovery codes, API keys, access tokens, or `.env` files.
- Cookies, browser profiles, session storage, or authentication state.
- Application logs, screenshots of forms, recruiter messages, or email exports.
- Government IDs, bank details, tax documents, payslips, or background-check documents.
- Personal data about references, recruiters, colleagues, or other applicants.
- Confidential employer documents or customer data.

The root `.gitignore` covers the main private filenames and generated outputs. It is a convenience, not a guarantee. Check what you are staging before you commit.

## Private files and where they belong

| Data | Suggested location | Repository status |
|---|---|---|
| Profile and target statement | `profile.md` in your local copy | Ignored |
| Applications and follow-ups | `applications.csv` | Ignored |
| Networking and referrals | `outreach.csv` | Ignored |
| Weekly review | `weekly-review.md` | Ignored |
| Interview preparation | `interview-prep.md` | Ignored |
| Resume and cover letters | Outside the repo or ignored root-level names | Ignored by root patterns |
| Helper settings | `automation/config.json` | Ignored |
| Secrets | A local `.env`, outside version control | Ignored; do not copy to examples |
| Browser profiles and cookies | Local machine only | Ignored |
| Helper cache and queue output | `automation/.cache/`, `job-queue.*` | Ignored |

If you use the repository on a shared computer, keep personal files in an encrypted or access-controlled location and sign out after use.

## Passing secrets safely

- Use a password manager for job-site accounts.
- Use multi-factor authentication where available. Do not share one-time codes with anyone.
- If a local tool needs an email app password, generate a dedicated app password, store it only in a local `.env`, and confirm the `.env` file is ignored. Never put a regular account password in a script.
- Do not paste secrets into issues, pull requests, screenshots, chat messages, or AI prompts.
- Revoke app passwords you no longer need.
- Prefer the site's normal sign-in flow. Some providers may block automated or embedded sign-in; that is a reason to use the normal flow, not to bypass it.
- A browser profile is sensitive. It can contain cookies that keep you logged in. Do not zip, share, or commit it.

## Check before you push

From the repository root:

```bash
git status --short
git diff
git diff --cached
```

Look for:

- New or modified files that contain your name, contact details, employer, salary, or application history.
- `.env`, cookies, browser-profile files, logs, screenshots, or cache output.
- Unfamiliar files that came from a tutorial or a generated folder.
- Changes that were supposed to stay local.

A useful search, adjusted for terms that matter to you:

```bash
git grep -n -I -E "(my.email@example.com|my-phone|my-company|api[_-]?key|password|secret)"
```

Only search your own private data locally. Do not paste the output into a public issue.

If you use pre-commit hooks, a secret scanner, or a tool such as `git-secrets`, add it. Do not rely on a single tool; read the diff.

## If something leaks

Treat a committed secret or personal data as exposed, even if you delete it in the next commit.

1. **Secrets:** revoke or rotate the password, app password, token, or key immediately. Sign out of active sessions if your account offers that. Check for misuse.
2. **Personal data:** assess what is exposed. If it creates a risk, tell the affected person. Consider identity-protection steps appropriate to your situation.
3. **Repository:** remove the content from the working tree and from Git history, then force-push the cleaned history with coordination from the maintainer. A normal commit that deletes the file leaves it in history.
4. **Report:** if the repository has a private vulnerability-reporting or maintainer contact route, use it. Do not paste the leaked secret into a public issue.
5. **Recheck forks and caches:** other forks, caches, and screenshots may retain the old content. Ask for their removal where possible.
6. **Learn:** add the filename or pattern to `.gitignore` and run a check before the next push.

Tools such as `git filter-repo` or BFG can rewrite history. They are powerful; make a backup, coordinate with collaborators, and do not force-push other people's work without agreement.

## Job-listing safety

Verify the employer independent of the listing. Use the employer's own website or an official company domain, and look for the role on their careers page. Be cautious when:

- The only contact is a free public email address or a messaging app number.
- The listing is missing the employer's name or the company has no verifiable presence.
- The application URL does not match the employer's domain and is not a known applicant-tracking system linked by the employer.
- The recruiter asks for payment, a deposit, equipment purchase, gift cards, or cryptocurrency.
- The recruiter asks for bank passwords, card details, one-time codes, or a "test transfer."
- You are asked for Aadhaar, PAN, passport, bank details, or other sensitive documents before a verified offer.
- The interview is very short, has no substantive questions, and results in an immediate offer.
- The offer is unusually high for the role and your experience.
- You are pressured to decide immediately or told to keep the process secret.
- You are asked to do a large unpaid "test" or pay for training.
- The employer wants to send you a check to buy equipment. This is a common fake-check scam.
- The job requires you to recruit other people to earn money, or the pay depends mainly on recruiting.
- The website has copy errors, dead links, or a domain that imitates a real company.

Do not share passwords or one-time codes with a recruiter, "HR," "IT," or a verification service. A real employer does not need them. Do not share your screen during an interview if it exposes personal accounts, and do not install software from an untrusted link for a "test."

Use a separate email address for job applications if that helps you manage spam. Keep your primary accounts protected and consider whether your resume needs your full home address (usually it does not).

## Remote-work-specific checks

- Confirm the employer's legal entity and where the job is based.
- Confirm whether you would be an employee, contractor, or employer-of-record arrangement, and in which country.
- Ask how taxes, benefits, and work authorization would be handled.
- Confirm payment currency, schedule, and method. Do not accept payment terms that require you to pay first.
- Use company-issued equipment where possible. Keep your personal accounts separate from work accounts.
- Check whether the employer requires background checks or device management, and understand what they involve before agreeing.

If you are in India and applying to an international remote role, verify whether the employer can legally hire you and how the arrangement is structured. Get the important terms in writing. Never share Aadhaar, PAN, bank details, or identity documents before you have verified the employer and the reason for the request.

## Automation-specific safety

- Use only public data or data you own and have authorized access to.
- Check platform terms before automating any site. Some sites prohibit automated access or application submission.
- Respect rate limits. Do not overload a service.
- Do not automate CAPTCHA, anti-bot challenges, or sign-in security.
- Do not store session cookies or credentials in a public tool.
- Do not auto-send messages or applications. Keep a human review step.
- Do not use automation to fabricate experience or to submit inconsistent answers.
- Log only what you need. Delete logs and screenshots on a schedule.

The [automation guide](AUTOMATION.md) explains the design in more detail.

## Third-party tools and AI assistants

- Do not paste resumes, ID documents, or private application data into a service you have not evaluated.
- Check whether a tool trains on your data. Use settings that limit retention where available.
- Keep a local copy of your own facts so you are not dependent on a single service.
- Read every generated word before sending it. You are responsible for the accuracy of your application.
- Do not let an assistant invent an employer, credential, salary history, degree, or legal answer.

## Reporting

For a suspicious or outdated job listing, comment on its issue with the listing URL and a brief explanation. For a leaked secret or personal data, use a private reporting route to the maintainer if one is available. Do not repeat the sensitive content publicly.

If you are not sure whether something is safe to share, do not share it yet. Ask a trusted person or the maintainer without including the sensitive content itself.
