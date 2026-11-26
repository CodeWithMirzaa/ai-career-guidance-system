import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { app } from "../src/app.js";
test("health explicitly reports setup state", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.data.status, "ok");
  assert.equal(typeof response.body.data.databaseConfigured, "boolean");
});
test("protected API denies unauthenticated requests", async () => {
  for (const path of [
    "/api/me",
    "/api/admin/users",
    "/api/counsellor/students",
    "/api/recommendations",
  ]) {
    const r = await request(app).get(path);
    assert.equal(r.status, 401, path);
  }
});
test("unknown endpoint is a real 404", async () => {
  const r = await request(app).get("/not-an-endpoint");
  assert.equal(r.status, 404);
});
test("malformed JSON does not crash API", async () => {
  const r = await request(app)
    .post("/api/assessments")
    .set("Content-Type", "application/json")
    .send("{broken");
  assert.equal(r.status, 400);
});

import { allow } from "../src/middleware/authMiddleware.js";
test("role middleware denies student and counsellor access to administrator actions", () => {
  for (const role of ["student", "counsellor"]) {
    let status = 200,
      next = false;
    const res = {
      status(n: number) {
        status = n;
        return this;
      },
      json() {
        return this;
      },
    };
    allow("admin")({ role } as any, res as any, () => {
      next = true;
    });
    assert.equal(status, 403);
    assert.equal(next, false);
  }
  let next = false;
  allow("admin")({ role: "admin" } as any, {} as any, () => {
    next = true;
  });
  assert.equal(next, true);
});
