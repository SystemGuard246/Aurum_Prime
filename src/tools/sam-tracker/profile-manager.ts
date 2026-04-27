// src/tools/sam-tracker/profile-manager.ts
// Manages opportunity-tracking profiles: NAICS codes, set-aside filters, agency list, dollar thresholds.
// Each profile is owned by a stack operator and drives the opportunity scorer.

import { audit } from '../../security/audit-log.js';

const AGENT_ID = 'victor-local';

export interface TrackingProfile {
  id: string;
  stack: string;
  naicsCodes: string[];
  agencies: string[];            // e.g. ['DOD', 'DARPA', 'Army']
  setAsides: string[];           // e.g. ['SBA', 'WOSB', '8(a)']
  minAwardUsd: number;
  maxAwardUsd: number;
  keywords: string[];
  active: boolean;
  createdAt: string;
}

export async function createProfile(stack: string, profile: Omit<TrackingProfile, 'id' | 'createdAt'>): Promise<string> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_PROFILE_CREATE', { naics: profile.naicsCodes, agencies: profile.agencies });
  // TODO: implement — insert into tracking_profiles table, return generated id
  return `profile-${Date.now()}`;
}

export async function getProfile(stack: string, profileId: string): Promise<TrackingProfile | null> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_PROFILE_GET', { profileId });
  // TODO: implement — query tracking_profiles by id
  return null;
}

export async function listProfiles(stack: string): Promise<TrackingProfile[]> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_PROFILE_LIST', {});
  // TODO: implement — query all active profiles for this stack
  return [];
}

export async function deactivateProfile(stack: string, profileId: string): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_PROFILE_DEACTIVATE', { profileId });
  // TODO: implement — set active = false
}
