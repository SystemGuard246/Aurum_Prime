// src/intel/sbir-client.ts
// Client for the SBIR.gov public API (https://api.sbir.gov/public/api).
// Fetches open solicitations filtered by topic keyword and agency.

import { audit } from '../security/audit-log.js';

const AGENT_ID = 'iris';
const BASE_URL = 'https://api.sbir.gov/public/api';
const REQUEST_TIMEOUT_MS = 10_000;

export interface SbirTopic {
  topicId: string;
  topicTitle: string;
  agency: string;
  program: 'SBIR' | 'STTR';
  phase: 'I' | 'II' | 'III';
  openDate: string;
  closeDate: string;
  awardAmountUsd: number;
  abstract: string;
  keywords: string[];
  url: string;
}

export interface SbirSearchParams {
  keywords?: string[];
  agencies?: string[];           // e.g. ['DOD', 'DARPA', 'Army']
  openOnly?: boolean;
  page?: number;
  pageSize?: number;
}

export async function searchTopics(stack: string, params: SbirSearchParams): Promise<SbirTopic[]> {
  audit.info(stack, AGENT_ID, 'agent', 'SBIR_SEARCH', { keywords: params.keywords, agencies: params.agencies });
  // TODO: implement — GET /topics with query params, parse response, map to SbirTopic[]
  //   Respect REQUEST_TIMEOUT_MS. Return [] on any fetch error (circuit-breaker pattern matches sam-gov-client.ts).
  return [];
}

export async function getTopicDetail(stack: string, topicId: string): Promise<SbirTopic | null> {
  audit.info(stack, AGENT_ID, 'agent', 'SBIR_TOPIC_DETAIL', { topicId });
  // TODO: implement — GET /topics/{topicId}, map to SbirTopic
  return null;
}
