-- ============================================================
-- Multi-Background Support Migration
-- Adds skills, interests, and careers for:
-- Pre-Medical / Medicine, Pre-Engineering / Engineering,
-- ICS, Arts/Humanities, Commerce/Business, Law, Social Sciences,
-- Education, Architecture
-- Run once on the existing Supabase project.
-- ============================================================

begin;

-- ────────────────────────────────────────────────────────────
-- 1. NEW SKILLS
-- ────────────────────────────────────────────────────────────
insert into skills(id,name,category) values
  ('00000000-0000-4000-8000-000000000017','Biology','Science'),
  ('00000000-0000-4000-8000-000000000018','Chemistry','Science'),
  ('00000000-0000-4000-8000-000000000019','Physics','Science'),
  ('00000000-0000-4000-8000-000000000020','Mathematics','Science'),
  ('00000000-0000-4000-8000-000000000021','Patient Care','Healthcare'),
  ('00000000-0000-4000-8000-000000000022','Pharmacology','Healthcare'),
  ('00000000-0000-4000-8000-000000000023','Lab Work','Science'),
  ('00000000-0000-4000-8000-000000000024','CAD (Drawing/Design)','Engineering'),
  ('00000000-0000-4000-8000-000000000025','Circuit Analysis','Engineering'),
  ('00000000-0000-4000-8000-000000000026','Structural Analysis','Engineering'),
  ('00000000-0000-4000-8000-000000000027','Accounting','Business'),
  ('00000000-0000-4000-8000-000000000028','Financial Analysis','Business'),
  ('00000000-0000-4000-8000-000000000029','Marketing','Business'),
  ('00000000-0000-4000-8000-000000000030','Legal Research','Law'),
  ('00000000-0000-4000-8000-000000000031','Contract Drafting','Law'),
  ('00000000-0000-4000-8000-000000000032','Public Speaking','General'),
  ('00000000-0000-4000-8000-000000000033','Research Methods','General'),
  ('00000000-0000-4000-8000-000000000034','Teaching','Education'),
  ('00000000-0000-4000-8000-000000000035','Curriculum Design','Education'),
  ('00000000-0000-4000-8000-000000000036','Counselling Skills','Social'),
  ('00000000-0000-4000-8000-000000000037','3D Modelling','Design'),
  ('00000000-0000-4000-8000-000000000038','Creative Writing','Arts'),
  ('00000000-0000-4000-8000-000000000039','Journalism','Arts'),
  ('00000000-0000-4000-8000-000000000040','Supply Chain','Business'),
  ('00000000-0000-4000-8000-000000000041','Entrepreneurship','Business')
on conflict(name) do nothing;

-- ────────────────────────────────────────────────────────────
-- 2. NEW INTERESTS
-- ────────────────────────────────────────────────────────────
insert into interests(id,name) values
  ('00000000-0000-4000-8000-000000000107','Health and Medicine'),
  ('00000000-0000-4000-8000-000000000108','Engineering and Making'),
  ('00000000-0000-4000-8000-000000000109','Law and Justice'),
  ('00000000-0000-4000-8000-000000000110','Finance and Economics'),
  ('00000000-0000-4000-8000-000000000111','Teaching and Mentoring'),
  ('00000000-0000-4000-8000-000000000112','Arts and Expression'),
  ('00000000-0000-4000-8000-000000000113','Nature and Environment'),
  ('00000000-0000-4000-8000-000000000114','Social Impact and Policy')
on conflict(name) do nothing;

-- ────────────────────────────────────────────────────────────
-- 3. NEW CAREERS — Healthcare / Pre-Medical
-- ────────────────────────────────────────────────────────────
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000301',
 'Medical Doctor (MBBS)',
 'Diagnose and treat illness, counsel patients and coordinate care. This pathway typically requires completing MBBS and clearing licensing exams; confirm requirements with your university and provincial medical authority before making education decisions.',
 'Healthcare',
 array['Pre-Medical','Biology','Zoology','MBBS'],
 array['bachelor','master'],
 array['people-focused','analytical','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000301','00000000-0000-4000-8000-000000000021',true,4),
  ('00000000-0000-4000-8000-000000000301','00000000-0000-4000-8000-000000000017',true,4),
  ('00000000-0000-4000-8000-000000000301','00000000-0000-4000-8000-000000000018',false,3),
  ('00000000-0000-4000-8000-000000000301','00000000-0000-4000-8000-000000000008',false,4)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000301','00000000-0000-4000-8000-000000000107'),
  ('00000000-0000-4000-8000-000000000301','00000000-0000-4000-8000-000000000104')
on conflict do nothing;

-- Pharmacist
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000302',
 'Pharmacist',
 'Dispense medications, advise on drug interactions, and support patient health management. Requires a Pharm-D degree and registration with the Pharmacy Council of Pakistan (or relevant authority in your country); verify licensing requirements before enrolling.',
 'Healthcare',
 array['Pre-Medical','Pharmacy','Chemistry'],
 array['bachelor','master'],
 array['analytical','structured','people-focused'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000302','00000000-0000-4000-8000-000000000022',true,4),
  ('00000000-0000-4000-8000-000000000302','00000000-0000-4000-8000-000000000018',true,3),
  ('00000000-0000-4000-8000-000000000302','00000000-0000-4000-8000-000000000023',false,3),
  ('00000000-0000-4000-8000-000000000302','00000000-0000-4000-8000-000000000008',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000302','00000000-0000-4000-8000-000000000107'),
  ('00000000-0000-4000-8000-000000000302','00000000-0000-4000-8000-000000000104')
on conflict do nothing;

-- Medical Lab Technologist
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000303',
 'Medical Lab Technologist',
 'Analyse biological samples to help diagnose and monitor disease. Requires a BS MLT or related qualification; registration requirements vary by province — verify before enrolling.',
 'Healthcare',
 array['Pre-Medical','Biology','Biochemistry','Medical Lab Technology'],
 array['bachelor'],
 array['analytical','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000303','00000000-0000-4000-8000-000000000023',true,4),
  ('00000000-0000-4000-8000-000000000303','00000000-0000-4000-8000-000000000017',true,3),
  ('00000000-0000-4000-8000-000000000303','00000000-0000-4000-8000-000000000018',false,2),
  ('00000000-0000-4000-8000-000000000303','00000000-0000-4000-8000-000000000015',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000303','00000000-0000-4000-8000-000000000107'),
  ('00000000-0000-4000-8000-000000000303','00000000-0000-4000-8000-000000000102')
on conflict do nothing;

-- ────────────────────────────────────────────────────────────
-- 4. NEW CAREERS — Engineering / Pre-Engineering
-- ────────────────────────────────────────────────────────────
-- Civil Engineer
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000304',
 'Civil Engineer',
 'Plan, design, and oversee construction of roads, bridges, buildings, and water systems. Requires a BS Civil Engineering; verify PEC registration requirements before making education decisions.',
 'Engineering',
 array['Pre-Engineering','Civil Engineering','Mathematics','Physics'],
 array['bachelor','master'],
 array['analytical','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000304','00000000-0000-4000-8000-000000000026',true,4),
  ('00000000-0000-4000-8000-000000000304','00000000-0000-4000-8000-000000000024',false,3),
  ('00000000-0000-4000-8000-000000000304','00000000-0000-4000-8000-000000000020',false,4),
  ('00000000-0000-4000-8000-000000000304','00000000-0000-4000-8000-000000000013',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000304','00000000-0000-4000-8000-000000000108'),
  ('00000000-0000-4000-8000-000000000304','00000000-0000-4000-8000-000000000113')
on conflict do nothing;

-- Electrical Engineer
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000305',
 'Electrical Engineer',
 'Design, test, and maintain electrical systems, power grids, and electronic devices. Requires a BS Electrical Engineering; verify PEC registration requirements before making education decisions.',
 'Engineering',
 array['Pre-Engineering','Electrical Engineering','Physics','Mathematics'],
 array['bachelor','master'],
 array['analytical','structured','independent'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000305','00000000-0000-4000-8000-000000000025',true,4),
  ('00000000-0000-4000-8000-000000000305','00000000-0000-4000-8000-000000000019',true,4),
  ('00000000-0000-4000-8000-000000000305','00000000-0000-4000-8000-000000000020',false,4),
  ('00000000-0000-4000-8000-000000000305','00000000-0000-4000-8000-000000000015',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000305','00000000-0000-4000-8000-000000000108'),
  ('00000000-0000-4000-8000-000000000305','00000000-0000-4000-8000-000000000102')
on conflict do nothing;

-- Mechanical Engineer
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000306',
 'Mechanical Engineer',
 'Design, build, and test mechanical systems and machines. Requires a BS Mechanical Engineering; verify PEC registration requirements before making education decisions.',
 'Engineering',
 array['Pre-Engineering','Mechanical Engineering','Physics','Mathematics'],
 array['bachelor','master'],
 array['analytical','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000306','00000000-0000-4000-8000-000000000024',true,4),
  ('00000000-0000-4000-8000-000000000306','00000000-0000-4000-8000-000000000019',true,3),
  ('00000000-0000-4000-8000-000000000306','00000000-0000-4000-8000-000000000020',false,4),
  ('00000000-0000-4000-8000-000000000306','00000000-0000-4000-8000-000000000015',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000306','00000000-0000-4000-8000-000000000108'),
  ('00000000-0000-4000-8000-000000000306','00000000-0000-4000-8000-000000000113')
on conflict do nothing;

-- Architect
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000307',
 'Architect',
 'Design buildings, urban spaces, and interiors that are functional, safe, and aesthetic. Requires a B.Arch (5-year programme); verify Pakistan Council of Architects & Town Planners (PCATP) registration requirements before making education decisions.',
 'Architecture',
 array['Pre-Engineering','Architecture','Fine Arts','Design'],
 array['bachelor','master'],
 array['creative','analytical','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000307','00000000-0000-4000-8000-000000000024',true,4),
  ('00000000-0000-4000-8000-000000000307','00000000-0000-4000-8000-000000000037',true,4),
  ('00000000-0000-4000-8000-000000000307','00000000-0000-4000-8000-000000000006',false,3),
  ('00000000-0000-4000-8000-000000000307','00000000-0000-4000-8000-000000000013',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000307','00000000-0000-4000-8000-000000000103'),
  ('00000000-0000-4000-8000-000000000307','00000000-0000-4000-8000-000000000108')
on conflict do nothing;

-- ────────────────────────────────────────────────────────────
-- 5. NEW CAREERS — Commerce / Business / ICS
-- ────────────────────────────────────────────────────────────
-- Chartered Accountant (CA)
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000308',
 'Chartered Accountant (CA)',
 'Provide financial auditing, taxation, and advisory services. Requires ICAP CA qualification; this is a multi-stage professional exam programme — confirm eligibility, stages, and timelines with ICAP directly before making decisions.',
 'Finance',
 array['Commerce','Accounting','Business','ICS','Economics'],
 array['intermediate','bachelor','master'],
 array['analytical','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000308','00000000-0000-4000-8000-000000000027',true,4),
  ('00000000-0000-4000-8000-000000000308','00000000-0000-4000-8000-000000000028',true,3),
  ('00000000-0000-4000-8000-000000000308','00000000-0000-4000-8000-000000000003',false,3),
  ('00000000-0000-4000-8000-000000000308','00000000-0000-4000-8000-000000000015',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000308','00000000-0000-4000-8000-000000000110'),
  ('00000000-0000-4000-8000-000000000308','00000000-0000-4000-8000-000000000105')
on conflict do nothing;

-- Investment Banking Analyst
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000309',
 'Investment Banking Analyst',
 'Support mergers, acquisitions, and capital-raising transactions through financial modelling and research. Entry-level roles typically require a Finance or Business degree; international qualifications (CFA, etc.) are beneficial but not always mandatory.',
 'Finance',
 array['Commerce','Finance','Business','Economics','ICS'],
 array['bachelor','master'],
 array['analytical','structured','independent'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000309','00000000-0000-4000-8000-000000000028',true,4),
  ('00000000-0000-4000-8000-000000000309','00000000-0000-4000-8000-000000000027',false,3),
  ('00000000-0000-4000-8000-000000000309','00000000-0000-4000-8000-000000000005',false,3),
  ('00000000-0000-4000-8000-000000000309','00000000-0000-4000-8000-000000000014',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000309','00000000-0000-4000-8000-000000000110'),
  ('00000000-0000-4000-8000-000000000309','00000000-0000-4000-8000-000000000105')
on conflict do nothing;

-- Marketing Manager
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000310',
 'Marketing Manager',
 'Plan and execute brand and product promotion across digital and traditional channels. Typically requires a Marketing or Business degree; many marketers also enter from Communications or Arts backgrounds.',
 'Business',
 array['Commerce','Business','Marketing','Mass Communication','ICS'],
 array['bachelor','master'],
 array['creative','collaborative','people-focused'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000310','00000000-0000-4000-8000-000000000029',true,4),
  ('00000000-0000-4000-8000-000000000310','00000000-0000-4000-8000-000000000008',false,4),
  ('00000000-0000-4000-8000-000000000310','00000000-0000-4000-8000-000000000006',false,3),
  ('00000000-0000-4000-8000-000000000310','00000000-0000-4000-8000-000000000005',false,2)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000310','00000000-0000-4000-8000-000000000103'),
  ('00000000-0000-4000-8000-000000000310','00000000-0000-4000-8000-000000000105')
on conflict do nothing;

-- Supply Chain Manager
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000311',
 'Supply Chain Manager',
 'Oversee procurement, logistics, and distribution to ensure products reach customers efficiently. Typically requires a Business, Engineering, or Logistics degree.',
 'Business',
 array['Commerce','Business','Industrial Engineering','Logistics','ICS'],
 array['bachelor','master'],
 array['structured','analytical','collaborative'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000311','00000000-0000-4000-8000-000000000040',true,4),
  ('00000000-0000-4000-8000-000000000311','00000000-0000-4000-8000-000000000013',false,3),
  ('00000000-0000-4000-8000-000000000311','00000000-0000-4000-8000-000000000014',false,3),
  ('00000000-0000-4000-8000-000000000311','00000000-0000-4000-8000-000000000008',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000311','00000000-0000-4000-8000-000000000105'),
  ('00000000-0000-4000-8000-000000000311','00000000-0000-4000-8000-000000000108')
on conflict do nothing;

-- Entrepreneur
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000312',
 'Entrepreneur',
 'Start and grow a business venture. Education background is flexible; success depends on practical experience, resilience, and domain knowledge. Business, Engineering, and Technology backgrounds are common but not exclusive.',
 'Business',
 array['Commerce','Business','Computer Science','ICS','Pre-Engineering','Engineering'],
 array['secondary','intermediate','bachelor','master','other'],
 array['independent','creative','collaborative'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000312','00000000-0000-4000-8000-000000000041',true,4),
  ('00000000-0000-4000-8000-000000000312','00000000-0000-4000-8000-000000000008',false,4),
  ('00000000-0000-4000-8000-000000000312','00000000-0000-4000-8000-000000000013',false,3),
  ('00000000-0000-4000-8000-000000000312','00000000-0000-4000-8000-000000000029',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000312','00000000-0000-4000-8000-000000000105'),
  ('00000000-0000-4000-8000-000000000312','00000000-0000-4000-8000-000000000110')
on conflict do nothing;

-- ────────────────────────────────────────────────────────────
-- 6. NEW CAREERS — Law
-- ────────────────────────────────────────────────────────────
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000313',
 'Lawyer / Advocate',
 'Advise clients on legal matters and represent them in courts or negotiations. Requires an LLB degree and Bar Council enrolment; confirm licensing requirements with the Pakistan Bar Council or your provincial bar council before making decisions.',
 'Law',
 array['Pre-Medical','Pre-Engineering','Commerce','Arts','Humanities','Law','LLB'],
 array['bachelor','master'],
 array['analytical','people-focused','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000313','00000000-0000-4000-8000-000000000030',true,4),
  ('00000000-0000-4000-8000-000000000313','00000000-0000-4000-8000-000000000031',true,3),
  ('00000000-0000-4000-8000-000000000313','00000000-0000-4000-8000-000000000032',false,4),
  ('00000000-0000-4000-8000-000000000313','00000000-0000-4000-8000-000000000008',false,4)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000313','00000000-0000-4000-8000-000000000109'),
  ('00000000-0000-4000-8000-000000000313','00000000-0000-4000-8000-000000000114')
on conflict do nothing;

-- ────────────────────────────────────────────────────────────
-- 7. NEW CAREERS — Arts / Humanities
-- ────────────────────────────────────────────────────────────
-- Journalist
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000314',
 'Journalist',
 'Investigate, write, and report news stories across print, broadcast, and digital media. Typically requires a Mass Communication, Journalism, or English degree, though many journalists come from varied backgrounds.',
 'Media',
 array['Arts','Humanities','Mass Communication','English','Journalism'],
 array['intermediate','bachelor','master'],
 array['independent','creative','people-focused'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000314','00000000-0000-4000-8000-000000000039',true,4),
  ('00000000-0000-4000-8000-000000000314','00000000-0000-4000-8000-000000000012',true,4),
  ('00000000-0000-4000-8000-000000000314','00000000-0000-4000-8000-000000000033',false,3),
  ('00000000-0000-4000-8000-000000000314','00000000-0000-4000-8000-000000000032',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000314','00000000-0000-4000-8000-000000000112'),
  ('00000000-0000-4000-8000-000000000314','00000000-0000-4000-8000-000000000114')
on conflict do nothing;

-- Author / Content Creator
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000315',
 'Content Creator / Author',
 'Produce written, audio, or video content for digital platforms, publishers, or brands. Formal degree requirements vary widely; building a portfolio and audience is equally important.',
 'Media',
 array['Arts','Humanities','English','Mass Communication','Urdu','Social Sciences'],
 array['intermediate','bachelor','master','other'],
 array['creative','independent'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000315','00000000-0000-4000-8000-000000000038',true,4),
  ('00000000-0000-4000-8000-000000000315','00000000-0000-4000-8000-000000000012',true,3),
  ('00000000-0000-4000-8000-000000000315','00000000-0000-4000-8000-000000000006',false,3),
  ('00000000-0000-4000-8000-000000000315','00000000-0000-4000-8000-000000000008',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000315','00000000-0000-4000-8000-000000000112'),
  ('00000000-0000-4000-8000-000000000315','00000000-0000-4000-8000-000000000103')
on conflict do nothing;

-- Graphic Designer
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000316',
 'Graphic Designer',
 'Create visual concepts for branding, marketing, packaging, and digital products. A Fine Arts, Design, or related degree is common; a strong portfolio is equally important for employment.',
 'Design',
 array['Arts','Fine Arts','Design','Mass Communication','ICS','Computer Science'],
 array['intermediate','bachelor','master','other'],
 array['creative','independent','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000316','00000000-0000-4000-8000-000000000006',true,4),
  ('00000000-0000-4000-8000-000000000316','00000000-0000-4000-8000-000000000037',false,3),
  ('00000000-0000-4000-8000-000000000316','00000000-0000-4000-8000-000000000008',false,2)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000316','00000000-0000-4000-8000-000000000103'),
  ('00000000-0000-4000-8000-000000000316','00000000-0000-4000-8000-000000000112')
on conflict do nothing;

-- ────────────────────────────────────────────────────────────
-- 8. NEW CAREERS — Social Sciences
-- ────────────────────────────────────────────────────────────
-- Psychologist / Counsellor
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000317',
 'Psychologist / Mental Health Counsellor',
 'Assess and support individuals with mental health challenges through therapy and counselling. Requires a BS/MS in Psychology; licensing requirements vary — verify with the Pakistan Psychological Association or your country''s authority before making decisions.',
 'Healthcare',
 array['Social Sciences','Psychology','Arts','Pre-Medical'],
 array['bachelor','master'],
 array['people-focused','collaborative','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000317','00000000-0000-4000-8000-000000000036',true,4),
  ('00000000-0000-4000-8000-000000000317','00000000-0000-4000-8000-000000000008',true,4),
  ('00000000-0000-4000-8000-000000000317','00000000-0000-4000-8000-000000000033',false,3),
  ('00000000-0000-4000-8000-000000000317','00000000-0000-4000-8000-000000000007',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000317','00000000-0000-4000-8000-000000000104'),
  ('00000000-0000-4000-8000-000000000317','00000000-0000-4000-8000-000000000107')
on conflict do nothing;

-- Social Worker
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000318',
 'Social Worker',
 'Support individuals and communities facing hardship, inequality, or crisis through intervention and advocacy. A BSW or MSW is typically required; verify licensing requirements in your country.',
 'Social Services',
 array['Social Sciences','Sociology','Psychology','Arts'],
 array['bachelor','master'],
 array['people-focused','collaborative','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000318','00000000-0000-4000-8000-000000000036',true,4),
  ('00000000-0000-4000-8000-000000000318','00000000-0000-4000-8000-000000000008',true,4),
  ('00000000-0000-4000-8000-000000000318','00000000-0000-4000-8000-000000000013',false,3),
  ('00000000-0000-4000-8000-000000000318','00000000-0000-4000-8000-000000000032',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000318','00000000-0000-4000-8000-000000000114'),
  ('00000000-0000-4000-8000-000000000318','00000000-0000-4000-8000-000000000104')
on conflict do nothing;

-- ────────────────────────────────────────────────────────────
-- 9. NEW CAREERS — Education
-- ────────────────────────────────────────────────────────────
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000319',
 'School Teacher',
 'Educate students in a primary or secondary school setting. Requires a B.Ed or subject-specific degree; verify requirements with the relevant provincial education department before making decisions.',
 'Education',
 array['Arts','Social Sciences','Pre-Medical','Pre-Engineering','Commerce','ICS','Education','Mathematics','English','Biology','Physics','Chemistry'],
 array['bachelor','master'],
 array['people-focused','collaborative','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000319','00000000-0000-4000-8000-000000000034',true,4),
  ('00000000-0000-4000-8000-000000000319','00000000-0000-4000-8000-000000000008',true,4),
  ('00000000-0000-4000-8000-000000000319','00000000-0000-4000-8000-000000000035',false,3),
  ('00000000-0000-4000-8000-000000000319','00000000-0000-4000-8000-000000000032',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000319','00000000-0000-4000-8000-000000000111'),
  ('00000000-0000-4000-8000-000000000319','00000000-0000-4000-8000-000000000104')
on conflict do nothing;

-- University Lecturer / Researcher
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000320',
 'University Lecturer / Researcher',
 'Teach undergraduate or postgraduate students, conduct academic research, and contribute to a discipline. An MS/PhD in the relevant subject is typically expected; verify HEC and institutional requirements.',
 'Education',
 array['Arts','Social Sciences','Pre-Medical','Pre-Engineering','Commerce','ICS','Computer Science','Mathematics','English','Biology','Physics','Chemistry','Economics'],
 array['master'],
 array['analytical','independent','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000320','00000000-0000-4000-8000-000000000033',true,4),
  ('00000000-0000-4000-8000-000000000320','00000000-0000-4000-8000-000000000034',true,3),
  ('00000000-0000-4000-8000-000000000320','00000000-0000-4000-8000-000000000012',false,4),
  ('00000000-0000-4000-8000-000000000320','00000000-0000-4000-8000-000000000032',false,4)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000320','00000000-0000-4000-8000-000000000111'),
  ('00000000-0000-4000-8000-000000000320','00000000-0000-4000-8000-000000000102')
on conflict do nothing;

-- ────────────────────────────────────────────────────────────
-- 10. NEW CAREERS — Science (cross-background)
-- ────────────────────────────────────────────────────────────
-- Environmental Scientist
insert into careers(id,title,description,industry,academic_fields,education_levels,personality) values
('00000000-0000-4000-8000-000000000321',
 'Environmental Scientist',
 'Study how human activity affects ecosystems and develop strategies to protect the environment. Typically requires a BS in Environmental Science, Biology, Chemistry, or a related field.',
 'Science',
 array['Pre-Medical','Pre-Engineering','Biology','Chemistry','Environmental Science','Geography'],
 array['bachelor','master'],
 array['analytical','independent','structured'])
on conflict(title) do nothing;

insert into career_skills values
  ('00000000-0000-4000-8000-000000000321','00000000-0000-4000-8000-000000000017',true,3),
  ('00000000-0000-4000-8000-000000000321','00000000-0000-4000-8000-000000000018',false,3),
  ('00000000-0000-4000-8000-000000000321','00000000-0000-4000-8000-000000000033',false,3),
  ('00000000-0000-4000-8000-000000000321','00000000-0000-4000-8000-000000000005',false,3)
on conflict do nothing;

insert into career_interests values
  ('00000000-0000-4000-8000-000000000321','00000000-0000-4000-8000-000000000113'),
  ('00000000-0000-4000-8000-000000000321','00000000-0000-4000-8000-000000000102')
on conflict do nothing;

-- ────────────────────────────────────────────────────────────
-- 11. LEARNING RESOURCES for new skills (open, freely accessible)
-- ────────────────────────────────────────────────────────────
insert into learning_resources(skill_id,title,url,kind,weeks,project) values
  ('00000000-0000-4000-8000-000000000017','Khan Academy – Biology','https://www.khanacademy.org/science/biology','documentation',2,'Summarise a cell-biology topic with diagrams and share it as a study guide.'),
  ('00000000-0000-4000-8000-000000000018','Khan Academy – Chemistry','https://www.khanacademy.org/science/chemistry','documentation',2,'Complete a chemistry problem set and write a brief report on one reaction type.'),
  ('00000000-0000-4000-8000-000000000019','Khan Academy – Physics','https://www.khanacademy.org/science/physics','documentation',2,'Solve a set of physics problems and document your working process.'),
  ('00000000-0000-4000-8000-000000000020','Khan Academy – Mathematics','https://www.khanacademy.org/math','documentation',2,'Build a portfolio of solved problems from at least two topic areas.'),
  ('00000000-0000-4000-8000-000000000023','OpenLearn – Introduction to Forensic Science (Lab Methods)','https://www.open.edu/openlearn/science-maths-technology/introduction-forensic-science/content-section-0','documentation',2,'Write a one-page lab report describing a standard scientific procedure.'),
  ('00000000-0000-4000-8000-000000000024','Autodesk – Free AutoCAD Learning','https://www.autodesk.com/education/edu-software/overview','documentation',3,'Draw a simple 2D floor plan or mechanical part using AutoCAD or equivalent free tool.'),
  ('00000000-0000-4000-8000-000000000025','All About Circuits – Free Textbooks','https://www.allaboutcircuits.com/textbook/','documentation',3,'Analyse a simple series-parallel circuit and calculate voltage/current values.'),
  ('00000000-0000-4000-8000-000000000027','AccountingCoach – Free Accounting Basics','https://www.accountingcoach.com/accounting-basics/outline','documentation',2,'Prepare a sample income statement and balance sheet using publicly available data.'),
  ('00000000-0000-4000-8000-000000000028','Corporate Finance Institute – Free Courses','https://corporatefinanceinstitute.com/resources/','documentation',2,'Build a simple financial model in a spreadsheet for a hypothetical small business.'),
  ('00000000-0000-4000-8000-000000000030','OpenLearn – Law','https://www.open.edu/openlearn/society-politics-law/law','documentation',2,'Write a one-page case brief summarising a landmark court ruling.'),
  ('00000000-0000-4000-8000-000000000032','Toastmasters International – Free Resources','https://www.toastmasters.org/resources','documentation',2,'Deliver a 5-minute prepared speech and record it for self-review.'),
  ('00000000-0000-4000-8000-000000000033','OpenLearn – Research Methods','https://www.open.edu/openlearn/education-development/research-methods-education/content-section-0','documentation',2,'Design a small survey or interview study on a topic of your choice.'),
  ('00000000-0000-4000-8000-000000000034','Cambridge Open Learning – Teaching Resources','https://www.open.edu/openlearn/education-development','documentation',2,'Plan a 30-minute lesson on a subject you know well.'),
  ('00000000-0000-4000-8000-000000000036','OpenLearn – Counselling Skills','https://www.open.edu/openlearn/health-sports-psychology/mental-health/developing-counselling-skills/content-section-overview','documentation',2,'Write a reflective journal entry on an active-listening exercise.'),
  ('00000000-0000-4000-8000-000000000037','Blender Fundamentals (free)','https://www.blender.org/support/tutorials/','documentation',3,'Create a simple 3D object or scene and export a rendered image.'),
  ('00000000-0000-4000-8000-000000000038','The Write Practice – Free Writing Lessons','https://thewritepractice.com/','documentation',2,'Complete a 1,000-word creative writing exercise and seek peer feedback.'),
  ('00000000-0000-4000-8000-000000000039','Reuters Journalism Training – Free Modules','https://www.reuters.com/plus/journalism-training','documentation',2,'Write a 400-word news article using the inverted pyramid structure.')
on conflict do nothing;

commit;
