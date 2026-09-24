import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.js";
import dashboardRoutes from "./routes/dashboard.js";
import healthRoutes from "./routes/health.js";
import paymentRoutes from "./routes/payments.js";
import requestRoutes from "./routes/requests.js";
import subscriptionRoutes from "./routes/subscriptions.js";
import userRoutes from "./routes/users.js";
import webhookRoutes from "./routes/webhook.js";

export const app = express();

const normalizeOrigin = (origin: string): string | null => {
  try {
    return new URL(origin).origin;
  } catch {
    return null;
  }
};

const isConfiguredFrontendOrigin = (origin: string): boolean => {
  if (env.FRONTEND_ORIGINS.includes(origin)) {
    return true;
  }

  return env.FRONTEND_ORIGIN_PATTERNS.some((pattern) => pattern.test(origin));
};

const isAllowedDevNetworkOrigin = (origin: string): boolean => {
  if (env.NODE_ENV === "production") {
    return false;
  }

  return /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?$/i.test(origin);
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      const normalizedOrigin = normalizeOrigin(origin);

      if (!normalizedOrigin) {
        callback(new Error(`CORS blocked for invalid origin: ${origin}`));
        return;
      }

      if (isConfiguredFrontendOrigin(normalizedOrigin) || isAllowedDevNetworkOrigin(normalizedOrigin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked for origin: ${normalizedOrigin}`));
    },
    credentials: true,
  }),
);
app.use(helmet());
app.use(morgan("dev"));

// Keep a copy of the raw body for Paystack webhook signature checks. This must
// happen inside the JSON parser: draining the request stream in a separate
// middleware leaves nothing for express.json() to read, and every JSON POST
// then fails with "stream is not readable".
app.use(
  express.json({
    limit: "8mb",
    verify: (req, _res, buf) => {
      (req as express.Request).rawBody = Buffer.from(buf);
    },
  }),
);

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/users", userRoutes);
app.use("/api/webhook", webhookRoutes);

app.use("/api", (_req, res) => {
  res.status(404).json({ message: "API route not found" });
});
