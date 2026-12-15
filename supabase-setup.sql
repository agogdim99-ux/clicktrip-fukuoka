-- 클릭트립 Supabase 테이블 설정
-- Supabase 대시보드 → SQL Editor 에서 이 전체를 복사해서 실행하세요

-- 1. 여행 테이블
create table if not exists trips (
  id uuid primary key default gen_random_uuid(),
  survey jsonb not null default '{}',
  itinerary jsonb,
  share_token text unique default encode(gen_random_bytes(16), 'hex'),
  view_token text unique default encode(gen_random_bytes(16), 'hex'),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. 변경 기록
create table if not exists trip_changes (
  id bigint generated always as identity primary key,
  trip_id uuid references trips(id) on delete cascade,
  participant_id text not null,
  participant_name text not null,
  action text not null,
  detail text,
  created_at timestamptz default now()
);

-- 3. RLS (Row Level Security) 활성화
alter table trips enable row level security;
alter table trip_changes enable row level security;

-- 4. 누구나 읽기/쓰기 가능 (공유 링크 기반 접근)
create policy "trips_all" on trips for all using (true) with check (true);
create policy "changes_all" on trip_changes for all using (true) with check (true);

-- 5. 실시간 활성화
alter publication supabase_realtime add table trips;
alter publication supabase_realtime add table trip_changes;

-- 6. updated_at 자동 갱신
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trips_updated_at
  before update on trips
  for each row execute function update_updated_at();
