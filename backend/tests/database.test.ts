import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
const base = new URL("../../database/", import.meta.url);
const ids = {
  s: "10000000-0000-4000-8000-000000000001",
  other: "10000000-0000-4000-8000-000000000002",
  c: "10000000-0000-4000-8000-000000000003",
  admin: "10000000-0000-4000-8000-000000000004",
};
test("PostgreSQL schema, RLS isolation, invitations, revocation and trusted writes", async (t) => {
  const db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb);create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;create function auth.role() returns text language sql stable as $$ select nullif(current_setting('request.jwt.claim.role',true),'') $$;grant usage on schema auth to anon,authenticated,service_role;grant execute on all functions in schema auth to anon,authenticated,service_role;`,
  );
  // PGlite already supplies gen_random_uuid; production uses standard pgcrypto extension.
  await db.exec(
    (await readFile(new URL("schema.sql", base), "utf8")).replace(
      "create extension if not exists pgcrypto;",
      "",
    ),
  );
  await db.exec(await readFile(new URL("policies.sql", base), "utf8"));
  await db.exec(await readFile(new URL("seed.sql", base), "utf8"));
  for (const [name, id] of Object.entries(ids))
    await db.query("insert into auth.users values($1,$2,now(),$3)", [
      id,
      name + "@example.test",
      JSON.stringify({ full_name: name, role: "admin" }),
    ]);
  await db.query("update profiles set role='counsellor' where id=$1", [ids.c]);
  await db.query("update profiles set role='admin' where id=$1", [ids.admin]);
  async function login(id: string, role = "authenticated") {
    await db.exec("reset role");
    await db.query(
      "select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.role',$2,false)",
      [id, role],
    );
    await db.exec(`set role ${role}`);
  }
  await t.test("signup metadata cannot create an administrator", async () => {
    const r = await db.query<{ role: string }>(
      "select role from profiles where id=$1",
      [ids.s],
    );
    assert.equal(r.rows[0].role, "student");
  });
  await t.test("student sees own profile only", async () => {
    await login(ids.s);
    const r = await db.query("select * from profiles");
    assert.equal(r.rows.length, 1);
  });
  await t.test("student cannot promote self or change weights", async () => {
    await assert.rejects(
      db.query("update profiles set role='admin' where id=$1", [ids.s]),
    );
    await db.query(
      "update recommendation_settings set rule_weight=1,cosine_weight=0",
    );
    const r = await db.query<{ rule_weight: number }>(
      "select rule_weight from recommendation_settings",
    );
    assert.equal(Number(r.rows[0].rule_weight), 0.6);
  });
  await t.test("uninvited counsellor cannot read student", async () => {
    await login(ids.c);
    assert.equal(
      (await db.query("select * from profiles where id=$1", [ids.s])).rows
        .length,
      0,
    );
  });
  await t.test("student can grant access to valid counsellor", async () => {
    await login(ids.s);
    await db.query(
      "insert into counsellor_permissions(student_id,counsellor_id) values($1,$2)",
      [ids.s, ids.c],
    );
    await assert.rejects(
      db.query("insert into counsellor_permissions values($1,$2,now())", [
        ids.s,
        ids.other,
      ]),
    );
    await login(ids.c);
    assert.equal(
      (await db.query("select * from profiles where id=$1", [ids.s])).rows
        .length,
      1,
    );
  });
  let assessmentId = "";
  await t.test("assessment resume and ownership restrictions", async () => {
    await login(ids.s);
    const r = await db.query<{ id: string }>(
      "insert into assessments(student_id,answers) values($1,'{}') returning id",
      [ids.s],
    );
    assessmentId = r.rows[0].id;
    await db.query("update assessments set step=2 where id=$1", [assessmentId]);
    assert.equal(
      (
        await db.query<{ step: number }>(
          "select step from assessments where id=$1",
          [assessmentId],
        )
      ).rows[0].step,
      2,
    );
    await assert.rejects(
      db.query("update assessments set status='submitted' where id=$1", [
        assessmentId,
      ]),
    );
    await login(ids.other);
    assert.equal((await db.query("select * from assessments")).rows.length, 0);
  });
  await t.test(
    "counsellor notes require matching shared assessment",
    async () => {
      await login(ids.c);
      await db.query(
        "insert into counsellor_notes(student_id,counsellor_id,assessment_id,body) values($1,$2,$3,$4)",
        [ids.s, ids.c, assessmentId, "Build a portfolio."],
      );
      await assert.rejects(
        db.query(
          "insert into counsellor_notes(student_id,counsellor_id,body) values($1,$2,$3)",
          [ids.other, ids.c, "Not allowed"],
        ),
      );
    },
  );
  await t.test(
    "revocation immediately removes subsequent reads and writes",
    async () => {
      await login(ids.s);
      await db.query("delete from counsellor_permissions where student_id=$1", [
        ids.s,
      ]);
      await login(ids.c);
      assert.equal(
        (await db.query("select * from assessments")).rows.length,
        0,
      );
      assert.equal(
        (await db.query("select * from counsellor_notes")).rows.length,
        0,
      );
      await assert.rejects(
        db.query(
          "insert into counsellor_notes(student_id,counsellor_id,body) values($1,$2,$3)",
          [ids.s, ids.c, "Cannot add"],
        ),
      );
    },
  );
  await t.test(
    "client cannot insert fabricated recommendation runs",
    async () => {
      await login(ids.s);
      await assert.rejects(
        db.query(
          "insert into recommendation_runs(student_id,assessment_id,input_snapshot,settings_snapshot) values($1,$2,'{}','{}')",
          [ids.s, assessmentId],
        ),
      );
      await assert.rejects(
        db.query("select persist_recommendations($1,$2,'{}','{}','[]')", [
          ids.s,
          assessmentId,
        ]),
      );
    },
  );
  await t.test("server submission is atomic and idempotent", async () => {
    await login(ids.s, "service_role");
    const run = await db.query<{ id: string }>(
      "select persist_recommendations($1,$2,'{}','{}','[]') as id",
      [ids.s, assessmentId],
    );
    const again = await db.query<{ id: string }>(
      "select persist_recommendations($1,$2,'{}','{}','[]') as id",
      [ids.s, assessmentId],
    );
    assert.equal(run.rows[0].id, again.rows[0].id);
    await login(ids.s);
    assert.equal(
      (
        await db.query<{ status: string }>(
          "select status from assessments where id=$1",
          [assessmentId],
        )
      ).rows[0].status,
      "submitted",
    );
    assert.equal(
      (await db.query("select * from recommendation_runs")).rows.length,
      1,
    );
  });
  await t.test(
    "admin updates weights with audit trail; log cannot be rewritten",
    async () => {
      await login(ids.admin);
      await db.query(
        'select update_weights(\'{"rule_weight":0.7,"cosine_weight":0.3,"essential_penalty":5}\')',
      );
      const r = await db.query<{ version: number }>(
        "select version from recommendation_settings",
      );
      assert.equal(r.rows[0].version, 2);
      assert.ok(
        (await db.query("select * from admin_audit_logs")).rows.length >= 1,
      );
      await assert.rejects(
        db.exec("update admin_audit_logs set action='FORGED'"),
      );
    },
  );

  await t.test(
    "profile RPC saves normalised skills and interests atomically",
    async () => {
      await login(ids.s);
      const p = {
        full_name: "Test Student",
        education_level: "bachelor",
        field_of_study: "Computer Science",
        gpa: 3,
        bio: "Learning",
        contact: "",
        personality: ["analytical"],
        skills: { "00000000-0000-4000-8000-000000000001": 3 },
        interests: ["00000000-0000-4000-8000-000000000101"],
      };
      await db.query("select save_profile($1::jsonb)", [JSON.stringify(p)]);
      assert.equal(
        (await db.query<{ level: number }>("select level from student_skills"))
          .rows[0].level,
        3,
      );
      await assert.rejects(
        db.query("select save_profile($1::jsonb)", [
          JSON.stringify({
            ...p,
            skills: { "00000000-0000-4000-8000-999999999999": 3 },
          }),
        ]),
      );
      assert.equal(
        (await db.query<{ level: number }>("select level from student_skills"))
          .rows[0].level,
        3,
      );
    },
  );
  await t.test(
    "admin career RPC persists relations, archive and audit",
    async () => {
      await login(ids.admin);
      const career = {
        title: "Test Career",
        description: "A database integration test career",
        industry: "Testing",
        active: true,
        academic_fields: ["Computer Science"],
        education_levels: ["bachelor"],
        personality: ["analytical"],
        growth: null,
        salary_min: null,
        salary_max: null,
        salary_currency: null,
        salary_source: null,
        salary_reviewed_at: null,
        skills: [
          {
            skill_id: "00000000-0000-4000-8000-000000000001",
            target_level: 3,
            essential: true,
          },
        ],
        interests: ["00000000-0000-4000-8000-000000000101"],
      };
      const r = await db.query<{ id: string }>(
        "select save_career(null,$1::jsonb) as id",
        [JSON.stringify(career)],
      );
      assert.equal(
        (
          await db.query("select * from career_skills where career_id=$1", [
            r.rows[0].id,
          ])
        ).rows.length,
        1,
      );
      await db.query("select save_career($1,$2::jsonb)", [
        r.rows[0].id,
        JSON.stringify({ ...career, active: false }),
      ]);
      await login(ids.s);
      assert.equal(
        (await db.query("select * from careers where id=$1", [r.rows[0].id]))
          .rows.length,
        0,
      );
      await assert.rejects(
        db.query("select save_career(null,$1::jsonb)", [
          JSON.stringify(career),
        ]),
      );
    },
  );
  await t.test(
    "private roadmaps and reports remain read-only to other students",
    async () => {
      await login(ids.s, "service_role");
      assert.ok(
        Array.isArray((await db.query("select * from platform_trends()")).rows),
      );
      const r = await db.query<{ id: string }>(
        "insert into roadmaps(student_id,career_id) values($1,$2) returning id",
        [ids.s, "00000000-0000-4000-8000-000000000201"],
      );
      await db.query(
        "insert into roadmap_items(roadmap_id,skill_id,title,project) values($1,$2,'Learn JavaScript','Build a small app')",
        [r.rows[0].id, "00000000-0000-4000-8000-000000000001"],
      );
      await db.query(
        "insert into reports(student_id,title,payload) values($1,'Saved report','{}')",
        [ids.s],
      );
      await login(ids.s);
      assert.equal(
        (await db.query("select * from roadmap_items")).rows.length,
        1,
      );
      assert.equal((await db.query("select * from reports")).rows.length, 1);
      await assert.rejects(db.exec("update roadmap_items set completed=true"));
      await login(ids.other);
      assert.equal(
        (await db.query("select * from roadmap_items")).rows.length,
        0,
      );
      assert.equal((await db.query("select * from reports")).rows.length, 0);
    },
  );
  await t.test("inactive student cannot access private records", async () => {
    await login(ids.admin);
    await db.query("update profiles set active=false where id=$1", [ids.s]);
    await login(ids.s);
    assert.equal(
      (await db.query("select * from recommendation_runs")).rows.length,
      0,
    );
  });
  await db.close();
});
