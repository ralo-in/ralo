import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Inbox, Loader2, Mail, MapPin, Phone } from "lucide-react";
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
          <div className="mt-8 space-y-4">
            {rows.map((row) => (
              <div key={row.id} className="bg-card rounded-3xl border border-border p-6 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display font-bold text-foreground">{row.name}</h3>
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground font-body">
                      {row.phone_number && (
                        <span className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5" /> {row.phone_number}
                        </span>
                      )}
                      {row.email && (
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5" /> {row.email}
                        </span>
                      )}
                      {row.location && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" /> {row.location}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-display font-bold tracking-widest text-primary">
                      {row.inquiry_type}
                    </span>
                    <p className="text-xs text-muted-foreground font-body mt-1">
                      {new Date(row.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <p className="text-sm font-body text-foreground mt-4 whitespace-pre-line">{row.message}</p>

                <div className="flex flex-wrap items-center gap-3 mt-5">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-display font-bold uppercase ${
                      row.is_answered ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {row.is_answered ? "responded" : "not_responded"}
                  </span>
                  <button
                    onClick={() => toggleAnswered(row)}
                    disabled={savingId === row.id}
                    className="px-4 py-2 rounded-2xl bg-primary text-primary-foreground text-sm font-display font-semibold btn-mechanical disabled:opacity-60"
                  >
                    {savingId === row.id
                      ? "Saving…"
                      : row.is_answered
                        ? "Mark as not responded"
                        : "Mark as responded"}
                  </button>
                </div>

                <textarea
                  defaultValue={row.internal_notes ?? ""}
                  onBlur={(e) => saveNotes(row, e.target.value)}
                  placeholder="Internal notes (saved when you click away)"
                  rows={2}
                  className="w-full mt-4 px-4 py-3 rounded-2xl border border-input bg-background text-sm font-body outline-none focus:ring-2 focus:ring-ring resize-none"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCallbacks;
