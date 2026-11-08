import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Inbox, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";

type Contact = Tables<"contacts">;

const AdminCallbacks = () => {
  const { admin } = useAuth();
  const [rows, setRows] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = async () => {
    const { data, error: fetchError } = await supabase
      .from("contacts")
      .select("*")
      .order("created_at", { ascending: false });
    if (fetchError) setError(fetchError.message);
    else setRows(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleAnswered = async (row: Contact) => {
    setSavingId(row.id);
    const next = !row.is_answered;
    const { error: updateError } = await supabase
      .from("contacts")
      .update({ is_answered: next, status: next ? "responded" : "new" })
      .eq("id", row.id);
    setSavingId(null);

    if (updateError) {
      toast({ title: "Could not update", description: updateError.message, variant: "destructive" });
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, is_answered: next } : r)));
  };

  const saveNotes = async (row: Contact, notes: string) => {
    const { error: updateError } = await supabase
      .from("contacts")
      .update({ internal_notes: notes })
      .eq("id", row.id);
    if (updateError) {
      toast({ title: "Could not save notes", description: updateError.message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-extrabold text-foreground">Callback Requests</h1>
            <p className="text-sm text-muted-foreground font-body mt-1">
              Signed in as {admin?.fullName} ({admin?.role === "product_administrator" ? "Product Administrator" : "Callback Administrator"})
            </p>
          </div>
          {admin?.role === "product_administrator" && (
            <Link
              to="/administrator/products"
              className="px-5 py-2.5 rounded-2xl bg-primary text-primary-foreground text-sm font-display font-semibold btn-mechanical"
            >
              Manage Products
            </Link>
          )}
        </div>

        {loading && (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center py-24 gap-3 text-center">
            <AlertCircle className="w-10 h-10 text-destructive" />
            <p className="font-body text-muted-foreground">We couldn't load the callback requests.</p>
          </div>
        )}

        {!loading && !error && rows.length === 0 && (
          <div className="flex flex-col items-center py-24 gap-3 text-center">
            <Inbox className="w-10 h-10 text-muted-foreground/60" />
            <p className="font-body text-muted-foreground">No callback requests yet.</p>
          </div>
        )}

        {!loading && !error && rows.length > 0 && (
          <div className="mt-8 overflow-x-auto rounded-3xl border border-border bg-card shadow-card">
            <table className="w-full min-w-[960px] text-sm font-body">
              <thead className="bg-muted/60 text-left">
                <tr className="text-[11px] uppercase tracking-wider font-display font-bold text-muted-foreground">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Place</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Notes</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-border align-top">
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{new Date(row.created_at).toLocaleString()}</td>
                    <td className="px-4 py-3 font-display font-semibold text-foreground">{row.name}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.phone_number ?? "—"}</td>
                    <td className="px-4 py-3">{row.email ?? "—"}</td>
                    <td className="px-4 py-3">{row.location ?? "—"}</td>
                    <td className="px-4 py-3 text-primary font-display font-semibold">{row.inquiry_type}</td>
                    <td className="px-4 py-3 max-w-[16rem] whitespace-pre-line">{row.message}</td>
                    <td className="px-4 py-3">
                      <textarea
                        defaultValue={row.internal_notes ?? ""}
                        onBlur={(e) => saveNotes(row, e.target.value)}
                        placeholder="Notes"
                        rows={2}
                        className="w-40 px-2 py-1.5 rounded-xl border border-input bg-background text-xs outline-none focus:ring-2 focus:ring-ring resize-none"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-display font-bold uppercase whitespace-nowrap ${row.is_answered ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"}`}>
                        {row.is_answered ? "Responded" : "Not responded"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => toggleAnswered(row)}
                        disabled={savingId === row.id}
                        className="px-3 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-display font-semibold whitespace-nowrap btn-mechanical disabled:opacity-60"
                      >
                        {savingId === row.id ? "Saving…" : row.is_answered ? "Mark not responded" : "Mark responded"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCallbacks;
