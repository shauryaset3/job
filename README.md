# Job Search Toolkit

A free, reusable toolkit for running a focused job search and sharing job openings. It combines a practical playbook, private-by-default templates, a community job board on GitHub Issues, and an optional discovery helper that reads public job feeds and builds a review queue.

**This repository does not submit job applications for you.** The discovery helper only fetches public listings, filters them, and writes a shortlist. You verify each listing and apply through the employer's official website.

This repository is a community resource, not a recruiter or employer. Listings are shared by contributors and are not guaranteed to be current, legitimate, or suitable for every applicant.

## Start here

| If you want to... | Read this |
|---|---|
| Set up and use the toolkit step by step | [Getting started](docs/GETTING-STARTED.md) |
| Improve how you search, apply, interview, and negotiate | [Job search playbook](docs/JOB-SEARCH-PLAYBOOK.md) |
| Find job boards, remote feeds, and employer sources | [Where to find jobs](docs/JOB-SOURCES.md) |
| Follow a structured 90-day plan | [Plan of action](docs/PLAN-OF-ACTION.md) |
| Understand how job-search automation works | [Automation guide](docs/AUTOMATION.md) |
| Protect your personal data and avoid scams | [Security and privacy](docs/SECURITY-AND-PRIVACY.md) |
| See what is planned for the repository | [Repository roadmap](docs/REPOSITORY-ROADMAP.md) |
| Run the public-feed discovery helper | [Automation helper](automation/README.md) |
| Share or verify a job opening | [Contributing](CONTRIBUTING.md) |

## Quick start

1. Fork this repository on GitHub, clone your fork, or download it. To contribute back, work from a fork.
2. Copy `templates/profile-template.md` to `profile.md` and fill it in on your computer. `profile.md` is ignored by Git, so your personal details are not included in commits by default.
3. Copy `templates/application-tracker.csv` to `applications.csv` and record opportunities and follow-ups.
4. Read [Getting started](docs/GETTING-STARTED.md) and build a short target list of roles, employers, and sources.
5. Optionally run the discovery helper to build a review queue from public feeds. See [automation/README.md](automation/README.md).
6. Verify every listing, tailor your resume and application, and submit it yourself on the employer's official site.
7. Track follow-ups and review your results each week.

Do not commit a filled-in profile, resume, application tracker, outreach log, browser profile, or other private information to a public repository. Review your changes before pushing. Ignore rules are a safeguard, not a substitute for checking.

## How it fits together

```text
official career pages and public job feeds
                    |
                    v
        optional discovery helper
     (fetch, normalize, filter, rank)
                    |
                    v
          review queue (CSV/Markdown)
                    |
                    v
   you verify the listing and the employer
                    |
                    v
   you tailor your resume and submit
        on the official application site
                    |
                    v
   application tracker and weekly review
```

The helper ranks listings using keyword rules and a simple score. A high score is **not** evidence that a job is real, current, or a good fit. Always verify before applying.

## What's included

- `docs/` - usage guide, job-search playbook, 90-day plan, automation architecture, privacy guidance, and roadmap
- `templates/profile-template.md` - blank profile worksheet to customize locally
- `templates/application-tracker.csv` - application and follow-up tracker
- `templates/outreach-tracker.csv` - networking and referral tracker
- `templates/job-verification-checklist.md` - checks before you apply
- `templates/resume-tailoring-checklist.md` - quick customization checklist
- `templates/cover-letter-template.md` - reusable cover-note structure
- `templates/interview-prep.md` - STAR stories, research, and questions
- `templates/weekly-review.md` - weekly metrics and planning worksheet
- `automation/` - optional Node.js helper for public job feeds (no login, no auto-submission)
- `.github/ISSUE_TEMPLATE/job-posting.yml` - structured job-listing form

## Find and apply safely

- Confirm the role is still open and that the employer and application domain are genuine.
- Treat compensation, location, remote-work, and visa details as claims to verify with the employer.
- Be cautious of requests for payment, financial account credentials, one-time codes, or sensitive identity documents early in the process.
- Do not post personal contact details, resumes, or application documents in public issues.
- Close or report outdated or suspicious listings using the issue discussion.
- Never share passwords, one-time codes, API keys, or session cookies, including with a "recruiter" or a tool you did not write or review.
- Check platform terms before using any automation. The included helper only reads public job feeds. It does not log in, fill forms, or submit applications.

## Share an opportunity

Employers and community members can open an issue using the **Job Posting** template. Include a direct, official application link and enough information for applicants to assess the role. Do not include applicant data or confidential information.

See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## Scope and limitations

- This is a toolkit and documentation project, not an employment agency or job guarantee.
- Listings and feed data can be stale, incomplete, duplicated, or wrong.
- The discovery helper uses keyword matching and heuristics. It cannot judge your fit and it cannot verify an employer.
- The repository intentionally does not include automatic application submission, CAPTCHA bypassing, credential collection, or scraping behind a login.
- The road to a job still includes human judgment, truthful applications, and conversations with people.

## License

No license has been chosen yet. See the [repository roadmap](docs/REPOSITORY-ROADMAP.md) for the decision and next steps.
