const HTML_ENTITIES = {
  amp: '&',
  apos: "'",
  gt: '>',
  hellip: '...',
  ldquo: '"',
  lsquo: "'",
  lt: '<',
  mdash: '-',
  ndash: '-',
  nbsp: ' ',
  quot: '"',
  rdquo: '"',
  rsquo: "'"
};

export function normalizeSpace(value = '') {
  return String(value ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function decodeHtml(value = '') {
  return String(value ?? '')
    .replace(/<!\s*\[CDATA\[/g, '')
    .replace(/\]\]>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
      const key = entity.toLowerCase();
      if (key.startsWith('#x')) {
        const code = Number.parseInt(key.slice(2), 16);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }
      if (key.startsWith('#')) {
        const code = Number.parseInt(key.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }
      return HTML_ENTITIES[key] ?? match;
    });
}

export function htmlToText(value = '') {
  const decoded = decodeHtml(value);
  const withoutTags = decoded
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return normalizeSpace(decodeHtml(withoutTags));
}

export function normalizeForMatch(value = '') {
  return normalizeSpace(value)
    .toLowerCase()
    .replace(/[\u2018\u2019`]/g, "'")
    .replace(/[\u201c\u201d]/g, '"');
}

export function containsTerm(haystack = '', term = '') {
  const needle = normalizeForMatch(term);
  if (!needle) return false;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}s?($|[^a-z0-9])`, 'i');
  return pattern.test(normalizeForMatch(haystack));
}

export function canonicalUrl(value = '') {
  const raw = normalizeSpace(value).replace(/&amp;/gi, '&');
  try {
    const url = new URL(raw);
    url.hash = '';
    for (const key of [...url.searchParams.keys()]) {
      if (/^utm_/i.test(key) || /^(ref|source|src|gh_src|trk|tracking_id)$/i.test(key)) {
        url.searchParams.delete(key);
      }
    }
    return url.toString();
  } catch {
    return raw;
  }
}

export function isHttpUrl(value = '') {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function csvEscape(value = '') {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function escapeMarkdown(value = '') {
  return normalizeSpace(value).replace(/\|/g, '\\|');
}

export function markdownLink(label, url) {
  if (!isHttpUrl(url)) return escapeMarkdown(label);
  const safe = String(url).replace(/</g, '%3C').replace(/>/g, '%3E');
  return `[${escapeMarkdown(label)}](<${safe}>)`;
}

export function dateToIso(value) {
  if (value === null || value === undefined || value === '') return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

export function timestampToIso(value) {
  if (value === null || value === undefined || value === '') return '';
  const number = Number(value);
  if (Number.isFinite(number)) {
    const date = new Date(number > 1e12 ? number : number * 1000);
    return Number.isNaN(date.getTime()) ? '' : date.toISOString();
  }
  return dateToIso(value);
}

export function postedTime(job) {
  if (!job.postedAt) return 0;
  const time = new Date(job.postedAt).getTime();
  return Number.isFinite(time) ? time : 0;
}

export function locationEligibility(location, config) {
  const locationConfig = config.location ?? {};
  const text = normalizeForMatch(location);
  if (!text) {
    return { eligible: false, evidence: 'Location not stated' };
  }
  const rejected = (locationConfig.rejectTerms ?? []).find((term) => containsTerm(text, term));
  if (rejected) {
    return { eligible: false, evidence: `Excluded location term: ${rejected}` };
  }
  const accepted = (locationConfig.acceptTerms ?? []).find((term) => containsTerm(text, term));
  if (!accepted) {
    return { eligible: false, evidence: 'No target-country or global eligibility found' };
  }
  return { eligible: true, evidence: `Matched location term: ${accepted}` };
}

export function himalayasEligibility(restrictions, config) {
  const locationConfig = config.location ?? {};
  const targets = (locationConfig.targetCountries ?? []).map((value) => normalizeForMatch(value));
  const accepted = new Set(
    [...targets, ...(locationConfig.acceptTerms ?? []).map((value) => normalizeForMatch(value))].filter(Boolean)
  );

  if (!Array.isArray(restrictions) || restrictions.length === 0) {
    const targetText = targets.join(', ') || 'the configured target countries';
    return {
      eligible: true,
      evidence: `No country restriction (source search targets ${targetText})`
    };
  }
  const match = restrictions.find((value) => accepted.has(normalizeForMatch(value)));
  if (match) {
    return { eligible: true, evidence: `Country restriction allows ${match}` };
  }
  return { eligible: false, evidence: 'Country restriction excludes the target location' };
}

export function exclusionReason(job, config) {
  const title = job.title ?? '';
  const titleTerm = (config.excludeTitleTerms ?? []).find((term) => containsTerm(title, term));
  if (titleTerm) return `Excluded title term: ${titleTerm}`;

  const text = [job.title, job.descriptionText, ...(job.tags ?? [])].filter(Boolean).join(' ');
  const textTerm = (config.excludeTextTerms ?? []).find((term) => containsTerm(text, term));
  if (textTerm) return `Excluded text term: ${textTerm}`;
  return null;
}

export function scoreJob(job, config) {
  const weights = {
    roleInTitle: 4,
    roleInText: 1,
    skill: 1,
    ...(config.weights ?? {})
  };
  const title = job.title ?? '';
  const text = [job.title, job.descriptionText, ...(job.tags ?? [])].filter(Boolean).join(' ');
  const reasons = [];
  const titleMatches = [];
  let score = 0;

  for (const role of config.targetRoles ?? []) {
    if (containsTerm(title, role)) {
      score += weights.roleInTitle;
      titleMatches.push(role);
      reasons.push(`title matches "${role}"`);
    } else if (containsTerm(text, role)) {
      score += weights.roleInText;
      reasons.push(`text mentions "${role}"`);
    }
  }
  for (const skill of config.skills ?? []) {
    if (containsTerm(text, skill)) {
      score += weights.skill;
      reasons.push(`skill "${skill}"`);
    }
  }
  return { score, reasons: reasons.slice(0, 12), titleMatches };
}

export function sortJobs(jobs) {
  return [...jobs].sort((left, right) => {
    if (right.score !== left.score) return right.score - left.score;
    return postedTime(right) - postedTime(left);
  });
}

export function dedupeJobs(jobs) {
  const seen = new Set();
  const kept = [];
  for (const job of sortJobs(jobs)) {
    const urlKey = canonicalUrl(job.applyUrl || job.listingUrl || '');
    const identityKey = [job.company, job.title, job.location]
      .map((value) => normalizeForMatch(value))
      .join('|');
    const keys = [];
    if (urlKey) keys.push(`url:${urlKey}`);
    if (identityKey.replace(/\|/g, '')) keys.push(`identity:${identityKey}`);
    if (keys.some((key) => seen.has(key))) continue;
    keys.forEach((key) => seen.add(key));
    kept.push(job);
  }
  return kept;
}

export function sourceLocationCounts(jobs) {
  const counts = new Map();
  for (const job of jobs) {
    counts.set(job.source, (counts.get(job.source) ?? 0) + 1);
  }
  return [...counts.entries()].sort((left, right) => right[1] - left[1]);
}
