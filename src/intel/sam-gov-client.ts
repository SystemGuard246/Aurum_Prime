// src/intel/sam-gov-client.ts
// Real SAM.gov Opportunities API client.
// API: https://open.gsa.gov/api/get-opportunities-public-api/
// Falls back to empty array (not error) when SAM_GOV_API_KEY is unset,
// so Iris boots cleanly in dev environments.

import { audit } from '../security/audit-log.js';
import { callWithCircuit } from '../security/api-resilience.js';

const SAM_BASE_URL = 'https://api.sam.gov/opportunities/v2/search';
const DEFAULT_PAGE_SIZE = 100;
const REQUEST_TIMEOUT_MS = 20_000;

export interface SamOpportunity {
  noticeId: string;
  title: string;
  department: string;
  subTier?: string;
  office?: string;
  postedDate?: string;
  type?: string;
  baseType?: string;
  archiveDate?: string;
  responseDeadLine?: string;
  naicsCode?: string;
  classificationCode?: string;
  setAside?: string;
  estimatedValue?: number;
  description?: string;
  uiLink?: string;
  organizationType?: string;
  active?: 'Yes' | 'No';
}

export interface SamSearchOptions {
  postedFrom?: string;       // MM/DD/YYYY
  postedTo?: string;         // MM/DD/YYYY
  noticeTypes?: string[];    // 'Solicitation', 'Combined Synopsis/Solicitation', etc.
  naicsCodes?: string[];
  setAsideCodes?: string[];
  limit?: number;            // max records per page
  offset?: number;
}

function formatMmDdYyyy(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

function buildSearchUrl(options: SamSearchOptions, apiKey: string): string {
  const url = new URL(SAM_BASE_URL);
  url.searchParams.set('api_key', apiKey);
  url.searchParams.set('limit', String(options.limit ?? DEFAULT_PAGE_SIZE));
  url.searchParams.set('offset', String(options.offset ?? 0));

  // Default window: last 24 hours
  const postedFrom = options.postedFrom ?? formatMmDdYyyy(new Date(Date.now() - 24 * 60 * 60 * 1000));
  const postedTo   = options.postedTo   ?? formatMmDdYyyy(new Date());
  url.searchParams.set('postedFrom', postedFrom);
  url.searchParams.set('postedTo', postedTo);

  if (options.noticeTypes?.length) {
    url.searchParams.set('ptype', options.noticeTypes.join(','));
  }
  if (options.naicsCodes?.length) {
    url.searchParams.set('ncode', options.naicsCodes.join(','));
  }
  if (options.setAsideCodes?.length) {
    url.searchParams.set('typeOfSetAside', options.setAsideCodes.join(','));
  }
  return url.toString();
}

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function searchOpportunities(
  options: SamSearchOptions,
  stack: string,
  agentId: string,
): Promise<SamOpportunity[]> {
  const apiKey = process.env['SAM_GOV_API_KEY'];
  if (!apiKey) {
    audit.warn(stack, agentId, 'agent', 'SAM_GOV_KEY_MISSING', {});
    return [];
  }

  const url = buildSearchUrl(options, apiKey);

  return callWithCircuit(
    'sam-gov',
    async () => {
      const res = await fetchWithTimeout(url);
      if (!res.ok) {
        audit.error(stack, agentId, 'agent', 'SAM_GOV_HTTP_ERROR', {
          status: res.status, statusText: res.statusText,
        });
        throw new Error(`SAM.gov HTTP ${res.status}`);
      }
      const data = await res.json() as { opportunitiesData?: SamOpportunity[]; totalRecords?: number };
      const opportunities = data.opportunitiesData ?? [];
      audit.info(stack, agentId, 'agent', 'SAM_GOV_FETCH_OK', {
        retrieved: opportunities.length,
        totalRecords: data.totalRecords,
      });
      return opportunities;
    },
    async () => {
      audit.warn(stack, agentId, 'agent', 'SAM_GOV_FALLBACK_EMPTY', {});
      return [] as SamOpportunity[];
    },
    stack,
    agentId,
  );
}

export async function fetchNoticeHistory(
  noticeId: string,
  stack: string,
  agentId: string,
): Promise<Array<{ type: string; date: string; summary: string }>> {
  const apiKey = process.env['SAM_GOV_API_KEY'];
  if (!apiKey) return [];

  const url = `https://api.sam.gov/opportunities/v2/${encodeURIComponent(noticeId)}/history?api_key=${encodeURIComponent(apiKey)}`;

  return callWithCircuit(
    'sam-gov-history',
    async () => {
      const res = await fetchWithTimeout(url);
      if (!res.ok) {
        if (res.status === 404) return [];
        throw new Error(`SAM.gov history HTTP ${res.status}`);
      }
      const data = await res.json() as { history?: Array<{ type: string; date: string; summary: string }> };
      return data.history ?? [];
    },
    async () => [],
    stack,
    agentId,
  );
}
