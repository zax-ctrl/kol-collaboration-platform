/**
 * 資料取得層：不串接 API，僅使用內部建構的靜態資料。
 * - 內部端：回傳完整資料（含 cost_price、contact_info、internal_note）
 * - 客戶端：回傳已過濾的 External 型別（不包含成本與個資）
 */

import {
  toProfileExternal,
  toCollaborationExternal,
  type Profile,
  type ProfileExternal,
  type Collaboration,
  type CollaborationExternal,
  type CollaborationFull,
  type CollaborationFullExternal,
  type Campaign,
} from '@/types/database';
import { mockProfiles, mockCampaigns, mockCollaborations } from './mock-data';

// #region agent log
function debugLog(
  location: string,
  message: string,
  data: Record<string, unknown>,
  hypothesisId: string
) {
  const payload = {
    sessionId: '17fc89',
    location,
    message,
    data,
    hypothesisId,
    timestamp: Date.now(),
  };
  fetch('http://127.0.0.1:7804/ingest/af2f2cd9-d588-48a2-8a7a-845b642a7182', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '17fc89' },
    body: JSON.stringify(payload),
  }).catch(() => {});
}
// #endregion

// --- 內部端：完整資料 ---

export function getInternalKols(): Profile[] {
  return [...mockProfiles];
}

export function getInternalKolById(id: string): Profile | null {
  return mockProfiles.find((p) => p.id === id) ?? null;
}

export function getInternalCollaborations(): Collaboration[] {
  return [...mockCollaborations];
}

export function getInternalCampaigns(): Campaign[] {
  return [...mockCampaigns];
}

// --- 客戶端：已過濾資料（過濾掉成本、內部） ---

export function getExternalKols(): ProfileExternal[] {
  return mockProfiles.filter((p) => p.status === 'active').map(toProfileExternal);
}

export function getExternalCollaborations(): CollaborationFullExternal[] {
  const list: CollaborationFullExternal[] = [];
  let skipped = 0;
  for (const col of mockCollaborations) {
    const profile = mockProfiles.find((p) => p.id === col.profile_id);
    const campaign = mockCampaigns.find((c) => c.id === col.campaign_id);
    if (profile && campaign) {
      list.push({
        ...toCollaborationExternal(col),
        campaign,
        profile: toProfileExternal(profile),
      });
    } else {
      skipped += 1;
    }
  }
  // #region agent log
  debugLog('get-data.ts:getExternalCollaborations', 'return', { total: list.length, skipped }, 'H2');
  // #endregion
  return list;
}

/** 依 profile_id 取得單一合作方案（客戶端用於 KOL 詳情頁） */
export function getExternalCollaborationByProfileId(profileId: string): CollaborationFullExternal | null {
  // #region agent log
  debugLog('get-data.ts:getExternalCollaborationByProfileId', 'entry', { profileId }, 'H1');
  // #endregion
  const col = mockCollaborations.find((c) => c.profile_id === profileId);
  if (!col) return null;
  const profile = mockProfiles.find((p) => p.id === col.profile_id);
  const campaign = mockCampaigns.find((c) => c.id === col.campaign_id);
  if (!profile || !campaign) return null;
  const result = {
    ...toCollaborationExternal(col),
    campaign,
    profile: toProfileExternal(profile),
  };
  // #region agent log
  debugLog('get-data.ts:getExternalCollaborationByProfileId', 'return', { collaborationId: col.id }, 'H1');
  // #endregion
  return result;
}

/** 依 collaboration id 取得單一合作方案（客戶端） */
export function getExternalCollaborationById(id: string): CollaborationFullExternal | null {
  // #region agent log
  debugLog('get-data.ts:getExternalCollaborationById', 'entry', { requestedId: id }, 'H1');
  // #endregion
  const col = mockCollaborations.find((c) => c.id === id);
  if (!col) return null;
  const profile = mockProfiles.find((p) => p.id === col.profile_id);
  const campaign = mockCampaigns.find((c) => c.id === col.campaign_id);
  if (!profile || !campaign) return null;
  const result = {
    ...toCollaborationExternal(col),
    campaign,
    profile: toProfileExternal(profile),
  };
  // #region agent log
  debugLog('get-data.ts:getExternalCollaborationById', 'return', { returnedId: col.id, requestedId: id, match: col.id === id }, 'H1');
  // #endregion
  return result;
}
