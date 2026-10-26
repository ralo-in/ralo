import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const AdminLogin = () => {
  const { signIn, refreshAdmin, admin, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user && admin && admin.status === "active") {
      navigate("/administrator", { replace: true });
    }
  }, [authLoading, user, admin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const identifier = userId.trim();
    let email = identifier;

    // A User ID (ADM001 / STF004) is looked up to its account; an email still works.
    if (!identifier.includes("@")) {
      const { data, error: lookupError } = await supabase.rpc("resolve_administrator_email", {
        p_user_id: identifier,
      });
      if (lookupError || !data) {
        setError("Invalid User ID or password.");
        setSubmitting(false);
        return;
      }
      email = data;
    }

    const { error: signInError } = await signIn(email, password);
    if (signInError) {
      setError(signInError.includes("Invalid") ? "Invalid User ID or password." : signInError);
      setSubmitting(false);
      return;
    }

    const profile = await refreshAdmin();
    if (!profile) {
      await supabase.auth.signOut();
      setError("This account does not have administrator access.");
      setSubmitting(false);
      return;
    }

    if (profile.status !== "active") {
      await supabase.auth.signOut();
      setError("This account has been deactivated. Please contact an administrator.");
      setSubmitting(false);
      return;
    }

    await supabase
      .from("administrators")
      .update({ last_login: new Date().toISOString() })
      .eq("user_id", profile.userId);

    navigate("/administrator", { replace: true });
  };

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="container max-w-md">
        <div className="bg-card rounded-3xl border border-border p-8 shadow-card">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground mt-4">Administrator Sign In</h1>
          <p className="text-sm text-muted-foreground font-body mt-1">
            Sign in to manage products and callback requests.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5 mt-6">
            <div>
              <label className="block text-sm font-display font-semibold text-foreground mb-1.5">User ID</label>
              <input
                type="text"
                required
                autoComplete="username"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-input bg-background text-foreground font-body text-sm focus:ring-2 focus:ring-ring outline-none"
                placeholder="ADM001"
              />
            </div>
            <div>
              <label className="block text-sm font-display font-semibold text-foreground mb-1.5">Password</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-input bg-background text-foreground font-body text-sm focus:ring-2 focus:ring-ring outline-none"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-sm font-body text-destructive bg-destructive/10 rounded-2xl px-4 py-3">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-display font-bold btn-mechanical disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lock className="w-4 h-4" />}
              {submitting ? "Signing in…" : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
