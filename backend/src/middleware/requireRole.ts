import type { RequestHandler } from "express";
import type { UserRole } from "../shared/types.js";

export const requireRole = (...roles: UserRole[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.profile) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    if (!roles.includes(req.profile.role)) {
      res.status(403).json({ message: "You do not have access to this resource" });
      return;
    }

    next();
  };
};
