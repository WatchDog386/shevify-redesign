import type { RequestHandler } from "express";
import { hasActiveSubscriptionAccess } from "../shared/types.js";

/**
 * Blocks the request when the authenticated user is a client whose
 * subscription is not currently active. Editors and reviewers are
 * system owners and always pass through.
 *
 * This is mounted AFTER `authenticate` so `req.profile` is populated.
 */
export const requireActiveSubscription: RequestHandler = (req, res, next) => {
  if (!req.profile) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  if (!hasActiveSubscriptionAccess(req.profile)) {
    res.status(403).json({
      message: "An active subscription is required to access this resource. Please complete your subscription checkout.",
      code: "subscription_required",
    });
    return;
  }

  next();
};
