import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[\s\S]{8,}$/;
const CODE_RE = /^(ADM|STF)\d{3}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const caller = createClient(SUPABASE_URL, ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await caller.auth.getUser();
    if (!userData?.user) return json({ error: "Not signed in." }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data: callerRow } = await admin
      .from("admins")
      .select("role")
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (callerRow?.role !== "product_admin") {
      return json({ error: "Only an Admin can manage team members." }, 403);
    }

    const body = await req.json();
    const action = body.action as string;

    if (action === "create") {
      const { userCode, fullName, email, password, role, status } = body;
      if (!CODE_RE.test(userCode ?? "")) return json({ error: "User ID must look like ADM001 or STF004." }, 400);
      if (!fullName?.trim()) return json({ error: "Full name is required." }, 400);
      if (!EMAIL_RE.test(email ?? "")) return json({ error: "Enter a valid email address." }, 400);
      if (!PASSWORD_RE.test(password ?? "")) return json({ error: "Password does not meet the requirements." }, 400);
      if (!["product_admin", "callback_admin"].includes(role)) return json({ error: "Invalid role." }, 400);

      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });
      if (createErr || !created.user) return json({ error: createErr?.message ?? "Could not create the account." }, 400);

      const { error: rowErr } = await admin.from("admins").insert({
        user_id: created.user.id,
        email,
        full_name: fullName,
        role,
        user_code: userCode,
        status: status === "inactive" ? "inactive" : "active",
      });
      if (rowErr) {
        await admin.auth.admin.deleteUser(created.user.id);
        return json({ error: rowErr.message }, 400);
      }
      return json({ ok: true });
    }

    if (action === "update") {
      const { id, fullName, role, status, password } = body;
      if (!id) return json({ error: "Missing team member." }, 400);
      const { data: row } = await admin.from("admins").select("user_id").eq("id", id).maybeSingle();
      if (!row) return json({ error: "Team member not found." }, 404);

      if (password) {
        if (!PASSWORD_RE.test(password)) return json({ error: "Password does not meet the requirements." }, 400);
        const { error } = await admin.auth.admin.updateUserById(row.user_id, { password });
        if (error) return json({ error: error.message }, 400);
      }

      const patch: Record<string, unknown> = {};
      if (fullName) patch.full_name = fullName;
      if (role) patch.role = role;
      if (status) patch.status = status;
      if (Object.keys(patch).length) {
        const { error } = await admin.from("admins").update(patch).eq("id", id);
        if (error) return json({ error: error.message }, 400);
      }
      return json({ ok: true });
    }

    if (action === "delete") {
      const { id } = body;
      const { data: row } = await admin.from("admins").select("user_id").eq("id", id).maybeSingle();
      if (!row) return json({ error: "Team member not found." }, 404);
      if (row.user_id === userData.user.id) return json({ error: "You cannot delete your own account." }, 400);
      await admin.from("admins").delete().eq("id", id);
      await admin.auth.admin.deleteUser(row.user_id);
      return json({ ok: true });
    }

    return json({ error: "Unknown action." }, 400);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Unexpected error." }, 500);
  }
});
