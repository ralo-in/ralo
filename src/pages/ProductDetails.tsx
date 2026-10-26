import Seo from "@/components/Seo";
import { sitePageUrl } from "@/lib/seo";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ImageOff, Info, Quote, Send, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toSpecList, useProductImage } from "@/lib/productImages";
import EnquiryDialog, { ImageGallery } from "@/components/EnquiryDialog";
import { Button } from "@/components/ui/button";
import { allTestimonials as testimonials } from "@/data/testimonials";
import type { Tables } from "@/integrations/supabase/types";

type Product = Tables<"products">;

function ProductThumbnail({ product }: { product: Product }) {
  const image = useProductImage(product.product_images?.[0] ?? null);

  return (
    <Link
      to={`/products/${product.id}`}
      aria-label={`View ${product.product_name}`}
      className="group block min-w-[8.5rem] sm:min-w-[10rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl"
    >
      <div className="aspect-square rounded-xl border border-border bg-muted overflow-hidden flex items-center justify-center p-2 transition-colors group-hover:border-primary">
        {image ? (
          <img src={image} alt={product.product_name} className="w-full h-full object-contain" loading="lazy" />
        ) : (
          <ImageOff className="w-8 h-8 text-muted-foreground/50" />
        )}
      </div>
      <p className="mt-2 text-xs font-display font-semibold text-foreground line-clamp-2">{product.product_name}</p>
    </Link>
  );
}

const ProductDetails = () => {
  const { id } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [enquiry, setEnquiry] = useState<string | null>(null);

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
        setProducts(list);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!loading) window.scrollTo({ top: 0 });
  }, [id, loading]);

  const selected = products.find((product) => product.id === id);
  const related = products.filter((product) => product.id !== id);
  const selectedImage = useProductImage(selected?.product_images?.[0] ?? null);

  return (
    <div className="min-h-screen pt-24 pb-24 md:pb-16">
      {selected && (
        <Seo
          title={`${selected.product_name} – Specifications & Price Enquiry | Ralo`}
          description={`${selected.product_name} by Ralo. ${selected.product_disc || "View product specifications and photos."} Enquire for current prices${selected.subsidy_eligible ? " and subsidy guidance" : ""}.`.slice(0, 160)}
          path={`/products/${selected.id}`}
          image={selectedImage}
          jsonLd={{
            "@context": "https://schema.org",
            "@graph": [{
            "@type": "Product",
            "@id": `${sitePageUrl(`/products/${selected.id}`)}#product`,
            name: selected.product_name,
            description: selected.product_disc ?? undefined,
            category: selected.category ?? undefined,
            image: selectedImage ?? undefined,
            brand: { "@type": "Brand", name: "Ralo" },
            url: sitePageUrl(`/products/${selected.id}`),
            }, {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: sitePageUrl("/") },
                { "@type": "ListItem", position: 2, name: "Products", item: sitePageUrl("/products") },
                { "@type": "ListItem", position: 3, name: selected.product_name, item: sitePageUrl(`/products/${selected.id}`) },
              ],
            }],
          }}
        />
      )}
      <div className="container">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-display font-semibold text-muted-foreground hover:text-foreground mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> All Products
        </Link>

        {loading && <p className="text-center text-sm text-muted-foreground font-body py-24">Loading product…</p>}

        {!loading && !selected && (
          <p className="text-center text-sm text-muted-foreground font-body py-24">This product could not be found.</p>
        )}

        {!loading && selected && (
          <div>
            {(() => {
              const specs = toSpecList(selected.specifications);
              return (
                <section className="grid md:grid-cols-2 gap-6 md:gap-12 items-start min-w-0">
                  <div className="min-w-0">
                    <ImageGallery paths={selected.product_images ?? []} name={selected.product_name} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      {selected.category && (
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary font-display">{selected.category}</span>
                      )}
                      {selected.subsidy_eligible && (
                        <span className="bg-accent text-accent-foreground px-3 py-0.5 rounded-full text-[10px] font-black uppercase">
                          Subsidy Eligible
                        </span>
                      )}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-display font-extrabold text-foreground break-words">{selected.product_name}</h1>
                    <p className="mt-4 text-muted-foreground font-body leading-relaxed whitespace-pre-line">{selected.product_disc}</p>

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

                    <Button type="button" onClick={() => setEnquiry(selected.product_name)} className="mt-6 w-full sm:w-auto h-12 px-8 rounded-2xl font-display font-semibold btn-mechanical">
                      <Send className="w-4 h-4" />
                      Enquire Now
                    </Button>
                  </div>
                </section>
              );
            })()}

            {related.length > 0 && (
              <section className="mt-16 pt-12 border-t border-border">
                <h2 className="text-xl md:text-2xl font-display font-extrabold text-foreground">More Product Images</h2>
                <div className="mt-5 flex gap-4 overflow-x-auto pb-3 snap-x [scrollbar-width:thin]">
                  {related.map((product) => (
                    <div key={product.id} className="snap-start"><ProductThumbnail product={product} /></div>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-14 pt-12 border-t border-border">
              <div className="text-center mb-8">
                <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">Customer Reviews</span>
                <h2 className="text-2xl md:text-3xl font-display font-extrabold text-foreground mt-2">Trusted by Farmers Across India</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-5">
                {testimonials.map((review) => (
                  <article key={review.name} className="bg-card p-5 rounded-2xl border border-border shadow-card">
                    <Quote className="w-7 h-7 text-primary/20 mb-3" />
                    <p className="text-sm text-foreground font-body leading-relaxed">{review.text}</p>
                    <div className="flex items-center gap-1 mt-4" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: review.rating }).map((_, index) => (
                        <Star key={index} className="w-4 h-4 fill-primary text-primary" />
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-border">
                      <p className="font-display font-bold text-sm text-foreground">{review.name}</p>
                      <p className="text-xs text-muted-foreground font-body">{review.location}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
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
