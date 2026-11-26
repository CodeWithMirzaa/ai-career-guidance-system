-- Create Extension for hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Admin Account (Email: admin@careercompass.com / Pass: Admin@123)
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@careercompass.com',
  crypt('Admin@123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"System Administrator"}'::jsonb,
  NOW(), NOW(), '', '', '', ''
)
ON CONFLICT (email) DO UPDATE 
SET encrypted_password = crypt('Admin@123', gen_salt('bf')),
    email_confirmed_at = NOW();

UPDATE public.profiles 
SET role = 'admin', full_name = 'System Administrator', active = true 
WHERE id = (SELECT id FROM auth.users WHERE lower(email) = 'admin@careercompass.com');


-- 2. Counsellor Account (Email: counsellor@careercompass.com / Pass: Counsellor@123)
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'counsellor@careercompass.com',
  crypt('Counsellor@123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Dr. Sarah Wilson"}'::jsonb,
  NOW(), NOW(), '', '', '', ''
)
ON CONFLICT (email) DO UPDATE 
SET encrypted_password = crypt('Counsellor@123', gen_salt('bf')),
    email_confirmed_at = NOW();

UPDATE public.profiles 
SET role = 'counsellor', full_name = 'Dr. Sarah Wilson', active = true 
WHERE id = (SELECT id FROM auth.users WHERE lower(email) = 'counsellor@careercompass.com');


-- 3. Student Account (Email: student@careercompass.com / Pass: Student@123)
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'student@careercompass.com',
  crypt('Student@123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Ali Khan"}'::jsonb,
  NOW(), NOW(), '', '', '', ''
)
ON CONFLICT (email) DO UPDATE 
SET encrypted_password = crypt('Student@123', gen_salt('bf')),
    email_confirmed_at = NOW();

UPDATE public.profiles 
SET role = 'student', full_name = 'Ali Khan', active = true 
WHERE id = (SELECT id FROM auth.users WHERE lower(email) = 'student@careercompass.com');
