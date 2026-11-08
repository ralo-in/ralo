import Seo from "@/components/Seo";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ChevronRight, Star, Quote } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import heroBanner from "@/assets/ralo-hero-banner.jpg";
import statesMap from "@/assets/states-map.jpg";
import { supabase } from "@/integrations/supabase/client";
import { toSpecList } from "@/lib/productImages";
import { sortByProductPriority } from "@/lib/productSort";
import type { Tables } from "@/integrations/supabase/types";
import { testimonials } from "@/data/testimonials";
import { fetchBanners } from "@/lib/banners";
import { whatsappHref } from "@/lib/contact";

const trustItems = [
  "10,000+ Machines Sold",
  "24/7 Service Support",
  "Govt. Approved Vendor",
  "MSME Registered",
  "10 States Covered",
  "50+ Dealers Network",
];

const stats = [
  { value: 10000, suffix: "+", label: "Machines Sold", labelTe: "యంత్రాలు అమ్మబడ్డాయి" },
  { map: true, label: "States Covered", labelTe: "రాష్ట్రాలు" },
  { value: 50, suffix: "+", label: "Dealer Partners", labelTe: "డీలర్ భాగస్వాములు" },
  { value: 99.99, suffix: "%", label: "Customer Satisfaction", labelTe: "కస్టమర్ సంతృప్తి" },
];

type Product = Tables<"products">;

function useHomeProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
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
        setProducts(sortByProductPriority(data ?? []));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return { products, loading };
}

function HomeProductGrid() {
  const { products, loading } = useHomeProducts();
  if (loading) {
    return <p className="text-center text-sm text-muted-foreground font-body py-12">Loading products…</p>;
  }
  if (products.length === 0) {
    return (
      <p className="text-center text-sm text-muted-foreground font-body py-12">No products have been published yet.</p>
    );
  }
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
      {products.slice(0, 8).map((p) => (
        <ProductCard
          key={p.id}
          id={p.id}
          imagePath={p.product_images?.[0] ?? null}
          title={p.product_name}
          description={p.product_disc}
          specs={toSpecList(p.specifications)}
          subsidyEligible={p.subsidy_eligible}
          category={p.category}
        />
      ))}
    </div>
  );
}

function HeroSlides() {
  const [slides, setSlides] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    fetchBanners().then((b) => setSlides(b.map((x) => x.url)));
  }, []);
  const list = slides.length ? slides : [heroBanner];
  useEffect(() => {
    if (list.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % list.length), 5000);
    return () => clearInterval(t);
  }, [list.length]);
  return (
    <>
      {list.map((src, i) => (
        <div
          key={src}
          className={`absolute inset-0 transition-opacity duration-700 ${i === index % list.length ? "opacity-100" : "opacity-0"}`}
        >
          <img
            src={src}
            alt=""
            aria-hidden
            className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-70"
          />
          <img
            src={src}
            alt={i === 0 ? "Ralo rice transplanters in a green paddy field" : `Ralo banner slide ${i + 1}`}
            className="relative w-full h-full object-contain object-center"
          />
        </div>
      ))}
      {list.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {list.map((_, i) => (
            <button
              key={i}
              aria-label={`Show slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${i === index % list.length ? "w-6 bg-primary-foreground" : "w-2 bg-primary-foreground/50"}`}
            />
          ))}
        </div>
      )}
    </>
  );
}

function useCountUp(target: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const start = Date.now();
          const tick = () => {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(tick);
          };
          tick();
        }
      },
      { threshold: 0.3 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return { count, ref };
}

const StatItem = ({ stat }: { stat: (typeof stats)[number] }) => {
  const { count, ref } = useCountUp(stat.value ?? 0);
  return (
    <div ref={ref} className="text-center">
      {stat.map ? (
        <div className="flex justify-center md:-mt-16">
          <img
            src={statesMap}
            alt="Map of India highlighting the 10 states Ralo serves"
            className="h-36 md:h-44 w-auto object-contain"
            loading="lazy"
          />
        </div>
      ) : (
        <div className="text-4xl md:text-5xl font-display font-extrabold text-primary tabular-nums">
          {count.toLocaleString()}
          {stat.suffix}
        </div>
      )}
      <p className="text-sm font-semibold text-foreground mt-2 font-display">{stat.label}</p>
      <p className="text-xs text-muted-foreground font-telugu">{stat.labelTe}</p>
    </div>
  );
};

const Index = () => {
  return (
    <div className="min-h-screen">
      <Seo
        title="Ralo | Paddy & Rice Transplanters, Agricultural Drones, Farm Equipment"
        description="Ralo Agro Genetics – paddy transplanters, rice transplanters, agricultural spraying drones, harvesters, pumps and solar irrigation. Subsidy guidance across 10 Indian states."
        path="/"
      />
      {/* Hero */}
      <section className="relative h-[60vh] min-h-[18rem] max-h-[44rem] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <HeroSlides />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/50 to-transparent" />
        </div>
        <div className="container relative z-10 pt-24 md:pt-28 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
            className="max-w-2xl"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-primary/20 text-primary-foreground text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-2 sm:mb-3 backdrop-blur-sm border border-primary-foreground/10">
              #1 Agrotech in India
            </span>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold text-primary-foreground leading-tight tracking-tight">
              Ralo Paddy Transplanters & Farm Equipment
            </h1>
            <p className="text-sm sm:text-base font-telugu text-primary-foreground/80 mt-1">వరి సాగులో నవశకం.</p>
            <p className="hidden sm:block text-sm text-primary-foreground/70 mt-2 font-body max-w-lg leading-relaxed">
              10,000+ machines sold. Empowering farmers across 10 states.
            </p>
            <div className="flex flex-row flex-wrap gap-2 sm:gap-3 mt-3 sm:mt-4">
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-display font-bold text-xs sm:text-sm btn-mechanical hover:bg-primary/90 transition-colors"
              >
                Explore Products
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary-foreground/10 text-primary-foreground font-display font-bold text-xs sm:text-sm btn-mechanical backdrop-blur-sm border border-primary-foreground/20 hover:bg-primary-foreground/20 transition-colors"
              >
                Check Subsidy Eligibility
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center">
            {stats.map((stat) => (
              <StatItem key={stat.label} stat={stat} />
            ))}
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="bg-primary py-4 overflow-hidden">
        <div className="flex animate-ticker whitespace-nowrap">
          {[...trustItems, ...trustItems].map((item, i) => (
            <span
              key={i}
              className="text-primary-foreground text-sm font-bold font-display mx-8 flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-primary-foreground/50" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">Our Products</span>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-foreground mt-2">
              Machines Built for Indian Fields
            </h2>
            <p className="text-muted-foreground mt-3 font-body max-w-lg mx-auto">భారత పొలాల కోసం నిర్మించిన యంత్రాలు</p>
          </div>
          <HomeProductGrid />
          <div className="text-center mt-10">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl border border-border text-foreground font-display font-semibold text-sm hover:bg-muted transition-colors"
            >
              View All Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">Testimonials</span>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-foreground mt-2">
              Trusted by Farmers Across South India
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <motion.div
                key={t.name}
                whileHover={{ y: -4 }}
                className="bg-card p-6 rounded-3xl border border-border shadow-card"
              >
                <Quote className="w-8 h-8 text-primary/20 mb-4" />
                <p className="text-foreground font-body leading-relaxed">{t.text}</p>
                <div className="flex items-center gap-1 mt-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="font-display font-bold text-sm text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground font-body">{t.location}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container">
          <div className="bg-primary rounded-3xl p-10 md:p-16 text-center">
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-primary-foreground">
              Ready to Mechanize Your Farm?
            </h2>
            <p className="text-primary-foreground/70 mt-4 font-body max-w-md mx-auto">
              Get expert guidance on products, subsidies, and financing options. Talk to our team today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-primary-foreground text-primary font-display font-bold btn-mechanical"
              >
                Find Nearest Showroom
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border-2 border-primary-foreground/30 text-primary-foreground font-display font-bold btn-mechanical hover:bg-primary-foreground/10 transition-colors"
              >
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
