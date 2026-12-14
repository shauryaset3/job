import {
  dateToIso,
  decodeHtml,
  himalayasEligibility,
  htmlToText,
  isHttpUrl,
  locationEligibility,
  normalizeSpace,
  timestampToIso
} from './lib.mjs';

export const USER_AGENT = 'job-search-toolkit/0.1 (public job feed reader; no automated applications)';

function clean(value) {
  return normalizeSpace(decodeHtml(value ?? ''));
}

function fetchedAt() {
  return new Date().toISOString();
}

function keepValidJobs(jobs) {
  return jobs.filter(
    (job) =>
      job.title &&
      job.company &&
      isHttpUrl(job.listingUrl) &&
      isHttpUrl(job.applyUrl)
  );
}

export async function fetchSourceText(url, config) {
  const timeoutMs = Number(config.requestTimeoutMs) || 30000;
  const response = await fetch(url, {
    headers: {
      'user-agent': USER_AGENT,
      accept: 'application/json, application/rss+xml, application/xml, text/xml, */*'
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
  }
  return response.text();
}

export function adaptRemotive(payload, config) {
  if (!payload || !Array.isArray(payload.jobs)) {
    throw new Error('Unexpected Remotive response shape');
  }
  return keepValidJobs(
    payload.jobs.map((job) => {
      const location = clean(job.candidate_required_location);
      const eligibility = locationEligibility(location, config);
      return {
        source: 'Remotive',
        sourceId: String(job.id ?? ''),
        title: clean(job.title),
        company: clean(job.company_name),
        location: location || 'Not stated',
        locationEligible: eligibility.eligible,
        eligibility: eligibility.evidence,
        workArrangement: 'remote',
        postedAt: dateToIso(job.publication_date),
        listingUrl: clean(job.url),
        applyUrl: clean(job.url),
        descriptionText: htmlToText(job.description),
        tags: (Array.isArray(job.tags) ? job.tags : []).map(clean).filter(Boolean),
        fetchedAt: fetchedAt()
      };
    })
  );
}

export function adaptRemoteOk(payload, config) {
  if (!Array.isArray(payload)) {
    throw new Error('Unexpected Remote OK response shape');
  }
  return keepValidJobs(
    payload
      .filter((job) => job && job.position)
      .map((job) => {
        const location = clean(job.location);
        const eligibility = locationEligibility(location, config);
        const listingUrl = clean(job.url);
        const applyUrl = clean(job.apply_url) || listingUrl;
        return {
          source: 'Remote OK',
          sourceId: String(job.id ?? ''),
          title: clean(job.position),
          company: clean(job.company),
          location: location || 'Not stated',
          locationEligible: eligibility.eligible,
          eligibility: eligibility.evidence,
          workArrangement: 'remote',
          postedAt: dateToIso(job.date),
          listingUrl,
          applyUrl,
          descriptionText: htmlToText(job.description),
          tags: (Array.isArray(job.tags) ? job.tags : []).map(clean).filter(Boolean),
          fetchedAt: fetchedAt()
        };
      })
  );
}

function summarizeHimalayasLocation(restrictions, config) {
  if (!Array.isArray(restrictions) || restrictions.length === 0) {
    return 'Unrestricted';
  }
  const targets = new Set(
    (config.location?.targetCountries ?? []).map((country) => country.toLowerCase())
  );
  const targetMatch = restrictions.find((country) => targets.has(String(country).toLowerCase()));
  if (targetMatch && restrictions.length > 1) {
    return `${targetMatch} + ${restrictions.length - 1} more`;
  }
  if (restrictions.length <= 3) return restrictions.join(', ');
  return `${restrictions.slice(0, 2).join(', ')} + ${restrictions.length - 2} more`;
}

export function adaptHimalayas(payload, config) {
  if (!payload || !Array.isArray(payload.jobs)) {
    throw new Error('Unexpected Himalayas response shape');
  }
  return keepValidJobs(
    payload.jobs.map((job) => {
      const restrictions = Array.isArray(job.locationRestrictions) ? job.locationRestrictions : [];
      const eligibility = himalayasEligibility(restrictions, config);
      const tags = [
        ...(Array.isArray(job.categories) ? job.categories : []),
        ...(Array.isArray(job.parentCategories) ? job.parentCategories : []),
        ...(Array.isArray(job.seniority) ? job.seniority : [])
      ]
        .map((value) => clean(typeof value === 'string' ? value : value?.name ?? ''))
        .filter(Boolean);
      const listingUrl = clean(job.guid);
      return {
        source: 'Himalayas',
        sourceId: listingUrl,
        title: clean(job.title),
        company: clean(job.companyName),
        location: summarizeHimalayasLocation(restrictions, config),
        locationEligible: eligibility.eligible,
        eligibility: eligibility.evidence,
        workArrangement: 'remote',
        postedAt: timestampToIso(job.pubDate),
        listingUrl,
        applyUrl: clean(job.applicationLink),
        descriptionText: htmlToText(job.description || job.excerpt),
        tags,
        fetchedAt: fetchedAt()
      };
    })
  );
}

function tagText(block, name) {
  const pattern = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'i');
  const match = block.match(pattern);
  return match ? match[1] : '';
}

export function parseWwrRss(xml) {
  const items = String(xml ?? '').match(/<item>[\s\S]*?<\/item>/gi) ?? [];
  return items
    .map((block) => {
      const combinedTitle = clean(tagText(block, 'title'));
      const split = combinedTitle.indexOf(':');
      const company = split > 0 ? clean(combinedTitle.slice(0, split)) : '';
      const title = split > 0 ? clean(combinedTitle.slice(split + 1)) : combinedTitle;
      return {
        title,
        company,
        region: clean(tagText(block, 'region')),
        link: clean(tagText(block, 'link')),
        guid: clean(tagText(block, 'guid')),
        pubDate: clean(tagText(block, 'pubDate')),
        category: clean(tagText(block, 'category')),
        type: clean(tagText(block, 'type')),
        skills: clean(tagText(block, 'skills')),
        descriptionText: htmlToText(tagText(block, 'description'))
      };
    })
    .filter((item) => item.title);
}

export function adaptWwrRss(xml, config) {
  return keepValidJobs(
    parseWwrRss(xml).map((item) => {
      const location = item.region || 'Not stated';
      const eligibility = locationEligibility(location, config);
      const url = item.link || item.guid;
      return {
        source: 'We Work Remotely',
        sourceId: item.guid || url,
        title: item.title,
        company: item.company,
        location,
        locationEligible: eligibility.eligible,
        eligibility: eligibility.evidence,
        workArrangement: 'remote',
        postedAt: dateToIso(item.pubDate),
        listingUrl: url,
        applyUrl: url,
        descriptionText: item.descriptionText,
        tags: [item.category, item.type, item.skills].filter(Boolean),
        fetchedAt: fetchedAt()
      };
    })
  );
}

export const SOURCE_ADAPTERS = {
  remotive: {
    label: 'Remotive',
    kind: 'json',
    url: () => 'https://remotive.com/api/remote-jobs',
    adapt: adaptRemotive
  },
  remoteok: {
    label: 'Remote OK',
    kind: 'json',
    url: () => 'https://remoteok.com/api',
    adapt: adaptRemoteOk
  },
  himalayas: {
    label: 'Himalayas',
    kind: 'json',
    url: (config) => {
      const country = encodeURIComponent(config.location?.himalayasCountryCode || 'IN');
      return `https://himalayas.app/jobs/api/search?country=${country}&sort=recent&page=1`;
    },
    adapt: adaptHimalayas
  },
  weworkremotely: {
    label: 'We Work Remotely',
    kind: 'rss',
    url: () => 'https://weworkremotely.com/remote-jobs.rss',
    adapt: adaptWwrRss
  }
};
