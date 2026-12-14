# Where to find jobs

This is a directory of source types and example sites, not a list of live vacancies. Any source can contain stale, duplicated, or fake listings. Use several sources, verify each opportunity, and apply on the employer's official site.

## Start with employers

The best source is often the employer itself.

- **Careers page:** Find the employer's official careers page and check it weekly. Many roles are posted there before or instead of on boards.
- **Job alerts:** Set alerts on the employer's careers page or applicant-tracking system for your target role families.
- **Target list:** Keep 20-40 employers in your private notes and record why you want to work there. See the [job search playbook](JOB-SEARCH-PLAYBOOK.md).
- **Applicant-tracking systems:** Employers often use systems such as Greenhouse, Lever, Ashby, or Workable. Follow the link from the employer's careers page rather than an unverified third-party link.

## Job boards

### India-focused boards

These boards are examples to check manually. Their search pages, accounts, and terms differ. The public discovery helper does not automate them.

| Source | Useful for | Notes |
|---|---|---|
| Internshala | Internships, entry-level roles, remote and work-from-home listings | Check the location and work-arrangement text, not only the "work from home" tag |
| Naukri | Broad India roles, including operations, support, and sales | Use the remote/work-from-home filters and recheck the listing |
| Foundit (formerly Monster India) | Broad India roles and remote searches | Search results change quickly; verify the employer and the official application route |
| Cutshort | Startup roles, often with chat or questionnaire steps | Some roles use chat-based applications and assessments; check the process and response timeline |
| Wellfound | Startup roles, including remote positions | Confirm country eligibility and whether the role is truly remote |
| Uplers | Curated roles, sometimes remote | Treat a generic talent-network signup as a profile, not a job application; use specific vacancy links |

Use the site's own search and alerts. Do not give a third-party tool your password, one-time codes, or session cookies.

### Remote-first boards

| Source | Feed used by the helper | Notes |
|---|---|---|
| Remotive | Public remote-jobs API | Preserves the original listing link; follow the listing's Apply link |
| Remote OK | Public JSON feed | Preserves the source `apply_url` and listing link |
| We Work Remotely | Public RSS feed | Preserves the listing link and region |
| Himalayas | Public JSON search filtered by country | Uses the exact `applicationLink` supplied by the feed |

"Remote-first" does not mean "open to every country." Check the location, timezone, and country eligibility in the listing. The helper's source notes and attribution rules are in [automation/README.md](../automation/README.md).

### General and professional networks

- **LinkedIn Jobs** and similar professional networks can be useful for searching and alerts. Apply through the employer's official route, and do not connect an auto-apply extension you have not reviewed.
- **Company and industry communities:** Newsletters, alumni groups, professional associations, and community job channels often post early roles. Confirm the employer and the application link independently.
- **Recruiters:** A recruiter can be helpful, but confirm which employer they are working with and whether they are authorized to recruit for the role. Do not pay a recruiter or share sensitive documents early.

## Search terms that help

Search by role family, not only by one title. Try combinations such as:

- `operations associate remote India`
- `business operations work from home`
- `customer success remote India`
- `customer support work from home`
- `inside sales remote India`
- `founder's office remote`
- `project coordinator remote India`
- `vendor operations remote`
- `partnerships associate remote`
- `data operations work from home`

Also try related titles: coordinator, associate, executive, specialist, analyst, and manager (if your experience supports it). Read the responsibilities, not just the title. Remove a filter if it is hiding good roles, and add one if your queue is full of poor fits.

## How to use a source well

1. Pick three or four sources that fit your target. Do not try to monitor everything.
2. Search with several related titles. Save the original listing link, not just a search-results page.
3. Record the source and date found in your private tracker.
4. Verify the listing with the [job verification checklist](../templates/job-verification-checklist.md).
5. Apply on the employer's official site and record what you submitted.
6. Check the source again later and update or close stale entries.

## Evaluating a source

- Does it link to the employer's own careers page or a legitimate applicant-tracking system?
- Does it show a posting date or a last-checked date?
- Does it state the location, work arrangement, employment type, and country eligibility?
- Can you find the same role on the employer's site or through another reliable channel?
- Does the source explain how it handles personal data, resumes, and account credentials?
- Do its terms allow the way you plan to use it? Do not scrape behind a login or automate a site that prohibits it.
- If a source asks for payment to view or apply, treat that as a strong warning sign.

## Not every posting is a real job

No source is guaranteed to be current, complete, or legitimate. Some listings are stale, some are reposted without permission, and some are scams. Read [Security and privacy](SECURITY-AND-PRIVACY.md) before sharing sensitive information, and use the [verification checklist](../templates/job-verification-checklist.md) before applying.

## Contributing a source

If you want to add a source to the helper, it must be a documented public feed or API with acceptable terms, attribution requirements, and rate limits. See [automation/README.md](../automation/README.md) and [CONTRIBUTING.md](../CONTRIBUTING.md). Adding a source to this directory does not mean the project endorses automated access to it.
