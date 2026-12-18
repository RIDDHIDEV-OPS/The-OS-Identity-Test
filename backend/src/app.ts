import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { supabaseAdmin } from "./config/supabase.js";
import { getOIDCDiscovery } from "./services/oidc.service.js";
import {
  AppSessionReportError,
  recordAppSessionEvent,
  type AppSessionEvent,
  type AppSessionEventType,
} from "./services/appSessionStatus.service.js";

const app = express();

if (process.env.VERCEL) {
  app.set("trust proxy", 1);
}

const vercelFallbackOrigins = [
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "",
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
].filter(Boolean);

const allowedOrigins = (
  process.env.FRONTEND_ORIGINS ??
  [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:7001",
    "http://127.0.0.1:7001",
    ...vercelFallbackOrigins,
  ].join(",")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const accountLookupLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});
const sessionReportLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
});
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const sessionEventTypes = new Set<AppSessionEventType>([
  "session.started",
  "session.heartbeat",
  "session.activity",
  "session.ended",
]);

function getErrorSummary(error: unknown): Record<string, string> {
  if (error instanceof Error) {
    return { message: error.message };
  }

  if (typeof error !== "object" || error === null) {
    return {
      message:
        typeof error === "string" ? error : "Unknown error",
    };
  }

  const details = error as Record<string, unknown>;
  const summary: Record<string, string> = {};

  for (const field of ["code", "message", "details", "hint"]) {
    const value = details[field];

    if (typeof value === "string" && value.length > 0) {
      summary[field] = value;
    }
  }

  return Object.keys(summary).length > 0
    ? summary
    : { message: "Unknown error object" };
}

// Security headers
app.use(helmet());

app.use(
  cors({
    origin: allowedOrigins,
  })
);

// Parse JSON requests
app.use(express.json({ limit: "100kb" }));

// Basic service endpoint
app.get("/", (_req, res) => {
  res.json({
    service: "The OS - Cross-Subdomain SSO",
    version: "1.0.0",
    status: "running",
  });
});

// Health check endpoint
app.get("/health", (_req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

app.post(
  "/auth/account-exists",
  accountLookupLimiter,
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const body = req.body as { email?: unknown } | undefined;
    const email =
      typeof body?.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (
      email.length > 320 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      res.status(400).json({
        error: "Enter a valid email address.",
      });
      return;
    }

    if (!supabaseAdmin) {
      res.status(503).json({
        error: "Account lookup is not configured.",
      });
      return;
    }

    try {
      const { data, error } = await supabaseAdmin.rpc(
        "identity_account_exists",
        { p_email: email }
      );

      if (error || typeof data !== "boolean") {
        throw error ?? new Error("Invalid account lookup response.");
      }

      res.json({ exists: data });
    } catch (error) {
      console.error(
        "Identity account lookup failed:",
        getErrorSummary(error)
      );
      res.status(503).json({
        error: "Account lookup is temporarily unavailable.",
      });
    }
  }
);

app.get("/auth/connected-apps", async (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  const authorizationHeader = req.get("authorization");
  const bearerMatch =
    authorizationHeader?.match(/^Bearer\s+(.+)$/i);
  const accessToken = bearerMatch?.[1]?.trim();

  if (!accessToken) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  if (!supabaseAdmin) {
    res.status(503).json({
      error: "Connected apps are not configured.",
    });
    return;
  }

  try {
    const { data: userData, error: userError } =
      await supabaseAdmin.auth.getUser(accessToken);

    if (userError || !userData.user) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }

    const { data, error } = await supabaseAdmin.rpc(
      "identity_list_oauth_app_history_with_sessions",
      { p_user_id: userData.user.id }
    );

    if (error || !Array.isArray(data)) {
      throw error ?? new Error("Invalid connected apps response.");
    }

    res.json({ apps: data });
  } catch (error) {
    console.error(
      "Connected OAuth apps lookup failed:",
      getErrorSummary(error)
    );
    res.status(503).json({
      error: "Unable to load connected apps right now.",
    });
  }
});

app.post(
  "/v1/apps/:clientId/session-events",
  sessionReportLimiter,
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");

    const clientId =
      typeof req.params.clientId === "string"
        ? req.params.clientId
        : "";
    if (!uuidPattern.test(clientId)) {
      res.status(404).json({ error: "App integration not found." });
      return;
    }

    const authorizationHeader = req.get("authorization");
    const bearerMatch =
      authorizationHeader?.match(/^Bearer\s+(.+)$/i);
    const accessToken = bearerMatch?.[1]?.trim();

    if (!accessToken) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }

    const body = req.body as
      | Record<string, unknown>
      | undefined;
    const eventType = body?.event;
    const sessionRef = body?.session_ref;
    const activityAt = body?.activity_at;
    const allowedFields = new Set([
      "event",
      "session_ref",
      "activity_at",
    ]);
    const hasUnknownFields =
      body &&
      Object.keys(body).some((field) => !allowedFields.has(field));

    if (
      !body ||
      typeof body !== "object" ||
      hasUnknownFields ||
      typeof eventType !== "string" ||
      !sessionEventTypes.has(eventType as AppSessionEventType) ||
      typeof sessionRef !== "string" ||
      !uuidPattern.test(sessionRef)
    ) {
      res.status(400).json({ error: "Invalid session event." });
      return;
    }

    let event: AppSessionEvent = {
      event: eventType as AppSessionEventType,
      session_ref: sessionRef,
    };

    if (event.event === "session.activity") {
      if (typeof activityAt !== "string") {
        res.status(400).json({ error: "Invalid activity timestamp." });
        return;
      }

      const parsedActivityAt = Date.parse(activityAt);
      const now = Date.now();
      if (
        !Number.isFinite(parsedActivityAt) ||
        parsedActivityAt < now - 5 * 60 * 1000 ||
        parsedActivityAt > now + 60 * 1000
      ) {
        res.status(400).json({ error: "Invalid activity timestamp." });
        return;
      }

      event = {
        ...event,
        activity_at: new Date(parsedActivityAt).toISOString(),
      };
    } else if (activityAt !== undefined) {
      res.status(400).json({ error: "Invalid session event." });
      return;
    }

    try {
      await recordAppSessionEvent(clientId, accessToken, event);
      res.status(202).json({ accepted: true });
    } catch (error) {
      if (error instanceof AppSessionReportError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }

      console.error(
        "App session report failed:",
        getErrorSummary(error)
      );
      res.status(503).json({
        error: "Unable to record app session status.",
      });
    }
  }
);

// OIDC connectivity diagnostic
app.get("/health/oidc", async (_req, res) => {
  try {
    const discovery = await getOIDCDiscovery();

    res.json({
      status: "healthy",
      provider: "Supabase Auth",
      protocol: "OpenID Connect",
      issuer: discovery.issuer,
      checks: {
        discovery: true,
        issuer: true,
        authorizationCode: true,
        pkceS256: true,
        es256Supported: true,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error(
      "OIDC discovery check failed:",
      error instanceof Error ? error.message : "Unknown error"
    );

    res.status(503).json({
      status: "unhealthy",
      message: "Identity Provider connectivity check failed",
    });
  }
});

export default app;
export { app };
