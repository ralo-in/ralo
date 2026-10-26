import { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2, UserPlus } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { functionErrorMessage } from "@/lib/functionError";

interface TeamRow {
  id: string;
  user_id: string;
  user_code: string | null;
  full_name: string;
  email: string;
  role: string;
  status: string;
  last_login: string | null;
  created_at: string;
}

const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[\s\S]{8,}$/;
const CODE_RE = /^(ADM|STF)\d{3}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emptyForm = {
  userCode: "",
  fullName: "",
  email: "",
  password: "",
  role: "product_admin",
  status: "active",
};

const roleLabel = (role: string) => (role === "product_admin" ? "Admin" : "Staff");

const AdminTeam = () => {
  const { admin } = useAuth();
  const [rows, setRows] = useState<TeamRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState<TeamRow | null>(null);
  const [editForm, setEditForm] = useState({ fullName: "", role: "product_admin", status: "active", password: "" });

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("admins")
      .select("id, user_id, user_code, full_name, email, role, status, last_login, created_at")
      .order("created_at", { ascending: true });
    if (err) setError("Could not load the team list.");
    else {
      setError(null);
      setRows((data ?? []) as TeamRow[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const call = async (payload: Record<string, unknown>) => {
    let { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionData.session && (sessionData.session.expires_at ?? 0) <= Math.floor(Date.now() / 1000) + 60) {
      const refreshed = await supabase.auth.refreshSession();
      sessionData = refreshed.data;
      sessionError = refreshed.error;
    }
    if (sessionError || !sessionData.session) {
      throw new Error("Your sign-in has expired. Please sign in again, then save your changes.");
    }
    const { data, error: fnErr } = await supabase.functions.invoke("admin-users", {
      body: payload,
      headers: { Authorization: `Bearer ${sessionData.session.access_token}` },
    });
    if (fnErr) throw new Error(await functionErrorMessage(fnErr, data));
    const responseError = (data as { error?: string } | null)?.error;
    if (responseError) throw new Error(responseError);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!CODE_RE.test(form.userCode.trim())) {
      toast({ title: "Check the User ID", description: "Use the format ADM003 or STF004.", variant: "destructive" });
      return;
    }
    if (!form.fullName.trim()) {
      toast({ title: "Full name is required", variant: "destructive" });
      return;
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      toast({ title: "Enter a valid email address", variant: "destructive" });
      return;
    }
    if (!PASSWORD_RE.test(form.password)) {
      toast({
        title: "Password too weak",
        description: "Use 8+ characters with upper, lower, a number and a special character.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      await call({
        action: "create",
        userCode: form.userCode.trim().toUpperCase(),
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        status: form.status,
      });
      toast({ title: "Team member created", description: `${form.fullName} can now sign in.` });
      setForm(emptyForm);
      load();
    } catch (err) {
      toast({ title: "Could not create", description: (err as Error).message, variant: "destructive" });
    }
    setSubmitting(false);
  };

  const startEdit = (row: TeamRow) => {
    setEditing(row);
    setEditForm({ fullName: row.full_name, role: row.role, status: row.status, password: "" });
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editForm.password && !PASSWORD_RE.test(editForm.password)) {
      toast({ title: "Password too weak", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      await call({
        action: "update",
        id: editing.id,
        fullName: editForm.fullName.trim(),
        role: editForm.role,
        status: editForm.status,
        password: editForm.password || undefined,
      });
      toast({ title: "Changes saved" });
      setEditing(null);
      load();
    } catch (err) {
      toast({ title: "Could not save", description: (err as Error).message, variant: "destructive" });
    }
    setSubmitting(false);
  };

  const handleDelete = async (row: TeamRow) => {
    if (!window.confirm(`Are you sure you want to delete ${row.full_name} (${row.user_code ?? row.email})? This cannot be undone.`)) return;
    try {
      await call({ action: "delete", id: row.id });
      toast({ title: "Team member removed" });
      load();
    } catch (err) {
      toast({ title: "Could not delete", description: (err as Error).message, variant: "destructive" });
    }
  };

  const exportCsv = () => {
    const header = ["User ID", "Name", "Email", "Role", "Status", "Last login"];
    const body = rows.map((r) => [
      r.user_code ?? "",
      r.full_name,
      r.email,
      roleLabel(r.role),
      r.status,
      r.last_login ? new Date(r.last_login).toLocaleString() : "",
    ]);
    const csv = [header, ...body].map((line) => line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "ralo-admin-staff.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputClass =
    "w-full px-4 py-3 rounded-2xl border border-input bg-background text-foreground font-body text-sm focus:ring-2 focus:ring-ring outline-none";

  return (
    <AdminLayout title="Admin & Staff Team" subtitle="Create and manage the people who can access this portal">
      {/* Create */}
      <section className="bg-card rounded-3xl border border-border p-6 shadow-card">
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-display font-bold text-foreground">Create new Admin or Staff</h2>
        </div>
        <p className="text-sm font-body text-muted-foreground bg-secondary/40 rounded-2xl px-4 py-3 mt-4">
          Admins can create Admin and Staff accounts with their own User ID and starting password. Sign-in credentials
          are held by the secure accounts system — passwords are never stored or shown anywhere in this portal.
        </p>

        <form onSubmit={handleCreate} className="grid md:grid-cols-2 gap-4 mt-5">
          <div>
            <label className="block text-sm font-display font-semibold mb-1.5">User ID</label>
            <input
              className={inputClass}
              placeholder="e.g., ADM003 or STF004"
              value={form.userCode}
              onChange={(e) => setForm({ ...form, userCode: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-display font-semibold mb-1.5">Full name</label>
            <input
              className={inputClass}
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-display font-semibold mb-1.5">Email address</label>
            <input
              type="email"
              className={inputClass}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-display font-semibold mb-1.5">Starting password</label>
            <input
              type="password"
              className={inputClass}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-display font-semibold mb-1.5">Role</label>
            <select className={inputClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="product_admin">Admin — products and callbacks</option>
              <option value="callback_admin">Staff — callbacks only</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-display font-semibold mb-1.5">Status</label>
            <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="md:col-span-2 rounded-2xl border border-border bg-muted/50 px-4 py-3">
            <p className="text-sm font-display font-semibold text-foreground">Password must have</p>
            <ul className="text-sm font-body text-muted-foreground mt-1 grid sm:grid-cols-2 gap-x-6 list-disc pl-5">
              <li>Minimum 8 characters</li>
              <li>At least one uppercase letter</li>
              <li>At least one lowercase letter</li>
              <li>At least one number</li>
              <li>At least one special character (!@#$%^&amp;*)</li>
            </ul>
          </div>

          <div className="md:col-span-2 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-accent text-accent-foreground font-display font-bold btn-mechanical disabled:opacity-60"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Create user
            </button>
            <button
              type="button"
              onClick={() => setForm(emptyForm)}
              className="px-5 py-3 rounded-2xl border border-border font-display font-semibold text-foreground hover:bg-muted"
            >
              Clear form
            </button>
          </div>
        </form>
      </section>

      {/* Table */}
      <section className="bg-card rounded-3xl border border-border p-6 shadow-card mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-display font-bold text-foreground">Team members</h2>
          <button
            onClick={exportCsv}
            className="px-4 py-2.5 rounded-2xl bg-primary text-primary-foreground text-sm font-display font-semibold btn-mechanical"
          >
            Export CSV
          </button>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : error ? (
          <p className="text-sm font-body text-destructive mt-4">{error}</p>
        ) : rows.length === 0 ? (
          <p className="text-sm font-body text-muted-foreground mt-4">No team members yet.</p>
        ) : (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm font-body min-w-[820px]">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th className="py-3 pr-4 font-display">User ID</th>
                  <th className="py-3 pr-4 font-display">Name</th>
                  <th className="py-3 pr-4 font-display">Email</th>
                  <th className="py-3 pr-4 font-display">Password</th>
                  <th className="py-3 pr-4 font-display">Role</th>
                  <th className="py-3 pr-4 font-display">Status</th>
                  <th className="py-3 pr-4 font-display">Last login</th>
                  <th className="py-3 font-display">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-border/60">
                    <td className="py-3 pr-4 font-mono text-xs">{row.user_code ?? "—"}</td>
                    <td className="py-3 pr-4 text-foreground">{row.full_name}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{row.email}</td>
                    <td className="py-3 pr-4">
                      <span className="font-mono text-xs bg-muted rounded-lg px-2 py-1 text-muted-foreground">
                        ••••••••
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-display font-semibold ${
                          row.role === "product_admin"
                            ? "bg-primary/10 text-primary"
                            : "bg-secondary text-secondary-foreground"
                        }`}
                      >
                        {roleLabel(row.role)}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-display font-semibold ${
                          row.status === "active" ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
                        }`}
                      >
                        {row.status === "active" ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {row.last_login ? new Date(row.last_login).toLocaleString() : "—"}
                    </td>
                    <td className="py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(row)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/10 text-primary text-xs font-display font-semibold"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(row)}
                          disabled={row.user_id === admin?.userId}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-destructive/10 text-destructive text-xs font-display font-semibold disabled:opacity-40"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <form
            onSubmit={saveEdit}
            onClick={(e) => e.stopPropagation()}
            className="bg-card rounded-3xl border border-border p-6 w-full max-w-md space-y-4"
          >
            <h3 className="text-lg font-display font-bold text-foreground">Edit {editing.user_code ?? editing.full_name}</h3>
            <div>
              <label className="block text-sm font-display font-semibold mb-1.5">Full name</label>
              <input className={inputClass} value={editForm.fullName} onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-display font-semibold mb-1.5">Role</label>
              <select className={inputClass} value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}>
                <option value="product_admin">Admin</option>
                <option value="callback_admin">Staff</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-display font-semibold mb-1.5">Status</label>
              <select className={inputClass} value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-display font-semibold mb-1.5">New password (optional)</label>
              <input type="password" className={inputClass} value={editForm.password} onChange={(e) => setEditForm({ ...editForm, password: e.target.value })} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={submitting} className="px-5 py-3 rounded-2xl bg-primary text-primary-foreground font-display font-bold btn-mechanical disabled:opacity-60">
                Save changes
              </button>
              <button type="button" onClick={() => setEditing(null)} className="px-5 py-3 rounded-2xl border border-border font-display font-semibold">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminTeam;
