import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  canonicalUrl,
  containsTerm,
  csvEscape,
  dedupeJobs,
  exclusionReason,
  himalayasEligibility,
  htmlToText,
  locationEligibility,
  scoreJob
} from '../src/lib.mjs';
import {
  adaptHimalayas,
  adaptRemoteOk,
  adaptRemotive,
  adaptWwrRss,
  parseWwrRss
} from '../src/sources.mjs';

const config = JSON.parse(
  readFileSync(new URL('../config.example.json', import.meta.url), 'utf8')
);

test('htmlToText strips markup and decodes entities', () => {
  const text = htmlToText(
    '<div><script>alert("x")</script><p>Hello&nbsp;<strong>world</strong> &amp; team</p></div>'
  );
  assert.equal(text, 'Hello world & team');
});

test('containsTerm respects word boundaries and simple plurals', () => {
  assert.equal(containsTerm('Senior Operations Manager', 'operations'), true);
  assert.equal(containsTerm('We need SOPs for the team', 'sop'), true);
  assert.equal(containsTerm('This role requires seniority', 'senior'), false);
  assert.equal(containsTerm('British Indian Ocean Territory', 'india'), false);
  assert.equal(containsTerm('Founder\u2019s Office', "founder's office"), true);
});

test('location rule accepts target and global terms, rejects others', () => {
  assert.equal(locationEligibility('Worldwide', config).eligible, true);
  assert.equal(locationEligibility('India', config).eligible, true);
  assert.equal(locationEligibility('Bengaluru', config).eligible, true);
  assert.equal(locationEligibility('US Only', config).eligible, false);
  assert.equal(locationEligibility('Europe only', config).eligible, false);
  assert.equal(locationEligibility('', config).eligible, false);
});

test('Himalayas restrictions allow unrestricted and India roles only', () => {
  assert.equal(himalayasEligibility([], config).eligible, true);
  assert.equal(himalayasEligibility(['India'], config).eligible, true);
  assert.equal(himalayasEligibility(['India', 'United States'], config).eligible, true);
  assert.equal(himalayasEligibility(['United States'], config).eligible, false);
  assert.equal(
    himalayasEligibility(['British Indian Ocean Territory'], config).eligible,
    false
  );
});

test('exclusions apply to title and text separately', () => {
  assert.match(
    exclusionReason(
      { title: 'Senior Software Engineer', descriptionText: '', tags: [] },
      config
    ) ?? '',
    /Excluded title term/
  );
  assert.match(
    exclusionReason(
      {
        title: 'Operations Associate',
        descriptionText: 'This is an on-site only role.',
        tags: []
      },
      config
    ) ?? '',
    /Excluded text term/
  );
  assert.equal(
    exclusionReason(
      { title: 'Operations Associate', descriptionText: 'Remote role', tags: [] },
      config
    ),
    null
  );
});

test('scoring rewards title matches and lists reasons', () => {
  const result = scoreJob(
    {
      title: 'Operations Associate',
      descriptionText: 'Use Excel, CRM, and reporting to support SOPs.',
      tags: []
    },
    config
  );
  assert.ok(result.score >= 8);
  assert.ok(result.titleMatches.includes('operations associate'));
  assert.ok(result.reasons.some((reason) => reason.includes('operations associate')));
  assert.ok(result.reasons.some((reason) => reason.includes('sop')));
});

test('duplicate handling keeps the higher-scored record', () => {
  const jobs = [
    {
      title: 'Operations Associate',
      company: 'Acme',
      location: 'India',
      listingUrl: 'https://example.com/job?utm_source=a',
      applyUrl: 'https://example.com/job?utm_source=a',
      score: 4,
      postedAt: '2026-01-01T00:00:00.000Z'
    },
    {
      title: 'Operations Associate',
      company: 'Acme',
      location: 'India',
      listingUrl: 'https://example.com/job',
      applyUrl: 'https://example.com/job',
      score: 9,
      postedAt: '2026-01-02T00:00:00.000Z'
    }
  ];
  const deduped = dedupeJobs(jobs);
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].score, 9);
});

test('canonicalUrl drops tracking parameters and fragments', () => {
  assert.equal(
    canonicalUrl('https://example.com/job?utm_source=feed&ref=nav#apply'),
    'https://example.com/job'
  );
});

test('csvEscape quotes commas and quotes', () => {
  assert.equal(csvEscape('Remote, India'), '"Remote, India"');
  assert.equal(csvEscape('Say "hello"'), '"Say ""hello"""');
  assert.equal(csvEscape('plain'), 'plain');
});

test('Remotive adapter preserves listing details and eligibility', () => {
  const jobs = adaptRemotive(
    {
      jobs: [
        {
          id: 1,
          url: 'https://remotive.com/remote-jobs/operations/operations-associate-1',
          title: 'Operations Associate',
          company_name: 'Acme',
          candidate_required_location: 'India',
          publication_date: '2026-12-01T10:00:00',
          description: '<p>Excel and <strong>customer success</strong> work.</p>',
          tags: ['excel']
        }
      ]
    },
    config
  );
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].source, 'Remotive');
  assert.equal(jobs[0].locationEligible, true);
  assert.equal(jobs[0].descriptionText, 'Excel and customer success work.');
  assert.equal(jobs[0].applyUrl, jobs[0].listingUrl);
});

test('Remote OK adapter ignores feed metadata entries', () => {
  const jobs = adaptRemoteOk(
    [
      { legal: 'Attribution terms' },
      {
        id: '2',
        position: 'Customer Success Associate',
        company: 'Beta',
        location: 'Worldwide',
        date: '2026-12-02T10:00:00+00:00',
        url: 'https://remoteok.com/remote-jobs/2',
        apply_url: 'https://example.com/apply/2',
        description: '<p>CRM and onboarding.</p>',
        tags: ['customer support']
      }
    ],
    config
  );
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].applyUrl, 'https://example.com/apply/2');
  assert.equal(jobs[0].locationEligible, true);
});

test('Himalayas adapter keeps the exact application link', () => {
  const jobs = adaptHimalayas(
    {
      jobs: [
        {
          title: 'Operations Coordinator',
          companyName: 'Gamma',
          locationRestrictions: [],
          categories: ['Operations'],
          parentCategories: ['Operations'],
          seniority: ['Entry-level'],
          pubDate: 1796167736,
          guid: 'https://himalayas.app/companies/gamma/jobs/operations-coordinator',
          applicationLink:
            'https://himalayas.app/companies/gamma/jobs/operations-coordinator?utm_source=api',
          description: '<p>Project coordination and reporting.</p>'
        }
      ]
    },
    config
  );
  assert.equal(jobs.length, 1);
  assert.equal(
    jobs[0].applyUrl,
    'https://himalayas.app/companies/gamma/jobs/operations-coordinator?utm_source=api'
  );
  assert.equal(jobs[0].locationEligible, true);
  assert.equal(jobs[0].postedAt, '2026-12-01T23:28:56.000Z');
});

test('We Work Remotely RSS parsing splits employer and role', () => {
  const xml = `<rss><channel><item>
    <title>Delta: Business Development Associate</title>
    <region>Anywhere in the World</region>
    <description><![CDATA[<p>Remote sales role with CRM work.</p>]]></description>
    <pubDate>Wed, 09 Dec 2026 15:54:32 +0000</pubDate>
    <guid>https://weworkremotely.com/remote-jobs/delta-business-development-associate</guid>
    <link>https://weworkremotely.com/remote-jobs/delta-business-development-associate?utm_source=rss</link>
    <category>Sales</category>
    <type>Full-Time</type>
    <skills>Sales</skills>
  </item></channel></rss>`;
  const parsed = parseWwrRss(xml);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].company, 'Delta');
  assert.equal(parsed[0].title, 'Business Development Associate');
  const jobs = adaptWwrRss(xml, config);
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].locationEligible, true);
  assert.equal(jobs[0].descriptionText, 'Remote sales role with CRM work.');
});
