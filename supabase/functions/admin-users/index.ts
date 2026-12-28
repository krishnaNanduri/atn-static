import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.99.0";

const ALLOWED_ORIGINS = new Set([
  "https://ateamnest.com",
  "http://ateamnest.com",
  "https://www.ateamnest.com",
  "https://krishnananduri.github.io",
  "http://localhost:5173",
  "http://localhost:4173",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:4173",
]);

const ALLOWED_REDIRECT_PREFIXES = [
  "https://ateamnest.com/",
  "http://ateamnest.com/",
  "https://www.ateamnest.com/",
  "https://krishnananduri.github.io/atn-static/",
  "http://localhost:5173/",
  "http://localhost:4173/",
  "http://127.0.0.1:5173/",
  "http://127.0.0.1:4173/",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getCorsHeaders(origin: string | null): HeadersInit {
  const allowOrigin = origin && ALLOWED_ORIGINS.has(origin) ? origin : "https://ateamnest.com";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
}

function jsonResponse(body: unknown, status: number, corsHeaders: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function isUserDisabled(user: {
  banned_until?: string | null;
  app_metadata?: Record<string, unknown>;
}): boolean {
  if (user.app_metadata?.disabled === true) return true;
  if (user.banned_until) {
    const bannedTs = Date.parse(user.banned_until);
    if (!Number.isNaN(bannedTs) && bannedTs > Date.now()) return true;
  }
  return false;
}

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req.headers.get("origin"));

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, corsHeaders);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: "Server configuration missing" }, 500, corsHeaders);
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return jsonResponse({ error: "Missing authorization token" }, 401, corsHeaders);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  // Validate caller JWT against Supabase Auth server (live state, not stale claims)
  const { data: callerData, error: callerError } = await adminClient.auth.getUser(token);
  if (callerError || !callerData.user) {
    return jsonResponse({ error: "Invalid or expired session" }, 401, corsHeaders);
  }

  const caller = callerData.user;
  if (isUserDisabled(caller)) {
    return jsonResponse(
      { error: "Your account is disabled. Please contact the admin through email to get re-enabled." },
      403,
      corsHeaders,
    );
  }

  if (caller.app_metadata?.is_admin !== true) {
    return jsonResponse({ error: "Admin access required" }, 403, corsHeaders);
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400, corsHeaders);
  }

  const action = body.action;

  if (action === "list") {
    const { data, error } = await adminClient.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });
    if (error) {
      return jsonResponse({ error: error.message }, 500, corsHeaders);
    }

    const users = data.users.map((u) => ({
      id: u.id,
      email: u.email ?? "",
      display_name:
        typeof u.user_metadata?.display_name === "string"
          ? u.user_metadata.display_name
          : "",
      is_admin: u.app_metadata?.is_admin === true,
      is_disabled: isUserDisabled(u),
      email_confirmed_at: u.email_confirmed_at ?? null,
      invited_at: u.invited_at ?? null,
      last_sign_in_at: u.last_sign_in_at ?? null,
      created_at: u.created_at,
    }));

    return jsonResponse({ users }, 200, corsHeaders);
  }

  if (action === "invite") {
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const displayName =
      typeof body.display_name === "string" ? body.display_name.trim().slice(0, 120) : "";
    const requestedRedirect =
      typeof body.redirect_to === "string" ? body.redirect_to.trim() : "";

    if (!EMAIL_RE.test(email) || email.length > 254) {
      return jsonResponse({ error: "Please enter a valid email address." }, 400, corsHeaders);
    }

    const safeRedirect = ALLOWED_REDIRECT_PREFIXES.some((prefix) =>
      requestedRedirect.startsWith(prefix),
    )
      ? requestedRedirect
      : "https://ateamnest.com/";

    const { data, error } = await adminClient.auth.admin.inviteUserByEmail(email, {
      redirectTo: safeRedirect,
      data: displayName ? { display_name: displayName } : undefined,
    });

    if (error) {
      return jsonResponse({ error: error.message }, 400, corsHeaders);
    }

    return jsonResponse(
      {
        user: {
          id: data.user.id,
          email: data.user.email ?? email,
          display_name: displayName,
          is_admin: data.user.app_metadata?.is_admin === true,
          is_disabled: false,
          email_confirmed_at: data.user.email_confirmed_at ?? null,
          invited_at: data.user.invited_at ?? null,
          last_sign_in_at: data.user.last_sign_in_at ?? null,
          created_at: data.user.created_at,
        },
      },
      200,
      corsHeaders,
    );
  }

  if (action === "set_status") {
    const targetUserId = typeof body.user_id === "string" ? body.user_id.trim() : "";
    const disabled = body.disabled;

    if (!UUID_RE.test(targetUserId) || typeof disabled !== "boolean") {
      return jsonResponse({ error: "Invalid user ID or status flag." }, 400, corsHeaders);
    }

    if (targetUserId === caller.id && disabled) {
      return jsonResponse({ error: "You cannot disable your own admin account." }, 400, corsHeaders);
    }

    const { data: targetData, error: targetError } =
      await adminClient.auth.admin.getUserById(targetUserId);
    if (targetError || !targetData.user) {
      return jsonResponse({ error: "User not found." }, 404, corsHeaders);
    }

    const nextAppMetadata = {
      ...(targetData.user.app_metadata ?? {}),
      disabled,
    };

    const { data: updated, error: updateError } =
      await adminClient.auth.admin.updateUserById(targetUserId, {
        ban_duration: disabled ? "876000h" : "none",
        app_metadata: nextAppMetadata,
      });

    if (updateError) {
      return jsonResponse({ error: updateError.message }, 400, corsHeaders);
    }

    return jsonResponse(
      {
        user: {
          id: updated.user.id,
          email: updated.user.email ?? "",
          display_name:
            typeof updated.user.user_metadata?.display_name === "string"
              ? updated.user.user_metadata.display_name
              : "",
          is_admin: updated.user.app_metadata?.is_admin === true,
          is_disabled: isUserDisabled(updated.user),
          email_confirmed_at: updated.user.email_confirmed_at ?? null,
          invited_at: updated.user.invited_at ?? null,
          last_sign_in_at: updated.user.last_sign_in_at ?? null,
          created_at: updated.user.created_at,
        },
      },
      200,
      corsHeaders,
    );
  }

  return jsonResponse({ error: "Unsupported action" }, 400, corsHeaders);
});
