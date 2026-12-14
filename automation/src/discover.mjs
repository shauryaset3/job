#!/usr/bin/env node

import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  csvEscape,
  dedupeJobs,
  escapeMarkdown,
  markdownLink,
  sortJobs,
  exclusionReason,
  scoreJob,
  sourceLocationCounts
} from './lib.mjs';
import { SOURCE_ADAPTERS, fetchSourceText } from './sources.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const AUTOMATION_DIR = path.resolve(SCRIPT_DIR, '..');
const EXAMPLE_CONFIG = path.join(AUTOMATION_DIR, 'config.example.json');

function printHelp() {
  console.log(`Usage: node src/discover.mjs [options]

Fetch public job feeds, filter by your configuration, and write a local
review queue. This command does not sign in to any site and does not submit
applications.

Options:
  --config <file>  Use a specific config file (default: config.json, then
                   config.example.json)
  --refresh        Ignore fresh cached feed responses
  --help           Show this help

Outputs are written to the paths in the config file (relative to the config
file's directory). The example writes ../job-queue.csv and ../job-queue.md.`);
}

function parseArgs(argv) {
  let configPath = null;
  let refresh = false;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--config') {
      configPath = argv[index + 1];
      if (!configPath) throw new Error('--config requires a file path');
      index += 1;
    } else if (arg.startsWith('--config=')) {
      configPath = arg.slice('--config='.length);
      if (!configPath) throw new Error('--config requires a file path');
    } else if (arg === '--refresh') {
      refresh = true;
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else {
      throw new Error(`Unknown option: ${arg}. Use --help for usage.`);
    }
  }
  return { configPath, refresh };
}

async function readJson(file, label) {
  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch (error) {
    throw new Error(`${label} could not be read at ${file}: ${error.message}`);
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`${label} is not valid JSON at ${file}: ${error.message}`);
  }
}

function mergeConfig(base, user) {
  return {
    ...base,
    ...user,
    weights: { ...(base.weights ?? {}), ...(user.weights ?? {}) },
    location: { ...(base.location ?? {}), ...(user.location ?? {}) },
    sources: { ...(base.sources ?? {}), ...(user.sources ?? {}) }
  };
}

function validateConfig(config) {
  for (const key of ['targetRoles', 'skills', 'excludeTitleTerms', 'excludeTextTerms']) {
    if (!Array.isArray(config[key])) {
      throw new Error(`Config field "${key}" must be an array`);
    }
  }
  for (const key of ['location.acceptTerms', 'location.rejectTerms', 'location.targetCountries']) {
    const value = key.split('.').reduce((current, part) => current?.[part], config);
    if (!Array.isArray(value)) {
      throw new Error(`Config field "${key}" must be an array`);
    }
  }
  for (const key of ['maxPerSource', 'maxQueueSize', 'minimumScore']) {
    if (!Number.isFinite(Number(config[key])) || Number(config[key]) < 0) {
      throw new Error(`Config field "${key}" must be a non-negative number`);
    }
  }
  if (config.requireTitleMatch !== undefined && typeof config.requireTitleMatch !== 'boolean') {
    throw new Error('Config field "requireTitleMatch" must be true or false');
  }
}

async function readCache(file) {
  try {
    const data = JSON.parse(await readFile(file, 'utf8'));
    if (data && typeof data.text === 'string' && typeof data.url === 'string') return data;
  } catch {
    // A missing or malformed cache is not an error.
  }
  return null;
}

async function getSourceText(key, url, config, options) {
  const cacheFile = path.join(options.cacheDir, `${key}.json`);
  const cached = await readCache(cacheFile);
  const ttlMs = Math.max(0, Number(config.cacheTtlMinutes) || 0) * 60 * 1000;
  const fresh =
    cached &&
    cached.url === url &&
    ttlMs > 0 &&
    Date.now() - Date.parse(cached.fetchedAt || 0) < ttlMs;

  if (!options.refresh && fresh) {
    return { text: cached.text, cached: true, fetchedAt: cached.fetchedAt };
  }

  try {
    const text = await fetchSourceText(url, config);
    const fetchedAt = new Date().toISOString();
    try {
      await mkdir(options.cacheDir, { recursive: true });
      await writeFile(
        cacheFile,
        JSON.stringify({ url, fetchedAt, text }),
        'utf8'
      );
    } catch (error) {
      options.warnings.push(`Cache write failed for ${key}: ${error.message}`);
    }
    return { text, cached: false, fetchedAt };
  } catch (error) {
    if (cached && cached.url === url) {
      options.warnings.push(`${key}: fetch failed (${error.message}); using stale cache`);
      return {
        text: cached.text,
        cached: true,
        stale: true,
        fetchedAt: cached.fetchedAt
      };
    }
    throw error;
  }
}

function relativeToCwd(file) {
  const relative = path.relative(process.cwd(), file);
  return relative || file;
}

function generatedCsv(jobs) {
  const columns = [
    'score',
    'title',
    'company',
    'source',
    'location',
    'eligibility',
    'work_arrangement',
    'posted_at',
    'apply_url',
    'listing_url',
    'reasons',
    'fetched_at'
  ];
  const rows = jobs.map((job) => [
    job.score,
    job.title,
    job.company,
    job.source,
    job.location,
    job.eligibility,
    job.workArrangement,
    job.postedAt ? job.postedAt.slice(0, 10) : '',
    job.applyUrl,
    job.listingUrl,
    (job.reasons ?? []).join('; '),
    job.fetchedAt
  ]);
  return [columns, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n') + '\n';
}

function generatedMarkdown(jobs, config, stats, runAt) {
  const sourceSummary = sourceLocationCounts(jobs)
    .map(([source, count]) => `${source}: ${count}`)
    .join(', ');
  const lines = [
    '# Job review queue',
    '',
    `Generated: ${runAt}`,
    '',
    'This queue is built from public job feeds with keyword rules. It is **not** a verified list of live jobs, and the score is **not** a judgment about you or the employer. Read the original listing, verify the employer and eligibility, and apply on the official site yourself.',
    '',
    'The helper did not sign in to any site and did not submit any application.',
    '',
    `Rules: minimum score ${config.minimumScore}; ${config.targetRoles.length} role terms; ${config.skills.length} skill terms; ${config.location.targetCountries.join(', ')} target location(s).`,
    '',
    `Sources kept: ${sourceSummary || 'none'}`,
    '',
    stats.length
      ? `Fetched: ${stats
          .map((item) => `${item.label} ${item.fetched}${item.cached ? ' (cached)' : ''}`)
          .join(', ')}.`
      : '',
    ''
  ];
  if (!jobs.length) {
    lines.push('No jobs matched the current rules. Widen a filter, check the config, or try again later.');
    lines.push('');
    return lines.join('\n');
  }
  lines.push('| Score | Role | Company | Source | Location | Posted | Why | Apply |');
  lines.push('| ---: | --- | --- | --- | --- | --- | --- | --- |');
  for (const job of jobs) {
    lines.push(
      `| ${job.score} | ${markdownLink(job.title, job.listingUrl)} | ${escapeMarkdown(
        job.company
      )} | ${escapeMarkdown(job.source)} | ${escapeMarkdown(
        job.location
      )} | ${job.postedAt ? job.postedAt.slice(0, 10) : 'unknown'} | ${escapeMarkdown(
        (job.reasons ?? []).join('; ')
      )} | ${markdownLink('Apply', job.applyUrl)} |`
    );
  }
  lines.push('');
  lines.push(
    'Eligibility evidence, exact URLs, and fetched timestamps are in the matching CSV file.'
  );
  lines.push('');
  return lines.join('\n');
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const configFile = options.configPath
    ? path.resolve(process.cwd(), options.configPath)
    : existsSync(path.join(AUTOMATION_DIR, 'config.json'))
      ? path.join(AUTOMATION_DIR, 'config.json')
      : EXAMPLE_CONFIG;
  const configDir = path.dirname(configFile);

  const base = await readJson(EXAMPLE_CONFIG, 'Example config');
  const user = configFile === EXAMPLE_CONFIG ? {} : await readJson(configFile, 'Config');
  const config = mergeConfig(base, user);
  validateConfig(config);

  const warnings = [];
  const enabledSources = Object.entries(config.sources ?? {}).filter(([, enabled]) => enabled);
  const unknownSources = enabledSources.filter(([key]) => !SOURCE_ADAPTERS[key]);
  for (const [key] of unknownSources) {
    warnings.push(`Unknown source "${key}" was ignored`);
  }
  const knownSources = enabledSources.filter(([key]) => SOURCE_ADAPTERS[key]);
  if (!knownSources.length) {
    throw new Error('No known sources are enabled. Check the "sources" section of your config.');
  }

  console.log(`Config: ${relativeToCwd(configFile)}`);
  if (configFile === EXAMPLE_CONFIG) {
    console.log('Tip: copy config.example.json to config.json and edit it for your search.');
  }

  const cacheDir = path.resolve(configDir, config.cacheDir || '.cache');
  const cacheOptions = { cacheDir, refresh: options.refresh, warnings };
  const allJobs = [];
  const stats = [];
  let successfulSources = 0;

  for (const [key] of knownSources) {
    const adapter = SOURCE_ADAPTERS[key];
    try {
      const url = adapter.url(config);
      const { text, cached, fetchedAt } = await getSourceText(key, url, config, cacheOptions);
      const parsed = adapter.kind === 'json' ? JSON.parse(text) : text;
      const adapted = adapter.adapt(parsed, config);
      for (const job of adapted) {
        job.fetchedAt = fetchedAt;
      }
      const eligible = adapted.filter((job) => job.locationEligible);
      const scored = [];
      let excluded = 0;
      let belowMinimum = 0;
      let titleMissed = 0;

      for (const job of eligible) {
        if (exclusionReason(job, config)) {
          excluded += 1;
          continue;
        }
        const { score, reasons, titleMatches } = scoreJob(job, config);
        if (config.requireTitleMatch && titleMatches.length === 0) {
          titleMissed += 1;
          continue;
        }
        if (score < Number(config.minimumScore)) {
          belowMinimum += 1;
          continue;
        }
        scored.push({ ...job, score, reasons });
      }

      const kept = sortJobs(scored).slice(0, Number(config.maxPerSource));
      allJobs.push(...kept);
      stats.push({
        key,
        label: adapter.label,
        fetched: adapted.length,
        eligible: eligible.length,
        excluded,
        belowMinimum,
        titleMissed,
        kept: kept.length,
        cached
      });
      successfulSources += 1;
      console.log(
        `${adapter.label}: ${adapted.length} records, ${eligible.length} eligible, ${excluded} excluded, ${titleMissed} without a target title, ${belowMinimum} below minimum score, ${kept.length} kept${cached ? ' (cached)' : ''}.`
      );
    } catch (error) {
      warnings.push(`${adapter.label}: ${error.message}`);
      console.log(`${adapter.label}: failed - ${error.message}`);
    }
  }

  const queue = dedupeJobs(allJobs).slice(0, Number(config.maxQueueSize));
  const runAt = new Date().toISOString();
  const outputCsv = path.resolve(configDir, config.outputCsv);
  const outputMarkdown = path.resolve(configDir, config.outputMarkdown);
  await mkdir(path.dirname(outputCsv), { recursive: true });
  await mkdir(path.dirname(outputMarkdown), { recursive: true });
  await writeFile(outputCsv, generatedCsv(queue), 'utf8');
  await writeFile(
    outputMarkdown,
    generatedMarkdown(queue, config, stats, runAt),
    'utf8'
  );

  console.log('');
  console.log(`Review queue: ${queue.length} row(s).`);
  console.log(`CSV: ${relativeToCwd(outputCsv)}`);
  console.log(`Markdown: ${relativeToCwd(outputMarkdown)}`);
  console.log(
    'Next: read the original listings, verify the employers, and apply on the official sites. Nothing was submitted.'
  );
  if (options.refresh) {
    console.log('Cache was bypassed for this run.');
  }
  if (warnings.length) {
    console.log('');
    console.log('Warnings:');
    for (const warning of warnings) console.log(`- ${warning}`);
  }
  if (queue.length >= Number(config.maxQueueSize)) {
    console.log(
      `Note: the queue was capped at maxQueueSize (${config.maxQueueSize}). Review the CSV or raise the limit.`
    );
  }
  if (successfulSources === 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`Discovery failed: ${error.message}`);
  process.exitCode = 1;
});
