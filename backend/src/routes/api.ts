import { Router } from "express";
import { z } from "zod";
import {
  database,
  trustedDatabase,
  unwrap,
  configured,
} from "../config/supabase.js";
import { authenticate, allow } from "../middleware/authMiddleware.js";
import {
  attributes,
  profileInput,
  settingsInput,
  careerInput,
  uuid,
} from "../services/validation.js";
import {
  careerSelect,
  loadProfile,
  loadGuidanceAttributes,
  syncRoadmap,
  refreshRoadmaps,
  event,
} from "../services/dataService.js";
import { recommend } from "../services/recommendationEngine.js";
import { validateAcademicSelection } from "../services/academicCatalog.js";
import type { Career, Settings } from "../services/types.js";
export const api = Router();
api.get("/health", (_req, res) =>
  res.json({
    data: {
      status: "ok",
      databaseConfigured: configured(),
      trustedWritesConfigured: Boolean(process.env.SUPABASE_SECRET_KEY),
    },
  }),
);
api.get("/catalog", async (_req, res) => {
  const db = database();
  const [careers, skills, interests] = await Promise.all([
    db.from("careers").select(careerSelect).eq("active", true).order("title"),
    db.from("skills").select("*").order("name"),
    db.from("interests").select("*").order("name"),
  ]);
  res.json({
    data: {
      careers: unwrap(careers),
      skills: unwrap(skills),
      interests: unwrap(interests),
    },
  });
});
api.use(authenticate);
api.get("/me", async (req, res) =>
  res.json({ data: await loadProfile(req.db, req.userId) }),
);
api.put("/profile", allow("student"), async (req, res) => {
  const input = profileInput.parse(req.body);
  unwrap(await req.db.rpc("save_profile", { p: input }));
  await refreshRoadmaps(req.userId, input);
  await event(req.userId, "profile_updated");
  res.json({ data: await loadProfile(req.db, req.userId) });
});
api.get("/questions", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db
        .from("assessment_questions")
        .select("*")
        .eq("active", true)
        .order("position"),
    ),
  }),
);
api.get("/assessments", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db
        .from("assessments")
        .select("*")
        .eq("student_id", req.userId)
        .order("created_at", { ascending: false }),
    ),
  }),
);
api.post("/assessments", allow("student"), async (req, res) => {
  const existing = unwrap(
    await req.db
      .from("assessments")
      .select("*")
      .eq("student_id", req.userId)
      .eq("status", "draft")
      .maybeSingle(),
  );
  if (existing) return res.json({ data: existing });
  const p = await loadProfile(req.db, req.userId);
  const questions = unwrap(
    await req.db
      .from("assessment_questions")
      .select("*")
      .eq("active", true)
      .order("position"),
  );
  const answer = {
    education_level: p.education_level || "bachelor",
    field_of_study: p.field_of_study || "",
    study_stage: p.study_stage || null,
    subjects: p.subjects || [],
    unstudied_skills: p.unstudied_skills || [],
    gpa: p.gpa,
    skills: p.skills,
    interests: p.interests,
    personality: p.personality,
  };
  res.status(201).json({
    data: unwrap(
      await req.db
        .from("assessments")
        .insert({
          student_id: req.userId,
          answers: answer,
          question_snapshot: questions,
        })
        .select()
        .single(),
    ),
  });
});
api.put("/assessments/:id", allow("student"), async (req, res) => {
  const id = uuid.parse(req.params.id);
  const body = z
    .object({
      step: z.number().int().min(0).max(3),
      answers: attributes.extend({ field_of_study: z.string().max(120) }),
    })
    .strict()
    .parse(req.body);

  if (body.answers.field_of_study && body.answers.education_level) {
    const skillsList = unwrap(
      await req.db.from("skills").select("id, name"),
    ) as { id: string; name: string }[];
    const check = validateAcademicSelection(
      body.answers.education_level,
      body.answers.field_of_study,
      body.answers.skills || {},
      skillsList || [],
    );
    if (!check.valid) {
      throw Object.assign(
        new Error(check.error || "Invalid academic programme or skills"),
        { status: 422 },
      );
    }
  }

  res.json({
    data: unwrap(
      await req.db
        .from("assessments")
        .update(body)
        .eq("id", id)
        .eq("student_id", req.userId)
        .eq("status", "draft")
        .select()
        .single(),
    ),
  });
});
api.post("/assessments/:id/submit", allow("student"), async (req, res) => {
  const aid = uuid.parse(req.params.id);
  const assessment = unwrap(
    await req.db
      .from("assessments")
      .select("*")
      .eq("id", aid)
      .eq("student_id", req.userId)
      .single(),
  );
  const profile = await loadProfile(req.db, req.userId);
  const combined = {
    education_level:
      assessment.answers?.education_level ||
      profile.education_level ||
      "bachelor",
    field_of_study:
      assessment.answers?.field_of_study || profile.field_of_study || "",
    study_stage:
      assessment.answers?.study_stage || profile.study_stage || null,
    subjects:
      assessment.answers?.subjects || profile.subjects || [],
    unstudied_skills:
      assessment.answers?.unstudied_skills || profile.unstudied_skills || [],
    gpa: assessment.answers?.gpa ?? profile.gpa ?? null,
    skills: assessment.answers?.skills || profile.skills || {},
    interests: assessment.answers?.interests || profile.interests || [],
    personality: assessment.answers?.personality || profile.personality || [],
  };
  const input = attributes.parse(combined);

  if (input.field_of_study && input.education_level) {
    const skillsList = unwrap(
      await req.db.from("skills").select("id, name"),
    ) as { id: string; name: string }[];
    const check = validateAcademicSelection(
      input.education_level,
      input.field_of_study,
      input.skills || {},
      skillsList || [],
    );
    if (!check.valid) {
      throw Object.assign(
        new Error(check.error || "Invalid academic programme or skills"),
        { status: 422 },
      );
    }
  }
  if (
    !Object.values(input.skills).some((x) => x > 0) ||
    !input.interests.length ||
    !input.personality.length
  )
    throw Object.assign(
      new Error("Select at least one skill, interest and work preference."),
      { status: 422 },
    );
  const careers = unwrap(
    await req.db.from("careers").select(careerSelect).eq("active", true),
  ) as Career[];
  if (!careers.length)
    throw Object.assign(
      new Error("No active careers. Ask an administrator to add career data."),
      { status: 409 },
    );
  const settings = unwrap(
    await req.db
      .from("recommendation_settings")
      .select("*")
      .eq("id", 1)
      .single(),
  ) as Settings;
  const results = recommend(input, careers, settings);
  const run = unwrap(
    await trustedDatabase().rpc("persist_recommendations", {
      sid: req.userId,
      aid,
      input_data: input,
      settings_data: settings,
      results,
    }),
  );
  await refreshRoadmaps(req.userId, input);
  try {
    await req.db.rpc("save_profile", {
      p: {
        full_name: profile.full_name || "Student",
        contact: profile.contact || "",
        bio: profile.bio || "",
        ...input,
      },
    });
  } catch {
    // continue
  }
  res.json({ data: { run_id: run } });
});
api.get("/recommendations", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db
        .from("recommendation_runs")
        .select("*,recommendations(*)")
        .eq("student_id", req.userId)
        .order("created_at", { ascending: false }),
    ),
  }),
);
api.get("/roadmaps", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db
        .from("roadmaps")
        .select("*,careers(title),roadmap_items(*)")
        .eq("student_id", req.userId)
        .order("updated_at", { ascending: false }),
    ),
  }),
);
api.post("/roadmaps", allow("student"), async (req, res) => {
  const careerId = uuid.parse(req.body.career_id);
  unwrap(
    await req.db
      .from("careers")
      .select("id")
      .eq("id", careerId)
      .eq("active", true)
      .single(),
  );
  const p = await loadGuidanceAttributes(req.db, req.userId);
  const result = await syncRoadmap(req.userId, careerId, p);
  await event(req.userId, "roadmap_created");
  res.json({ data: result });
});
api.patch("/roadmaps/items/:id", allow("student"), async (req, res) => {
  const id = uuid.parse(req.params.id);
  const { completed } = z
    .object({ completed: z.boolean() })
    .strict()
    .parse(req.body);
  const item = unwrap(
    await req.db
      .from("roadmap_items")
      .select("*,roadmaps!inner(student_id)")
      .eq("id", id)
      .single(),
  );
  if (item.roadmaps.student_id !== req.userId)
    return res.status(403).json({ error: "Not your roadmap." });
  res.json({
    data: unwrap(
      await trustedDatabase()
        .from("roadmap_items")
        .update({ completed })
        .eq("id", id)
        .select()
        .single(),
    ),
  });
});
api.get("/reports", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db
        .from("reports")
        .select("*")
        .eq("student_id", req.userId)
        .order("created_at", { ascending: false }),
    ),
  }),
);
api.post("/reports", allow("student"), async (req, res) => {
  const runId = uuid.parse(req.body.run_id);
  const run = unwrap(
    await req.db
      .from("recommendation_runs")
      .select("*,recommendations(*)")
      .eq("id", runId)
      .eq("student_id", req.userId)
      .single(),
  );
  const roadmaps = unwrap(
    await req.db
      .from("roadmaps")
      .select("*,careers(title),roadmap_items(*)")
      .eq("student_id", req.userId),
  );
  res.json({
    data: unwrap(
      await trustedDatabase()
        .from("reports")
        .insert({
          student_id: req.userId,
          title: "Career assessment & roadmap report",
          payload: { name: req.profile.full_name, run, roadmaps },
        })
        .select()
        .single(),
    ),
  });
  await event(req.userId, "report_created");
});
api.get("/counsellors", async (req, res) =>
  res.json({ data: unwrap(await req.db.rpc("counsellor_directory")) }),
);
api.get("/permissions", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db
        .from("counsellor_permissions")
        .select("*")
        .eq("student_id", req.userId),
    ),
  }),
);
api.post("/permissions", allow("student"), async (req, res) => {
  const id = uuid.parse(req.body.counsellor_id);
  res.json({
    data: unwrap(
      await req.db
        .from("counsellor_permissions")
        .insert({ student_id: req.userId, counsellor_id: id })
        .select()
        .single(),
    ),
  });
});
api.delete("/permissions/:id", allow("student"), async (req, res) => {
  unwrap(
    await req.db
      .from("counsellor_permissions")
      .delete()
      .eq("student_id", req.userId)
      .eq("counsellor_id", uuid.parse(req.params.id)),
  );
  res.json({ data: true });
});
api.get("/notes", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db
        .from("counsellor_notes")
        .select("*")
        .eq("student_id", req.userId)
        .order("created_at", { ascending: false }),
    ),
  }),
);
api.get("/counsellor/students", allow("counsellor"), async (req, res) => {
  const permissions =
    unwrap(
      await req.db
        .from("counsellor_permissions")
        .select("student_id")
        .eq("counsellor_id", req.userId),
    ) || [];
  if (!permissions.length) return res.json({ data: [] });
  res.json({
    data: unwrap(
      await req.db
        .from("profiles")
        .select("id,full_name,education_level,field_of_study")
        .in(
          "id",
          permissions.map((x) => x.student_id),
        ),
    ),
  });
});
api.get("/counsellor/students/:id", allow("counsellor"), async (req, res) => {
  const id = uuid.parse(req.params.id);
  const profile = await loadProfile(req.db, id);
  const [assessments, runs, notes] = await Promise.all([
    req.db
      .from("assessments")
      .select("*")
      .eq("student_id", id)
      .order("created_at", { ascending: false }),
    req.db
      .from("recommendation_runs")
      .select("*,recommendations(*)")
      .eq("student_id", id)
      .order("created_at", { ascending: false }),
    req.db
      .from("counsellor_notes")
      .select("*")
      .eq("student_id", id)
      .order("created_at", { ascending: false }),
  ]);
  res.json({
    data: {
      profile,
      assessments: unwrap(assessments),
      runs: unwrap(runs),
      notes: unwrap(notes),
    },
  });
});
api.post("/counsellor/notes", allow("counsellor"), async (req, res) => {
  const input = z
    .object({
      student_id: uuid,
      assessment_id: uuid.nullable(),
      body: z.string().trim().min(1).max(5000),
    })
    .strict()
    .parse(req.body);
  res.json({
    data: unwrap(
      await req.db
        .from("counsellor_notes")
        .insert({ ...input, counsellor_id: req.userId })
        .select()
        .single(),
    ),
  });
});
api.post("/advisor", allow("student"), async (req, res) => {
  const { career_id, topic } = z
    .object({
      career_id: uuid,
      topic: z.enum(["why", "skills", "gaps", "roadmap", "description"]),
    })
    .strict()
    .parse(req.body);
  const c = unwrap(
    await req.db
      .from("careers")
      .select(careerSelect)
      .eq("id", career_id)
      .single(),
  ) as Career;
  const p = await loadGuidanceAttributes(req.db, req.userId);
  const s = unwrap(
    await req.db
      .from("recommendation_settings")
      .select("*")
      .eq("id", 1)
      .single(),
  ) as Settings;
  const result = recommend(p, [c], s)[0];
  const missing =
    result.factors.missing.map((x) => x.skills?.name).join(", ") ||
    "No current skill gaps";
  const answers = {
    why: result.factors.reasons.join(" "),
    skills: c.career_skills
      .map(
        (x) =>
          `${x.skills?.name}: level ${x.target_level}/5${x.essential ? " (essential)" : ""}`,
      )
      .join("; "),
    gaps: missing,
    roadmap: `Start with these skill gaps: ${missing}. Open Learning Roadmaps for curated resources and milestones.`,
    description: c.description,
  };
  res.json({
    data: {
      answer: answers[topic],
      basis:
        "Curated career knowledge base and your latest profile or submitted assessment. This is a guided advisor, not an LLM.",
    },
  });
});
api.get("/trends", async (_req, res) => {
  res.json({ data: unwrap(await trustedDatabase().rpc("platform_trends")) });
});
api.use("/admin", allow("admin"));
api.get("/admin/analytics", async (req, res) => {
  const [users, careers, assessments, events, runs, notes] = await Promise.all([
    req.db.from("profiles").select("id,role,active"),
    req.db.from("careers").select("id"),
    req.db.from("assessments").select("status,created_at,answers"),
    req.db
      .from("analytics_events")
      .select("event,created_at")
      .order("created_at", { ascending: false }),
    req.db.from("recommendation_runs").select("id"),
    req.db.from("counsellor_notes").select("id"),
  ]);
  const u = unwrap(users) || [],
    a = unwrap(assessments) || [];
  res.json({
    data: {
      users: u.length,
      students: u.filter((x) => x.role === "student").length,
      counsellors: u.filter((x) => x.role === "counsellor").length,
      careers: unwrap(careers)?.length,
      assessments: a.length,
      submitted: a.filter((x) => x.status === "submitted").length,
      runs: unwrap(runs)?.length,
      notes: unwrap(notes)?.length,
      events: unwrap(events),
      interests: a
        .filter((x) => x.status === "submitted")
        .flatMap((x) => x.answers.interests || []),
    },
  });
});
api.get("/admin/users", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db
        .from("profiles")
        .select("id,full_name,role,active,created_at")
        .order("created_at", { ascending: false }),
    ),
  }),
);
api.patch("/admin/users/:id", async (req, res) => {
  const id = uuid.parse(req.params.id);
  const body = z
    .object({
      role: z.enum(["student", "admin", "counsellor"]),
      active: z.boolean(),
    })
    .strict()
    .parse(req.body);
  if (id === req.userId)
    return res
      .status(400)
      .json({ error: "You cannot change your own role or status." });
  res.json({
    data: unwrap(
      await req.db.from("profiles").update(body).eq("id", id).select().single(),
    ),
  });
});
api.get("/admin/careers", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db.from("careers").select(careerSelect).order("title"),
    ),
  }),
);
api.post("/admin/careers", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db.rpc("save_career", {
        cid: null,
        p: careerInput.parse(req.body),
      }),
    ),
  }),
);
api.put("/admin/careers/:id", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db.rpc("save_career", {
        cid: uuid.parse(req.params.id),
        p: careerInput.parse(req.body),
      }),
    ),
  }),
);
api.post("/admin/skills", async (req, res) => {
  const p = z
    .object({
      name: z.string().trim().min(2).max(100),
      category: z.string().min(1).max(100),
    })
    .strict()
    .parse(req.body);
  res.json({
    data: unwrap(await req.db.from("skills").insert(p).select().single()),
  });
});
api.put("/admin/skills/:id", async (req, res) => {
  const p = z
    .object({
      name: z.string().trim().min(2).max(100),
      category: z.string().min(1).max(100),
    })
    .strict()
    .parse(req.body);
  res.json({
    data: unwrap(
      await req.db
        .from("skills")
        .update(p)
        .eq("id", uuid.parse(req.params.id))
        .select()
        .single(),
    ),
  });
});
api.get("/admin/settings", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db
        .from("recommendation_settings")
        .select("*")
        .eq("id", 1)
        .single(),
    ),
  }),
);
api.put("/admin/settings", async (req, res) => {
  unwrap(
    await req.db.rpc("update_weights", { p: settingsInput.parse(req.body) }),
  );
  res.json({ data: true });
});
api.get("/admin/questions", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db.from("assessment_questions").select("*").order("position"),
    ),
  }),
);
api.put("/admin/questions/:id", async (req, res) => {
  const p = z
    .object({ prompt: z.string().trim().min(10).max(500), active: z.boolean() })
    .strict()
    .parse(req.body);
  res.json({
    data: unwrap(
      await req.db
        .from("assessment_questions")
        .update(p)
        .eq("id", uuid.parse(req.params.id))
        .select()
        .single(),
    ),
  });
});
api.get("/admin/audit", async (req, res) =>
  res.json({
    data: unwrap(
      await req.db
        .from("admin_audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200),
    ),
  }),
);
