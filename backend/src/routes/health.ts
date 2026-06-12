import { Router } from "express";

const healthRoutes = Router();

healthRoutes.get("/", (_req, res) => {
  res.json({
    ok: true,
    service: "postpidia-backend",
    timestamp: new Date().toISOString(),
  });
});

export default healthRoutes;
