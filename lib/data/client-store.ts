/**
 * 客戶端資料儲存（逐步建立資料庫）
 * 目前使用 localStorage，PM 新增的 KOL / 專案 / 合作會寫入此地，供內部頁面讀取。
 * 之後可改為呼叫 API 寫入真實資料庫。
 */

import type { Profile, Campaign, Collaboration } from '@/types/database';
import { mockProfiles, mockCampaigns, mockCollaborations } from './mock-data';

const STORAGE_KEY = 'kol_platform_data';

export interface StoredData {
  profiles: Profile[];
  campaigns: Campaign[];
  collaborations: Collaboration[];
}

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function getStored(): StoredData | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredData;
  } catch {
    return null;
  }
}

function setStored(data: StoredData): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event('kol-storage-update'));
  } catch (e) {
    console.error('client-store setStored failed', e);
  }
}

/** 若尚未有儲存資料，以 mock 寫入並回傳 */
function getOrSeed(): StoredData {
  const existing = getStored();
  if (existing && existing.profiles?.length >= 0) {
    return existing;
  }
  const seed: StoredData = {
    profiles: JSON.parse(JSON.stringify(mockProfiles)),
    campaigns: JSON.parse(JSON.stringify(mockCampaigns)),
    collaborations: JSON.parse(JSON.stringify(mockCollaborations)),
  };
  setStored(seed);
  return seed;
}

export function getClientProfiles(): Profile[] {
  return getOrSeed().profiles;
}

export function getClientCampaigns(): Campaign[] {
  return getOrSeed().campaigns;
}

export function getClientCollaborations(): Collaboration[] {
  return getOrSeed().collaborations;
}

export function getClientProfileById(id: string): Profile | null {
  return getClientProfiles().find((p) => p.id === id) ?? null;
}

export function getClientCampaignById(id: string): Campaign | null {
  return getClientCampaigns().find((c) => c.id === id) ?? null;
}

export function getCollaborationsByCampaignId(campaignId: string): Collaboration[] {
  return getClientCollaborations().filter((c) => c.campaign_id === campaignId);
}

function nextId(prefix: string, existingIds: string[]): string {
  const nums = existingIds
    .map((id) => parseInt(id.replace(prefix, '') || '0', 10))
    .filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 0;
  return `${prefix}${max + 1}`;
}

export function addProfile(profile: Omit<Profile, 'id' | 'created_at' | 'updated_at'>): Profile {
  const data = getOrSeed();
  const id = nextId('p', data.profiles.map((p) => p.id));
  const now = new Date().toISOString();
  const newProfile: Profile = {
    ...profile,
    id,
    created_at: now,
    updated_at: now,
  };
  data.profiles.push(newProfile);
  setStored(data);
  return newProfile;
}

export function updateProfile(id: string, updates: Partial<Profile>): Profile | null {
  const data = getOrSeed();
  const idx = data.profiles.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  const updated: Profile = {
    ...data.profiles[idx],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  data.profiles[idx] = updated;
  setStored(data);
  return updated;
}

export function addCampaign(campaign: Omit<Campaign, 'id' | 'created_at' | 'updated_at'>): Campaign {
  const data = getOrSeed();
  const id = nextId('c', data.campaigns.map((c) => c.id));
  const now = new Date().toISOString();
  const newCampaign: Campaign = {
    ...campaign,
    id,
    created_at: now,
    updated_at: now,
  };
  data.campaigns.push(newCampaign);
  setStored(data);
  return newCampaign;
}

export function updateCampaign(id: string, updates: Partial<Campaign>): Campaign | null {
  const data = getOrSeed();
  const idx = data.campaigns.findIndex((c) => c.id === id);
  if (idx < 0) return null;
  const updated: Campaign = {
    ...data.campaigns[idx],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  data.campaigns[idx] = updated;
  setStored(data);
  return updated;
}

/** 依客戶專用 token 取得專案（供免登入客戶連結使用） */
export function getCampaignByClientViewToken(token: string): Campaign | null {
  if (!token?.trim()) return null;
  return getClientCampaigns().find((c) => c.client_view_token === token.trim()) ?? null;
}

export function addCollaboration(
  collaboration: Omit<Collaboration, 'id' | 'created_at' | 'updated_at'>
): Collaboration {
  const data = getOrSeed();
  const colIds = data.collaborations.map((c) => c.id);
  const id = colIds.some((x) => x.startsWith('col')) ? nextId('col', colIds) : `col${colIds.length + 1}`;
  const now = new Date().toISOString();
  const newCol: Collaboration = {
    ...collaboration,
    id,
    created_at: now,
    updated_at: now,
  };
  data.collaborations.push(newCol);
  setStored(data);
  return newCol;
}

export function updateCollaboration(id: string, updates: Partial<Collaboration>): Collaboration | null {
  const data = getOrSeed();
  const idx = data.collaborations.findIndex((c) => c.id === id);
  if (idx < 0) return null;
  const updated: Collaboration = {
    ...data.collaborations[idx],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  data.collaborations[idx] = updated;
  setStored(data);
  return updated;
}

/** 刪除 KOL，並一併刪除其所有合作紀錄 */
export function deleteProfile(id: string): boolean {
  const data = getOrSeed();
  const profileIdx = data.profiles.findIndex((p) => p.id === id);
  if (profileIdx < 0) return false;
  data.profiles.splice(profileIdx, 1);
  data.collaborations = data.collaborations.filter((c) => c.profile_id !== id);
  setStored(data);
  return true;
}

/** 重設為 mock 初始資料（用於測試或還原） */
export function resetToMock(): void {
  if (!isBrowser()) return;
  localStorage.removeItem(STORAGE_KEY);
  getOrSeed();
}
