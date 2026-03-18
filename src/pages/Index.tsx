import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ChevronRight, Star, Quote } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import heroImg from "@/assets/hero-transplanter.jpg";
import droneImg from "@/assets/drone-spraying.jpg";
import pumpImg from "@/assets/submersible-pump.jpg";
import solarImg from "@/assets/solar-irrigation.jpg";
import harvesterImg from "@/assets/harvester.jpg";

const trustItems = [
  "10,000+ Machines Sold",
  "24/7 Service Support",
  "Govt. Approved Vendor",
  "MSME Registered",
  "4 States Covered",
  "50+ Dealers Network",
];

const stats = [
  { value: 10000, suffix: "+", label: "Machines Sold", labelTe: "యంత్రాలు అమ్మబడ్డాయి" },
  { value: 4, suffix: "", label: "States Covered", labelTe: "రాష్ట్రాలు" },
  { value: 50, suffix: "+", label: "Dealer Partners", labelTe: "డీలర్ భాగస్వాములు" },
  { value: 98, suffix: "%", label: "Customer Satisfaction", labelTe: "కస్టమర్ సంతృప్తి" },
];

const testimonials = [
  {
    name: "Ramesh Reddy",
    location: "Warangal, Telangana",
    text: "The Ralo transplanter saved me 30% on labor costs. Best investment for my 5-acre paddy farm.",
    rating: 5,
  },
  {
    name: "Suresh Kumar",
    location: "Guntur, Andhra Pradesh",
    text: "Ralo's drone spraying service covered my entire farm in 2 hours. Incredible efficiency and support.",
    rating: 5,
  },
  {
    name: "Lakshmi Devi",
    location: "Mysore, Karnataka",
    text: "The solar irrigation system has eliminated my electricity bills. Ralo's team guided me through the subsidy process.",
    rating: 5,
  },
];

const products = [
  {
    image: heroImg,
    title: "Ralo RT-4 GPS Transplanter",
    titleTelugu: "రాలో RT-4 GPS ట్రాన్స్‌ప్లాంటర్",
    description: "4-row high-speed paddy planting. GPS-enabled precision with 30% labor reduction.",
    specs: ["4-Row", "GPS Enabled", "30% Labor Save", "1 Acre/Hr"],
    subsidyEligible: true,
    category: "Transplanter",
  },
  {
    image: droneImg,
    title: "Ralo AgroDrone X1",
    titleTelugu: "రాలో అగ్రోడ్రోన్ X1",
    description: "10L capacity agricultural drone for precision spraying. Covers 8 acres per battery cycle.",
    specs: ["10L Tank", "8 Acres/Cycle", "Auto-Flight", "RTK GPS"],
    subsidyEligible: true,
    category: "Drone",
  },
  {
    image: pumpImg,
    title: "Ralo SubMax 5HP",
    titleTelugu: "రాలో సబ్‌మ్యాక్స్ 5HP",
    description: "Heavy-duty submersible pump designed for South Indian bore wells. Corrosion-resistant body.",
    specs: ["5 HP", "SS Impeller", "200ft Depth", "Energy Star"],
    subsidyEligible: false,
    category: "Pump",
  },
  {
    image: solarImg,
    title: "Ralo SolarFlow 3kW",
    titleTelugu: "రాలో సోలార్‌ఫ్లో 3kW",
    description: "Solar-powered irrigation system. Zero electricity cost with government subsidy up to 90%.",
    specs: ["3 kW", "90% Subsidy", "Zero Bills", "25yr Warranty"],
    subsidyEligible: true,
    category: "Solar",
  },
  {
    image: harvesterImg,
    title: "Ralo HarvestPro 200",
    titleTelugu: "రాలో హార్వెస్ట్‌ప్రో 200",
    description: "Automated paddy harvester with grain tank. Harvest 5 acres per day with minimal grain loss.",
    specs: ["5 Acres/Day", "Auto Clean", "Low Loss", "AC Cabin"],
    subsidyEligible: true,
    category: "Harvester",
  },
];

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
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return { count, ref };
}

const StatItem = ({ stat }: { stat: typeof stats[0] }) => {
  const { count, ref } = useCountUp(stat.value);
  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl md:text-5xl font-display font-extrabold text-primary tabular-nums">
        {count.toLocaleString()}{stat.suffix}
      </div>
      <p className="text-sm font-semibold text-foreground mt-2 font-display">{stat.label}</p>
      <p className="text-xs text-muted-foreground font-telugu">{stat.labelTe}</p>
    </div>
  );
};

const Index = () => {
  return (
    <div className="min-h-screen pb-20 md:pb-0">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImg} alt="Ralo paddy transplanter in green Telangana paddy field" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/50 to-transparent" />
        </div>
        <div className="container relative z-10 py-32 md:py-40">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
            className="max-w-2xl"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/20 text-primary-foreground text-xs font-bold uppercase tracking-widest mb-6 backdrop-blur-sm border border-primary-foreground/10">
              #1 Agrotech in South India
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-extrabold text-primary-foreground leading-[1.1] tracking-tight">
              The Future of Paddy is Here.
            </h1>
            <p className="text-xl md:text-2xl font-telugu text-primary-foreground/80 mt-3">
              వరి సాగులో నవశకం.
            </p>
            <p className="text-lg text-primary-foreground/70 mt-6 font-body max-w-lg leading-relaxed">
              10,000+ machines sold because they don't stop working. Neither do we. Empowering farmers across Telangana, Andhra Pradesh, Karnataka & Tamil Nadu.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-primary text-primary-foreground font-display font-bold text-base btn-mechanical hover:bg-primary/90 transition-colors"
              >
                Explore Products
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-primary-foreground/10 text-primary-foreground font-display font-bold text-base btn-mechanical backdrop-blur-sm border border-primary-foreground/20 hover:bg-primary-foreground/20 transition-colors"
              >
                Check Subsidy Eligibility
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="bg-primary py-4 overflow-hidden">
        <div className="flex animate-ticker whitespace-nowrap">
          {[...trustItems, ...trustItems].map((item, i) => (
            <span key={i} className="text-primary-foreground text-sm font-bold font-display mx-8 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-foreground/50" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <StatItem key={stat.label} stat={stat} />
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">Our Products</span>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-foreground mt-2">
              Machines Built for South Indian Fields
            </h2>
            <p className="text-muted-foreground mt-3 font-body max-w-lg mx-auto">
              దక్షిణ భారత పొలాల కోసం నిర్మించిన యంత్రాలు
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product.title} {...product} />
            ))}
          </div>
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
                href="https://wa.me/919876543210"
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
