-- ==========================================
-- FARMVERSE AI - DATABASE SCHEMA
-- ==========================================

create extension if not exists "pgcrypto";

-- ==========================================
-- 1. USER PROFILES
-- ==========================================

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text not null default '',
    email text,
    phone text,
    location text,
    role text not null default 'Farmer'
        check (role in (
            'Super Admin',
            'Agriculture Expert',
            'Farmer',
            'Farm Worker'
        )),
    created_at timestamptz default now()
);

-- ==========================================
-- 2. FARMS
-- ==========================================

create table if not exists public.farms (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references public.profiles(id)
        on delete cascade,
    name text not null,
    location text,
    area numeric(10,2) default 0,
    crop_type text,
    soil_type text,
    status text default 'Healthy'
        check (status in ('Healthy', 'Warning', 'Critical')),
    created_at timestamptz default now()
);

-- ==========================================
-- 3. CROPS
-- ==========================================

create table if not exists public.crops (
    id uuid primary key default gen_random_uuid(),
    farm_id uuid not null references public.farms(id)
        on delete cascade,
    name text not null,
    variety text,
    sowing_date date,
    harvest_date date,
    growth_stage text,
    created_at timestampt
