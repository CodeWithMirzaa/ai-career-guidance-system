import type { Request, Response, NextFunction } from "express";
import type { SupabaseClient } from "@supabase/supabase-js";
import { database, unwrap } from "../config/supabase.js";
declare global {
  namespace Express {
    interface Request {
      db: SupabaseClient;
      userId: string;
      role: string;
      profile: any;
    }
  }
}
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!token) return res.status(401).json({ error: "Please sign in." });
    req.db = database(token);
    const { data, error } = await req.db.auth.getUser(token);
    if (error || !data.user?.email_confirmed_at)
      return res
        .status(401)
        .json({ error: "A verified email and valid session are required." });
    req.userId = data.user.id;
    const profile = unwrap(
      await req.db.from("profiles").select("*").eq("id", req.userId).single(),
    );
    if (!profile?.active)
      return res.status(403).json({ error: "Account is inactive." });
    req.profile = profile;
    req.role = profile.role;
    next();
  } catch (e) {
    next(e);
  }
}
export const allow =
  (...roles: string[]) =>
  (req: Request, res: Response, next: NextFunction) =>
    roles.includes(req.role)
      ? next()
      : res
          .status(403)
          .json({ error: "You do not have permission for this action." });
