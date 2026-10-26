import Seo from "@/components/Seo";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Filter, Loader2, PackageOpen } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { supabase } from "@/integrations/supabase/client";
import { toSpecList } from "@/lib/productImages";
import { sortByProductPriority } from "@/lib/productSort";
import type { Tables } from "@/integrations/supabase/types";

type Product = Tables<"products">;

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [subsidyOnly, setSubsidyOnly] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error: fetchError } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (!active) return;
      if (fetchError) setError(fetchError.message);
      else setProducts(sortByProductPriority(data ?? []));
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean) as string[]))],
    [products],
  );

  const filtered = products
    .filter((p) => activeCategory === "All" || p.category === activeCategory)
    .filter((p) => !subsidyOnly || p.subsidy_eligible);

  return (
    <div className="min-h-screen pt-20 pb-20 md:pb-0">
      <Seo title="Paddy Transplanters, Agricultural Drones & Farm Equipment | Ralo" description="Compare Ralo rice transplanters, agricultural drones, tractor equipment, harvesters and irrigation systems. View specifications and enquire for current prices." path="/products" />
      <section className="py-20 bg-muted/50">
        <div className="container text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">Products</span>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-foreground mt-3">
            Paddy Transplanters & Agricultural Equipment
          </h1>
          <p className="text-lg text-muted-foreground font-body mt-3 max-w-2xl mx-auto">
            Complete range of agricultural machinery, drones, pumps and solar solutions. All backed by our 24/7 service network.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Filter className="w-4 h-4" />
              <span className="text-sm font-display font-semibold">Filter:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-2xl text-sm font-display font-semibold transition-colors ${
                    activeCategory === cat ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-border"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              onClick={() => setSubsidyOnly(!subsidyOnly)}
              className={`px-4 py-2 rounded-2xl text-sm font-display font-semibold transition-colors ${
                subsidyOnly ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground hover:bg-border"
              }`}
            >
              Subsidy Eligible Only
            </button>
          </div>

          {loading && (
            <div className="flex flex-col items-center py-24 gap-3 text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="font-body text-sm">Loading products…</p>
            </div>
          )}

          {!loading && error && (
            <div className="flex flex-col items-center py-24 gap-3 text-center">
              <AlertCircle className="w-10 h-10 text-destructive" />
              <p className="font-display font-semibold text-foreground">We couldn't load the products.</p>
              <p className="font-body text-sm text-muted-foreground">Please refresh the page and try again.</p>
            </div>
          )}

          {!loading && !error && (
            <>
              <motion.div layout className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
                {filtered.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    imagePath={product.product_images?.[0] ?? null}
                    title={product.product_name}
                    description={product.product_disc}
                    specs={toSpecList(product.specifications)}
                    subsidyEligible={product.subsidy_eligible}
                    category={product.category}
                  />
                ))}
              </motion.div>

              {filtered.length === 0 && (
                <div className="flex flex-col items-center py-24 gap-3 text-center">
                  <PackageOpen className="w-10 h-10 text-muted-foreground/60" />
                  <p className="font-body text-muted-foreground">
                    {products.length === 0 ? "No products have been published yet." : "No products match your filters."}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default Products;
