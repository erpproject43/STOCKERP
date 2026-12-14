// A. Utilisateurs (création : POST /auth/invitations)
import { Router } from "express";
import { z } from "zod";
import { User } from "../../models/index.js";
import { ActivityLog } from "../../models/admin.model.js";
import { forgotPassword } from "../auth/auth.service.js";
import { handle, httpError, paginate } from "../admin/http.js";
import { found, own, paramId, search, text } from "./common.js";

const router = Router();
const ROLES = ["Accountant", "Sales", "Warehouse", "Purchase"];
const fields = "name email phone role active createdAt";
// le Manager ne modifie que ses employés
const employee = (req) => own(req, { _id: paramId(req), role: { $in: ROLES } });
const closeSessions = { $inc: { tokenVersion: 1 }, $unset: { refreshTokenHash: 1, refreshTokenExpiresAt: 1 } };

router.get("/", handle(async (req, res) => {
  const q = z.object({
    role: z.enum(["Manager", ...ROLES]).optional(),
    active: z.enum(["true", "false"]).optional(),
    search: text(100).optional(),
  }).parse(req.query);
  res.json(await paginate(User, own(req, {
    ...(q.role && { role: q.role }),
    ...(q.active && { active: q.active === "true" }),
    ...(q.search && search(q.search, ["name", "email"])),
  }), req));
}));

router.get("/:id", handle(async (req, res) => {
  res.json(found(await User.findOne(own(req, { _id: paramId(req) })).select(fields)));
}));

router.patch("/:id", handle(async (req, res) => {
  const data = z.object({
    name: text(120).min(1).optional(),
    phone: text(30).optional(),
    role: z.enum(ROLES).optional(),
  }).strict().parse(req.body);
  res.json(found(await User.findOneAndUpdate(employee(req), data, { new: true, runValidators: true }).select(fields)));
}));

router.patch("/:id/status", handle(async (req, res) => {
  const { active } = z.object({ active: z.boolean() }).parse(req.body);
  const update = active ? { active } : { active, ...closeSessions };
  res.json(found(await User.findOneAndUpdate(employee(req), update, { new: true }).select(fields)));
}));

router.post("/:id/reset-access", handle(async (req, res) => {
  const user = found(await User.findOne(employee(req)));
  if (!user.active) throw httpError(409, "Activez d'abord ce compte");
  await User.updateOne({ _id: user._id }, closeSessions);
  await forgotPassword({ email: user.email });
  res.status(204).end();
}));

router.get("/:id/activity", handle(async (req, res) => {
  const user = found(await User.findOne(own(req, { _id: paramId(req) })));
  res.json(await paginate(ActivityLog, own(req, { actorId: user._id }), req));
}));

export default router;
