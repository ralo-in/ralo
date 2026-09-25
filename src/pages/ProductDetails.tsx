import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Info, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toSpecList } from "@/lib/productImages";
import EnquiryDialog, { ImageGallery } from "@/components/EnquiryDialog";
import type { Tables } from "@/integrations/supabase/types";

type Product = Tables<"products">;

const ProductDetails = () => {
  const { id } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [enquiry, setEnquiry] = useState<string | null>(null);
  const scrolled = useRef(false);

  useEffect(() => {
    let active = true;
    supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (!active) return;
        const list = data ?? [];
        // Start with the selected product, then continue through the rest of the catalogue.
        const idx = list.findIndex((p) => p.id === id);
        setProducts(idx > 0 ? [...list.slice(idx), ...list.slice(0, idx)] : list);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!loading && !scrolled.current) {
      scrolled.current = true;
      window.scrollTo({ top: 0 });
    }
  }, [loading]);

  const found = products.some((p) => p.id === id);

  return (
    <div className="min-h-screen pt-24 pb-24 md:pb-16">
      <div className="container">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-display font-semibold text-muted-foreground hover:text-foreground mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> All Products
        </Link>

        {loading && <p className="text-center text-sm text-muted-foreground font-body py-24">Loading product…</p>}

        {!loading && !found && (
          <p className="text-center text-sm text-muted-foreground font-body py-24">This product could not be found.</p>
        )}

        {!loading && found && (
          <div className="space-y-16 md:space-y-24">
            {products.map((p, i) => {
              const specs = toSpecList(p.specifications);
              return (
                <section
                  key={p.id}
                  id={`product-${p.id}`}
                  className={`grid md:grid-cols-2 gap-6 md:gap-12 items-start min-w-0 ${i > 0 ? "pt-16 md:pt-24 border-t border-border" : ""}`}
                >
                  <div className="min-w-0">
                    <ImageGallery paths={p.product_images ?? []} name={p.product_name} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      {p.category && (
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary font-display">{p.category}</span>
                      )}
                      {p.subsidy_eligible && (
                        <span className="bg-accent text-accent-foreground px-3 py-0.5 rounded-full text-[10px] font-black uppercase">
                          Subsidy Eligible
                        </span>
                      )}
                    </div>
                    {i === 0 ? (
                      <h1 className="text-3xl md:text-4xl font-display font-extrabold text-foreground break-words">{p.product_name}</h1>
                    ) : (
                      <h2 className="text-3xl md:text-4xl font-display font-extrabold text-foreground break-words">{p.product_name}</h2>
                    )}
                    <p className="mt-4 text-muted-foreground font-body leading-relaxed whitespace-pre-line">{p.product_disc}</p>

                    <h3 className="mt-6 mb-3 text-sm font-display font-bold uppercase tracking-widest text-foreground">Specifications</h3>
                    {specs.length > 0 ? (
                      <ul className="grid sm:grid-cols-2 gap-2">
                        {specs.map((spec, k) => (
                          <li
                            key={`${spec}-${k}`}
                            className="flex items-start gap-2 rounded-2xl bg-muted/70 px-3 py-2.5 text-sm font-body text-foreground break-words"
                          >
                            <CheckCircle2 className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                            <span className="min-w-0">{spec}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-4 text-sm font-body text-muted-foreground">
                        <Info className="w-4 h-4 shrink-0" />
                        No specifications are available for this product yet.
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setEnquiry(p.product_name)}
                      className="mt-6 w-full sm:w-auto px-8 py-3 rounded-2xl bg-primary text-primary-foreground font-display font-semibold text-sm inline-flex items-center justify-center gap-2 btn-mechanical hover:bg-primary/90 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      Enquire Now
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      <EnquiryDialog
        open={enquiry !== null}
        onOpenChange={(o) => !o && setEnquiry(null)}
        productName={enquiry ?? ""}
      />
    </div>
  );
};

export default ProductDetails;
