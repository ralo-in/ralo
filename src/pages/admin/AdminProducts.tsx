import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ImageOff, Loader2, Package, Plus, Trash2, Upload, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { clearProductImageCache, PRODUCT_BUCKET, toSpecList, useProductImage } from "@/lib/productImages";
import { toast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";

type Product = Tables<"products">;

const Thumb = ({ path, onRemove }: { path: string; onRemove?: () => void }) => {
  const [imageRetry, setImageRetry] = useState(0);
  const url = useProductImage(path, imageRetry);
  return (
    <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-muted flex items-center justify-center">
      {url ? (
        <img
          src={url}
          alt=""
          className="w-full h-full object-cover"
          onError={() => {
            if (!path || imageRetry >= 1) return;
            clearProductImageCache(path);
            setImageRetry((attempt) => attempt + 1);
          }}
        />
      ) : (
        <ImageOff className="w-5 h-5 text-muted-foreground/60" />
      )}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};

const emptyForm = {
  id: null as string | null,
  product_name: "",
  product_disc: "",
  category: "",
  subsidy_eligible: false,
  is_active: true,
  product_images: [] as string[],
  specifications: [""] as string[],
};

const AdminProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    const { data, error: fetchError } = await supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (fetchError) setError(fetchError.message);
    else setProducts(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const startNew = () => {
    setForm(emptyForm);
    setShowForm(true);
  };

  const startEdit = (p: Product) => {
    setForm({
      id: p.id,
      product_name: p.product_name,
      product_disc: p.product_disc,
      category: p.category ?? "",
      subsidy_eligible: p.subsidy_eligible,
      is_active: p.is_active,
      product_images: p.product_images ?? [],
      specifications: toSpecList(p.specifications).length ? toSpecList(p.specifications) : [""],
    });
    setShowForm(true);
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const paths: string[] = [];

    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `products/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from(PRODUCT_BUCKET).upload(path, file);
      if (uploadError) {
        toast({ title: "Image upload failed", description: uploadError.message, variant: "destructive" });
        continue;
      }
      paths.push(path);
    }

    setForm((f) => ({ ...f, product_images: [...f.product_images, ...paths] }));
    setUploading(false);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      product_name: form.product_name.trim(),
      product_disc: form.product_disc.trim(),
      category: form.category.trim() || null,
      subsidy_eligible: form.subsidy_eligible,
      is_active: form.is_active,
      product_images: form.product_images,
      specifications: form.specifications.map((s) => s.trim()).filter(Boolean),
    };

    const { error: saveError } = form.id
      ? await supabase.from("products").update(payload).eq("id", form.id)
      : await supabase.from("products").insert(payload);

    setSaving(false);
    if (saveError) {
      toast({ title: "Could not save product", description: saveError.message, variant: "destructive" });
      return;
    }
    toast({ title: form.id ? "Product updated" : "Product added" });
    setShowForm(false);
    setForm(emptyForm);
    load();
  };

  const remove = async (p: Product) => {
    if (!confirm(`Delete "${p.product_name}"?`)) return;
    const { error: delError } = await supabase.from("products").delete().eq("id", p.id);
    if (delError) {
      toast({ title: "Could not delete", description: delError.message, variant: "destructive" });
      return;
    }
    setProducts((prev) => prev.filter((x) => x.id !== p.id));
  };

  const toggleActive = async (p: Product) => {
    const { error: updError } = await supabase
      .from("products")
      .update({ is_active: !p.is_active })
      .eq("id", p.id);
    if (updError) {
      toast({ title: "Could not update", description: updError.message, variant: "destructive" });
      return;
    }
    setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, is_active: !x.is_active } : x)));
  };

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-extrabold text-foreground">Product Management</h1>
            <p className="text-sm text-muted-foreground font-body mt-1">Add, edit, hide or remove catalogue items.</p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/administrator/callbacks"
              className="px-5 py-2.5 rounded-2xl bg-muted text-foreground text-sm font-display font-semibold"
            >
              Callback Requests
            </Link>
            <button
              onClick={startNew}
              className="px-5 py-2.5 rounded-2xl bg-primary text-primary-foreground text-sm font-display font-semibold btn-mechanical flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>
        </div>

        {showForm && (
          <form onSubmit={save} className="mt-8 bg-card rounded-3xl border border-border p-6 shadow-card space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-foreground">{form.id ? "Edit product" : "New product"}</h2>
              <button type="button" onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-display font-semibold mb-1.5">Product name</label>
                <input
                  required
                  value={form.product_name}
                  onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-input bg-background text-sm font-body outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-display font-semibold mb-1.5">Category</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Transplanter, Pump, Drone…"
                  className="w-full px-4 py-3 rounded-2xl border border-input bg-background text-sm font-body outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-display font-semibold mb-1.5">Description</label>
              <textarea
                required
                rows={3}
                value={form.product_disc}
                onChange={(e) => setForm({ ...form, product_disc: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-input bg-background text-sm font-body outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-display font-semibold mb-1">Images</label>
              <p className="text-xs text-muted-foreground mb-2">Drag photos to change their order. The first photo is the cover.</p>
              <div className="flex flex-wrap gap-3 items-center">
                {form.product_images.map((path, idx) => {
                  const move = (to: number) =>
                    setForm((f) => {
                      if (to < 0 || to >= f.product_images.length) return f;
                      const arr = [...f.product_images];
                      const [it] = arr.splice(idx, 1);
                      arr.splice(to, 0, it);
                      return { ...f, product_images: arr };
                    });
                  return (
                    <div
                      key={path}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", String(idx));
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const from = Number(e.dataTransfer.getData("text/plain"));
                        if (Number.isNaN(from) || from === idx) return;
                        setForm((f) => {
                          const arr = [...f.product_images];
                          const [it] = arr.splice(from, 1);
                          arr.splice(idx, 0, it);
                          return { ...f, product_images: arr };
                        });
                      }}
                      className="relative cursor-grab active:cursor-grabbing rounded-2xl ring-primary/0 hover:ring-2 hover:ring-primary/40"
                    >
                      <Thumb
                        path={path}
                        onRemove={() =>
                          setForm((f) => ({ ...f, product_images: f.product_images.filter((p) => p !== path) }))
                        }
                      />
                      {idx === 0 && (
                        <span className="absolute bottom-1 left-1 text-[10px] font-semibold px-1.5 rounded bg-primary text-primary-foreground">Cover</span>
                      )}
                      <div className="flex justify-between mt-1">
                        <button type="button" aria-label="Move left" disabled={idx === 0} onClick={() => move(idx - 1)} className="text-xs px-1.5 rounded bg-muted disabled:opacity-30">‹</button>
                        <span className="text-[10px] text-muted-foreground">{idx + 1}</span>
                        <button type="button" aria-label="Move right" disabled={idx === form.product_images.length - 1} onClick={() => move(idx + 1)} className="text-xs px-1.5 rounded bg-muted disabled:opacity-30">›</button>
                      </div>
                    </div>
                  );
                })}
                <label className="w-20 h-20 rounded-2xl border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary">
                  {uploading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  ) : (
                    <Upload className="w-5 h-5 text-muted-foreground" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleUpload(e.target.files)}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-display font-semibold mb-2">Specifications</label>
              <div className="space-y-2">
                {form.specifications.map((spec, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={spec}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          specifications: f.specifications.map((s, idx) => (idx === i ? e.target.value : s)),
                        }))
                      }
                      placeholder="e.g. 7.5HP, Copper Winding, ISI Marked"
                      className="flex-1 px-4 py-2.5 rounded-2xl border border-input bg-background text-sm font-body outline-none focus:ring-2 focus:ring-ring"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          specifications: f.specifications.filter((_, idx) => idx !== i),
                        }))
                      }
                      className="px-3 rounded-2xl bg-muted text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, specifications: [...f.specifications, ""] }))}
                className="mt-3 px-4 py-2 rounded-2xl bg-muted text-sm font-display font-semibold flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add specification
              </button>
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm font-body">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                Visible on website
              </label>
              <label className="flex items-center gap-2 text-sm font-body">
                <input
                  type="checkbox"
                  checked={form.subsidy_eligible}
                  onChange={(e) => setForm({ ...form, subsidy_eligible: e.target.checked })}
                />
                Subsidy eligible
              </label>
            </div>

            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-display font-bold btn-mechanical disabled:opacity-60"
            >
              {saving ? "Saving…" : form.id ? "Update product" : "Create product"}
            </button>
          </form>
        )}

        {loading && (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center py-24 gap-3 text-center">
            <AlertCircle className="w-10 h-10 text-destructive" />
            <p className="font-body text-muted-foreground">We couldn't load the products.</p>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="flex flex-col items-center py-24 gap-3 text-center">
            <Package className="w-10 h-10 text-muted-foreground/60" />
            <p className="font-body text-muted-foreground">No products yet. Add your first one.</p>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="mt-8 space-y-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-card rounded-3xl border border-border p-5 shadow-card flex flex-wrap items-center gap-4"
              >
                <Thumb path={p.product_images?.[0] ?? ""} />
                <div className="flex-1 min-w-[200px]">
                  <h3 className="font-display font-bold text-foreground">{p.product_name}</h3>
                  <p className="text-sm text-muted-foreground font-body line-clamp-2">{p.product_disc}</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">
                    {toSpecList(p.specifications).length} specifications · {p.category ?? "Uncategorised"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => toggleActive(p)}
                    className={`px-4 py-2 rounded-2xl text-sm font-display font-semibold ${
                      p.is_active ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {p.is_active ? "Active" : "Hidden"}
                  </button>
                  <button
                    onClick={() => startEdit(p)}
                    className="px-4 py-2 rounded-2xl bg-primary text-primary-foreground text-sm font-display font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => remove(p)}
                    className="px-4 py-2 rounded-2xl bg-destructive/10 text-destructive text-sm font-display font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProducts;
