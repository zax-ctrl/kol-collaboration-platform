-- KOL 協作管理平台 Database Schema
-- Supabase PostgreSQL Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- Table: profiles (KOL 主檔)
-- ============================================
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    avatar_url TEXT,
    category TEXT,
    platform_links JSONB DEFAULT '{}'::jsonb,
    fans_metrics JSONB DEFAULT '{}'::jsonb,
    audience_data JSONB DEFAULT '{}'::jsonb,
    contact_info JSONB DEFAULT '{}'::jsonb,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'blocked')),
    internal_note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for status filtering
CREATE INDEX idx_profiles_status ON profiles(status);
CREATE INDEX idx_profiles_category ON profiles(category);

-- ============================================
-- Table: campaigns (專案主檔)
-- ============================================
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    client_name TEXT NOT NULL,
    total_budget INTEGER NOT NULL CHECK (total_budget >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for client lookup
CREATE INDEX idx_campaigns_client_name ON campaigns(client_name);

-- ============================================
-- Table: collaborations (合作紀錄與報價 Combo 表)
-- ============================================
CREATE TABLE collaborations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    cost_price INTEGER NOT NULL CHECK (cost_price >= 0),
    quote_price INTEGER NOT NULL CHECK (quote_price >= 0),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    deliverable_tags TEXT[] DEFAULT '{}',
    package_description TEXT,
    estimated_performance TEXT,
    post_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    -- Ensure unique collaboration per campaign-profile pair
    UNIQUE(campaign_id, profile_id)
);

-- Indexes for common queries
CREATE INDEX idx_collaborations_campaign_id ON collaborations(campaign_id);
CREATE INDEX idx_collaborations_profile_id ON collaborations(profile_id);
CREATE INDEX idx_collaborations_status ON collaborations(status);
CREATE INDEX idx_collaborations_deliverable_tags ON collaborations USING GIN(deliverable_tags);

-- ============================================
-- Trigger: Update updated_at timestamp
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON campaigns
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collaborations_updated_at BEFORE UPDATE ON collaborations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Row Level Security (RLS) - 預留給後續權限控制
-- ============================================
-- ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE collaborations ENABLE ROW LEVEL SECURITY;
