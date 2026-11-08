import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Trash2, Upload } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { BANNER_BUCKET, MAX_BANNERS, fetchBanners, type Banner } from "@/lib/banners";
import { toast } from "@/hooks/use-toast";

const AdminBanners = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [busy, setBusy] = useState(false);

  const load = async () => setBanners(await fetchBanners());
  useEffect(() => {
    load();
  }, []);

  const upload = async (file: File) => {
    if (banners.length >= MAX_BANNERS) return;
    setBusy(true);
    const path = `${crypto.randomUUID()}.${file.name.split(".").pop() || "jpg"}`;
    const { error } = await supabase.storage.from(BANNER_BUCKET).upload(path, file);
    if (!error) {
      const next = (banners[banners.length - 1]?.sort_order ?? 0) + 1;
      const { error: e2 } = await supabase.from("home_banners").insert({ image_path: path, sort_order: next });
      if (e2) toast({ title: "Could not save slide", description: e2.message, variant: "destructive" });
    } else toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    await load();
    setBusy(false);
  };

  const remove = async (b: Banner) => {
    setBusy(true);
    await supabase.from("home_banners").delete().eq("id", b.id);
    await supabase.storage.from(BANNER_BUCKET).remove([b.image_path]);
    await load();
    setBusy(false);
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= banners.length) return;
    setBusy(true);
    const order = [...banners];
    [order[i], order[j]] = [order[j], order[i]];
    await Promise.all(order.map((b, idx) => supabase.from("home_banners").update({ sort_order: idx + 1 }).eq("id", b.id)));
    await load();
    setBusy(false);
  };

  return (
    <AdminLayout title="Home Banner" subtitle={`Up to ${MAX_BANNERS} slides shown at the top of the Home page`}>
      <div className="space-y-4">
        {banners.map((b, i) => (
          <div key={b.id} className="flex items-center gap-4 bg-card border border-border rounded-2xl p-3">
            <span className="font-display font-bold text-muted-foreground w-6 text-center">{i + 1}</span>
            <img src={b.url} alt={`Slide ${i + 1}`} className="h-20 w-36 object-cover rounded-xl" />
            <div className="ml-auto flex gap-2">
              <button disabled={busy || i === 0} onClick={() => move(i, -1)} className="p-2 rounded-xl border border-border disabled:opacity-40" aria-label="Move up"><ArrowUp className="w-4 h-4" /></button>
              <button disabled={busy || i === banners.length - 1} onClick={() => move(i, 1)} className="p-2 rounded-xl border border-border disabled:opacity-40" aria-label="Move down"><ArrowDown className="w-4 h-4" /></button>
              <button disabled={busy} onClick={() => remove(b)} className="p-2 rounded-xl border border-border text-destructive" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
        {banners.length < MAX_BANNERS ? (
          <label className="flex items-center justify-center gap-2 border-2 border-dashed border-border rounded-2xl p-8 cursor-pointer text-sm font-display font-semibold text-primary hover:bg-secondary/30">
            <Upload className="w-4 h-4" />
            {busy ? "Working…" : `Add slide (${banners.length}/${MAX_BANNERS})`}
            <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
          </label>
        ) : (
          <p className="text-sm text-muted-foreground font-body">All {MAX_BANNERS} slides are used. Delete one to add another.</p>
        )}
        <p className="text-xs text-muted-foreground font-body">Tip: wide landscape photos look best. If no slides are added, the default banner is shown.</p>
      </div>
    </AdminLayout>
  );
};

export default AdminBanners;
