'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Profile, Campaign, Collaboration } from '@/types/database';
import {
  getClientProfiles,
  getClientCampaigns,
  getClientCollaborations,
  getCollaborationsByCampaignId,
  addProfile,
  updateProfile,
  addCampaign,
  addCollaboration,
} from '@/lib/data/client-store';

export function useInternalData() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [collaborations, setCollaborations] = useState<Collaboration[]>([]);

  const refresh = useCallback(() => {
    setProfiles(getClientProfiles());
    setCampaigns(getClientCampaigns());
    setCollaborations(getClientCollaborations());
  }, []);

  useEffect(() => {
    refresh();
    const handler = () => refresh();
    if (typeof window !== 'undefined') {
      window.addEventListener('kol-storage-update', handler);
      return () => window.removeEventListener('kol-storage-update', handler);
    }
  }, [refresh]);

  return {
    profiles,
    campaigns,
    collaborations,
    refresh,
    addProfile,
    updateProfile,
    addCampaign,
    addCollaboration,
  };
}

export function useCollaborationsByCampaign(campaignId: string | null) {
  const { collaborations, refresh } = useInternalData();
  const list = campaignId ? getCollaborationsByCampaignId(campaignId) : [];
  return { list, refresh };
}
