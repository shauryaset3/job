# Contributing

Contributions that make job searching safer and more useful are welcome.

## Share a job opening

1. Open a new issue and choose **Job Posting**.
2. Provide the employer's official careers page or application link.
3. Check that the application link works and the role appears open when you post.
4. Update or close the issue if the role changes or is filled.

Listings are community-submitted and are not endorsed or guaranteed by repository maintainers. Do not post personal information about applicants, private recruiter conversations, or confidential material.

## Report a problem

If a listing appears closed, misleading, or suspicious, comment on its issue with the listing URL and a brief explanation. Do not post anyone's private information.

Security and privacy reports are handled under [Security and privacy](docs/SECURITY-AND-PRIVACY.md). If you find an exposed secret or personal data in the repository, do not repeat it in a public issue. Report it privately to the maintainer through GitHub if possible.

## Improve the toolkit

Pull requests for clearer guidance, accessible templates, documentation fixes, and safe automation are welcome. Keep examples generic and never include real people's contact information, resumes, credentials, cookies, or application records.

Useful contribution areas:

- Fix inaccurate instructions or broken links.
- Improve templates without adding personal data.
- Add tests for the discovery helper.
- Add support for a public job feed with clear attribution and terms.
- Improve the verification and moderation process for job issues.

Automation contributions must follow these rules:

- Read only public data, or data the user explicitly owns and has authorized you to access.
- Do not include automatic application submission, CAPTCHA bypassing, stealth/anti-detection techniques, forged answers, or credential harvesting.
- Do not collect or transmit personal data, resumes, cookies, passwords, one-time codes, or browser profiles.
- Respect source terms, rate limits, and attribution requirements. Document them in the pull request.
- Keep the human in the loop. Leave unknown answers, legal declarations, compensation expectations, and consent for the person to review.
- Include tests for parsing, filtering, scoring, and duplicate handling when you change the helper.
- Start with a dry run or read-only behavior. Explain any write or network action in the pull request.

## Testing the automation helper

The helper has no runtime dependencies beyond Node.js 20 or newer.

```bash
cd automation
npm test
npm run discover
```

`npm run discover` writes `job-queue.csv` and `job-queue.md` to the repository root. Both are ignored by Git. Review the generated files and do not commit them.

## Protect your own information

Keep your completed `profile.md`, `applications.csv`, `outreach.csv`, resume, cover letters, browser profiles, logs, and screenshots local. Before opening a pull request or pushing changes, inspect the files being published and remove any personal or confidential data.

A quick check:

```bash
git status --short
git diff --cached
```

If a secret or personal data was committed, treat it as exposed: rotate the secret, remove it from Git history, and notify the maintainer. See [Security and privacy](docs/SECURITY-AND-PRIVACY.md).

## Pull requests

- Keep pull requests small and focused.
- Describe what changed, why, and how you tested it.
- Confirm that you have not included personal data, credentials, or generated outputs.
- Link to the source terms or documentation if you add a new feed.
- Be patient and constructive in review.

## Roadmap

See [Repository roadmap](docs/REPOSITORY-ROADMAP.md) for current priorities and open decisions.
