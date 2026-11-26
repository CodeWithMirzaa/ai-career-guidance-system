begin;
-- Helpers use a fixed search_path and avoid recursive profile policies.
create function public.app_role() returns text language sql stable security definer set search_path=public as $$ select role from profiles where id=auth.uid() and active $$;
create function public.can_read_student(s uuid) returns boolean language sql stable security definer set search_path=public as $$ select app_role() is not null and (s=auth.uid() or app_role()='admin' or (app_role()='counsellor' and exists(select 1 from counsellor_permissions where student_id=s and counsellor_id=auth.uid()))) $$;
create function public.guard_profile() returns trigger language plpgsql security definer set search_path=public as $$ begin
 if auth.role()='authenticated' and (new.role<>old.role or new.active<>old.active) and app_role()<>'admin' then raise exception 'Role and account status are administrator-only';end if;
 if new.id<>old.id then raise exception 'Cannot change identity';end if;
 if auth.uid()=old.id and (new.role<>old.role or not new.active) then raise exception 'Administrators cannot demote or disable themselves';end if;
 return new;end $$;
create trigger guard_profile_fields before update on profiles for each row execute function guard_profile();
create function public.audit_admin_mutation() returns trigger language plpgsql security definer set search_path=public as $$ begin
 if app_role()='admin' then insert into admin_audit_logs(actor_id,action,entity,record_id) values(auth.uid(),tg_op,tg_table_name,coalesce(to_jsonb(new)->>'id',to_jsonb(old)->>'id'));end if;return coalesce(new,old);end $$;
create function public.prevent_audit_changes() returns trigger language plpgsql as $$ begin raise exception 'Audit log is append-only';end $$;
create trigger audit_immutable before update or delete on admin_audit_logs for each row execute function prevent_audit_changes();
alter table profiles enable row level security;
alter table skills enable row level security;
alter table interests enable row level security;
alter table student_skills enable row level security;
alter table student_interests enable row level security;
alter table careers enable row level security;
alter table career_skills enable row level security;
alter table career_interests enable row level security;
alter table assessment_questions enable row level security;
alter table assessments enable row level security;
alter table recommendation_settings enable row level security;
alter table recommendation_runs enable row level security;
alter table recommendations enable row level security;
alter table learning_resources enable row level security;
alter table roadmaps enable row level security;
alter table roadmap_items enable row level security;
alter table counsellor_permissions enable row level security;
alter table counsellor_notes enable row level security;
alter table reports enable row level security;
alter table analytics_events enable row level security;
alter table admin_audit_logs enable row level security;
create policy profiles_read on profiles for select to authenticated using(can_read_student(id));
create policy profiles_update on profiles for update to authenticated using((id=auth.uid() and app_role() is not null) or app_role()='admin') with check((id=auth.uid() and app_role() is not null) or app_role()='admin');
create policy skills_read on skills for select to anon,authenticated using(true);
create policy interests_read on interests for select to anon,authenticated using(true);
create policy careers_read on careers for select to anon,authenticated using(active or app_role()='admin');
create policy career_skills_read on career_skills for select to anon,authenticated using(exists(select 1 from careers where id=career_id));
create policy career_interests_read on career_interests for select to anon,authenticated using(exists(select 1 from careers where id=career_id));
create policy resources_read on learning_resources for select to authenticated using(app_role() is not null);
create policy questions_read on assessment_questions for select to authenticated using(app_role() is not null);
create policy settings_read on recommendation_settings for select to authenticated using(app_role() is not null);
create policy skills_admin on skills for all to authenticated using(app_role()='admin') with check(app_role()='admin');
create trigger skills_audit after insert or update or delete on skills for each row execute function audit_admin_mutation();
create policy interests_admin on interests for all to authenticated using(app_role()='admin') with check(app_role()='admin');
create trigger interests_audit after insert or update or delete on interests for each row execute function audit_admin_mutation();
create policy careers_admin on careers for all to authenticated using(app_role()='admin') with check(app_role()='admin');
create trigger careers_audit after insert or update or delete on careers for each row execute function audit_admin_mutation();
create policy career_skills_admin on career_skills for all to authenticated using(app_role()='admin') with check(app_role()='admin');
create trigger career_skills_audit after insert or update or delete on career_skills for each row execute function audit_admin_mutation();
create policy career_interests_admin on career_interests for all to authenticated using(app_role()='admin') with check(app_role()='admin');
create trigger career_interests_audit after insert or update or delete on career_interests for each row execute function audit_admin_mutation();
create policy assessment_questions_admin on assessment_questions for all to authenticated using(app_role()='admin') with check(app_role()='admin');
create trigger assessment_questions_audit after insert or update or delete on assessment_questions for each row execute function audit_admin_mutation();
create policy learning_resources_admin on learning_resources for all to authenticated using(app_role()='admin') with check(app_role()='admin');
create trigger learning_resources_audit after insert or update or delete on learning_resources for each row execute function audit_admin_mutation();
create policy recommendation_settings_admin on recommendation_settings for all to authenticated using(app_role()='admin') with check(app_role()='admin');
create trigger recommendation_settings_audit after insert or update or delete on recommendation_settings for each row execute function audit_admin_mutation();
create trigger profiles_audit after update on profiles for each row execute function audit_admin_mutation();
create policy student_skills_read on student_skills for select to authenticated using(can_read_student(student_id));
create policy student_interests_read on student_interests for select to authenticated using(can_read_student(student_id));
-- Writes to profile skills and interests are atomic via save_profile RPC below.
create policy student_skills_write on student_skills for all to authenticated using(student_id=auth.uid() and app_role()='student') with check(student_id=auth.uid() and app_role()='student');
create policy student_interests_write on student_interests for all to authenticated using(student_id=auth.uid() and app_role()='student') with check(student_id=auth.uid() and app_role()='student');
create policy assessments_read on assessments for select to authenticated using(can_read_student(student_id));
create policy assessments_insert on assessments for insert to authenticated with check(student_id=auth.uid() and app_role()='student' and status='draft' and submitted_at is null);
create policy assessments_update on assessments for update to authenticated using(student_id=auth.uid() and app_role()='student' and status='draft') with check(student_id=auth.uid() and status='draft' and submitted_at is null);
create policy runs_read on recommendation_runs for select to authenticated using(can_read_student(student_id));
create policy recommendations_read on recommendations for select to authenticated using(exists(select 1 from recommendation_runs r where r.id=run_id and can_read_student(r.student_id)));
create policy roadmaps_read on roadmaps for select to authenticated using(can_read_student(student_id));
create policy roadmap_items_read on roadmap_items for select to authenticated using(exists(select 1 from roadmaps r where r.id=roadmap_id and can_read_student(r.student_id)));
create policy permission_read on counsellor_permissions for select to authenticated using(can_read_student(student_id));


create policy permission_delete on counsellor_permissions for delete to authenticated using(student_id=auth.uid() and app_role()='student');
create function public.counsellor_directory() returns table(id uuid,full_name text) language sql stable security definer set search_path=public as $$ select id,full_name from profiles where role='counsellor' and active and app_role() is not null $$;
revoke all on function counsellor_directory() from public;grant execute on function counsellor_directory() to authenticated;
create policy permission_insert on counsellor_permissions for insert to authenticated with check(student_id=auth.uid() and app_role()='student' and exists(select 1 from counsellor_directory() c where c.id=counsellor_id));
create policy notes_read on counsellor_notes for select to authenticated using(can_read_student(student_id));
create policy notes_insert on counsellor_notes for insert to authenticated with check(counsellor_id=auth.uid() and app_role()='counsellor' and can_read_student(student_id) and (assessment_id is null or exists(select 1 from assessments a where a.id=assessment_id and a.student_id=counsellor_notes.student_id)));
create policy reports_read on reports for select to authenticated using(can_read_student(student_id));
create policy events_admin_read on analytics_events for select to authenticated using(app_role()='admin');
create policy audit_read on admin_audit_logs for select to authenticated using(app_role()='admin');
-- Server-derived results have no client write policies. Backend verifies ownership then writes with its private key.
create function public.save_profile(p jsonb) returns void language plpgsql security invoker set search_path=public as $$ begin
 if app_role()<>'student' then raise exception 'Student required';end if;
 update profiles set full_name=p->>'full_name',education_level=p->>'education_level',field_of_study=p->>'field_of_study',gpa=(p->>'gpa')::numeric,bio=p->>'bio',contact=p->>'contact',personality=array(select jsonb_array_elements_text(p->'personality')) where id=auth.uid();
 delete from student_skills where student_id=auth.uid();
 insert into student_skills(student_id,skill_id,level) select auth.uid(),key::uuid,value::int from jsonb_each_text(p->'skills');
 delete from student_interests where student_id=auth.uid();
 insert into student_interests(student_id,interest_id) select auth.uid(),value::uuid from jsonb_array_elements_text(p->'interests');
 end $$;
create function public.update_weights(p jsonb) returns void language plpgsql security invoker set search_path=public as $$ begin
 update recommendation_settings set rule_weight=(p->>'rule_weight')::numeric,cosine_weight=(p->>'cosine_weight')::numeric,essential_penalty=(p->>'essential_penalty')::numeric,version=version+1,updated_at=now() where id=1;end $$;
create function public.save_career(cid uuid,p jsonb) returns uuid language plpgsql security invoker set search_path=public as $$ declare result_id uuid;begin
 if app_role()<>'admin' then raise exception 'Admin required';end if;
 result_id=coalesce(cid,gen_random_uuid());
 insert into careers(id,title,description,industry,active,academic_fields,education_levels,personality,growth,salary_min,salary_max,salary_currency,salary_source,salary_reviewed_at)
 values(result_id,p->>'title',p->>'description',p->>'industry',(p->>'active')::boolean,array(select jsonb_array_elements_text(p->'academic_fields')),array(select jsonb_array_elements_text(p->'education_levels')),array(select jsonb_array_elements_text(p->'personality')),p->>'growth',(p->>'salary_min')::numeric,(p->>'salary_max')::numeric,p->>'salary_currency',p->>'salary_source',(p->>'salary_reviewed_at')::date)
 on conflict(id) do update set title=excluded.title,description=excluded.description,industry=excluded.industry,active=excluded.active,academic_fields=excluded.academic_fields,education_levels=excluded.education_levels,personality=excluded.personality,growth=excluded.growth,salary_min=excluded.salary_min,salary_max=excluded.salary_max,salary_currency=excluded.salary_currency,salary_source=excluded.salary_source,salary_reviewed_at=excluded.salary_reviewed_at;
 delete from career_skills where career_id=result_id;insert into career_skills select result_id,(v->>'skill_id')::uuid,(v->>'essential')::boolean,(v->>'target_level')::int from jsonb_array_elements(p->'skills') v;
 delete from career_interests where career_id=result_id;insert into career_interests select result_id,value::uuid from jsonb_array_elements_text(p->'interests');return result_id;end $$;
-- Atomic submission: lock the draft; an existing run is returned on retries.
create function public.persist_recommendations(sid uuid,aid uuid,input_data jsonb,settings_data jsonb,results jsonb) returns uuid language plpgsql security definer set search_path=public as $$ declare rid uuid;begin
 if auth.role()<>'service_role' then raise exception 'Server only';end if;
 perform 1 from assessments where id=aid and student_id=sid for update;
 if not found then raise exception 'Assessment not found';end if;
 select id into rid from recommendation_runs where assessment_id=aid;
 if rid is not null then return rid;end if;
 insert into recommendation_runs(student_id,assessment_id,input_snapshot,settings_snapshot) values(sid,aid,input_data,settings_data) returning id into rid;
 insert into recommendations(run_id,career_id,career_snapshot,score,rule_score,cosine_score,factors,vectors)
 select rid,(v->>'career_id')::uuid,v->'career_snapshot',(v->>'score')::numeric,(v->>'rule_score')::numeric,(v->>'cosine_score')::numeric,v->'factors',v->'vectors' from jsonb_array_elements(results) v;
 update assessments set status='submitted',submitted_at=now() where id=aid;
 insert into analytics_events(user_id,event) values(sid,'assessment_submitted');return rid;end $$;
revoke all on function persist_recommendations(uuid,uuid,jsonb,jsonb,jsonb) from public,anon,authenticated;
grant execute on function persist_recommendations(uuid,uuid,jsonb,jsonb,jsonb) to service_role;
revoke all on function save_profile(jsonb),update_weights(jsonb),save_career(uuid,jsonb) from public,anon;
grant execute on function save_profile(jsonb),update_weights(jsonb),save_career(uuid,jsonb) to authenticated;
-- Privileges complement RLS; no API user may append or rewrite audit logs.
grant usage on schema public to anon,authenticated,service_role;
grant select on all tables in schema public to anon,authenticated;
grant insert,update,delete on profiles,skills,interests,student_skills,student_interests,careers,career_skills,career_interests,assessment_questions,assessments,recommendation_settings,learning_resources,counsellor_permissions,counsellor_notes to authenticated;
revoke all on admin_audit_logs from anon,authenticated;grant select on admin_audit_logs to authenticated;
grant all on all tables in schema public to service_role;
grant usage,select on all sequences in schema public to service_role;

-- Only aggregate counts leave the backend; private student identifiers are never exposed.
create function public.platform_trends() returns table(name text,count bigint) language sql stable security invoker set search_path=public as $$
 with ranked as (select career_id,row_number() over(partition by run_id order by score desc,career_id) as rank from recommendations)
 select c.title,count(*) from ranked r join careers c on c.id=r.career_id where r.rank<=3 group by c.id,c.title order by count(*) desc,c.title limit 10
$$;
revoke all on function platform_trends() from public,anon,authenticated;
grant execute on function platform_trends() to service_role;

commit;
