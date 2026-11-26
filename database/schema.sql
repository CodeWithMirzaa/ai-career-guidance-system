begin;
create extension if not exists pgcrypto;
create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 full_name text not null default '', role text not null default 'student' check(role in ('student','admin','counsellor')),
 active boolean not null default true, education_level text not null default '', field_of_study text not null default '',
 gpa numeric check(gpa between 0 and 4), personality text[] not null default '{}',bio text not null default '',contact text not null default '',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.skills(id uuid primary key default gen_random_uuid(),name text unique not null,category text not null default 'General');
create table public.interests(id uuid primary key default gen_random_uuid(),name text unique not null);
create table public.student_skills(student_id uuid references profiles on delete cascade,skill_id uuid references skills,level int not null check(level between 0 and 5),primary key(student_id,skill_id));
create table public.student_interests(student_id uuid references profiles on delete cascade,interest_id uuid references interests,primary key(student_id,interest_id));
create table public.careers(
 id uuid primary key default gen_random_uuid(),title text unique not null,description text not null,industry text not null,active boolean not null default true,
 academic_fields text[] not null default '{}',education_levels text[] not null default '{}',personality text[] not null default '{}',
 salary_min numeric,salary_max numeric,salary_currency text,salary_source text,salary_reviewed_at date,growth text,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 check((salary_min is null and salary_max is null) or (salary_min is not null and salary_max is not null and salary_min>=0 and salary_max>=salary_min and salary_currency is not null and salary_source is not null and salary_reviewed_at is not null))
);
create table public.career_skills(career_id uuid references careers on delete cascade,skill_id uuid references skills,essential boolean not null default false,target_level int not null default 3 check(target_level between 1 and 5),primary key(career_id,skill_id));
create table public.career_interests(career_id uuid references careers on delete cascade,interest_id uuid references interests,primary key(career_id,interest_id));
create table public.assessment_questions(id uuid primary key default gen_random_uuid(),category text not null,prompt text not null,position int not null,active boolean not null default true);
create table public.assessments(id uuid primary key default gen_random_uuid(),student_id uuid not null references profiles on delete cascade,status text not null default 'draft' check(status in ('draft','submitted')),step int not null default 0 check(step between 0 and 3),answers jsonb not null default '{}',question_snapshot jsonb not null default '[]',created_at timestamptz not null default now(),updated_at timestamptz not null default now(),submitted_at timestamptz);
create unique index one_draft_per_student on assessments(student_id) where status='draft';
create index assessment_student_date on assessments(student_id,created_at desc);
create table public.recommendation_settings(id int primary key default 1 check(id=1),rule_weight numeric not null default .6,cosine_weight numeric not null default .4,essential_penalty numeric not null default 5,version int not null default 1,updated_at timestamptz not null default now(),check(rule_weight between 0 and 1 and cosine_weight between 0 and 1 and abs(rule_weight+cosine_weight-1)<0.00001),check(essential_penalty between 0 and 20));
insert into recommendation_settings(id) values(1);
create table public.recommendation_runs(id uuid primary key default gen_random_uuid(),student_id uuid not null references profiles on delete cascade,assessment_id uuid not null unique references assessments on delete cascade,input_snapshot jsonb not null,settings_snapshot jsonb not null,engine_version text not null default '1.0.0',created_at timestamptz not null default now());
create table public.recommendations(id uuid primary key default gen_random_uuid(),run_id uuid not null references recommendation_runs on delete cascade,career_id uuid not null references careers,career_snapshot jsonb not null,score numeric not null check(score between 0 and 100),rule_score numeric not null,cosine_score numeric not null,factors jsonb not null,vectors jsonb not null,unique(run_id,career_id));
create table public.learning_resources(id uuid primary key default gen_random_uuid(),skill_id uuid not null references skills,title text not null,url text not null check(url ~ '^https://'),kind text not null check(kind in ('course','certification','documentation')),weeks int not null default 2 check(weeks between 1 and 52),project text not null,reviewed_at date);
create table public.roadmaps(id uuid primary key default gen_random_uuid(),student_id uuid not null references profiles on delete cascade,career_id uuid not null references careers,updated_at timestamptz not null default now(),unique(student_id,career_id));
create table public.roadmap_items(id uuid primary key default gen_random_uuid(),roadmap_id uuid not null references roadmaps on delete cascade,skill_id uuid not null references skills,title text not null,essential boolean not null default false,resources jsonb not null default '[]',project text not null,weeks int not null default 2,completed boolean not null default false,position int not null default 0,unique(roadmap_id,skill_id));
create table public.counsellor_permissions(student_id uuid references profiles on delete cascade,counsellor_id uuid references profiles on delete cascade,created_at timestamptz not null default now(),primary key(student_id,counsellor_id),check(student_id<>counsellor_id));
create table public.counsellor_notes(id uuid primary key default gen_random_uuid(),student_id uuid not null references profiles on delete cascade,counsellor_id uuid not null references profiles on delete cascade,assessment_id uuid references assessments on delete cascade,body text not null check(length(body) between 1 and 5000),created_at timestamptz not null default now());
create table public.reports(id uuid primary key default gen_random_uuid(),student_id uuid not null references profiles on delete cascade,title text not null,payload jsonb not null,created_at timestamptz not null default now());
create table public.analytics_events(id uuid primary key default gen_random_uuid(),user_id uuid references profiles on delete cascade,event text not null check(event in ('assessment_submitted','roadmap_created','report_created','profile_updated')),created_at timestamptz not null default now());
create table public.admin_audit_logs(id bigint generated always as identity primary key,actor_id uuid,action text not null,entity text not null,record_id text,created_at timestamptz not null default now());
create index permissions_counsellor on counsellor_permissions(counsellor_id);
create index notes_student on counsellor_notes(student_id);
create index runs_student on recommendation_runs(student_id,created_at desc);
create index events_date on analytics_events(created_at);
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into profiles(id,full_name) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''));return new;end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
create function public.touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at=now();return new;end $$;
create trigger profiles_updated before update on profiles for each row execute function touch_updated_at();
create trigger careers_updated before update on careers for each row execute function touch_updated_at();
create trigger assessments_updated before update on assessments for each row execute function touch_updated_at();
commit;
