-- First register and verify your own account. In Supabase SQL Editor replace this email.
-- Never expose a public admin signup. SQL Editor is a trusted administrative surface.
do $$ declare target uuid;begin
 select id into target from auth.users where lower(email)=lower('REPLACE_WITH_YOUR_VERIFIED_EMAIL') and email_confirmed_at is not null;
 if target is null then raise exception 'Verified user not found';end if;
 update public.profiles set role='admin' where id=target;
 insert into public.admin_audit_logs(actor_id,action,entity,record_id) values(target,'BOOTSTRAP_ADMIN','profiles',target::text);
end $$;
