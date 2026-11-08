import Seo from "@/components/Seo";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import heroImg from "@/assets/hero-transplanter.jpg";
import droneImg from "@/assets/drone-spraying.jpg";
import solarImg from "@/assets/solar-irrigation.jpg";

const milestones = [
  { id: "ralo-2012", year: "2012", title: "Founded in Hyderabad", titleTe: "హైదరాబాద్‌లో స్థాపించబడింది", desc: "Ralo began its journey with a mission to make reliable agricultural machinery accessible to farmers.", kind: "Ralo milestone" },
  { id: "industry-2014", year: "2014–15", title: "National Mechanization Mission", titleTe: "జాతీయ వ్యవసాయ యాంత్రీకరణ", desc: "India launched the Sub-Mission on Agricultural Mechanization to improve access to farm machinery, including through custom hiring centres.", kind: "Industry milestone", source: "https://pib.gov.in/Pressreleaseshare.aspx?PRID=1696224" },
  { id: "ralo-2016", year: "2016", title: "Expanded to Andhra Pradesh", titleTe: "ఆంధ్రప్రదేశ్‌కు విస్తరణ", desc: "Operations expanded beyond Telangana to serve farmers across Andhra Pradesh.", kind: "Ralo milestone" },
  { id: "industry-2016", year: "2016", title: "Smart Agriculture Research", titleTe: "స్మార్ట్ వ్యవసాయ పరిశోధన", desc: "ICAR–IARI initiated SENSAGRI, a collaborative sensor-based smart agriculture research project involving drone technology.", kind: "Industry milestone", source: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2022/mar/doc202231124201.pdf" },
  { id: "ralo-2018", year: "2018", title: "Expanded Operations to Karnataka", titleTe: "కర్ణాటకకు కార్యకలాపాల విస్తరణ", desc: "Ralo extended its machinery and service network into Karnataka.", kind: "Ralo milestone" },
  { id: "ralo-2020", year: "2020", title: "Expanded Across Central and Western India", titleTe: "మధ్య మరియు పశ్చిమ భారతదేశానికి విస్తరణ", desc: "Operations expanded to Odisha, Madhya Pradesh and Maharashtra.", kind: "Ralo milestone" },
  { id: "industry-2021", year: "2021", title: "Agricultural Drone Standards", titleTe: "వ్యవసాయ డ్రోన్ ప్రమాణాలు", desc: "The Government of India released standard operating procedures for using drones in pesticide and nutrient application.", kind: "Industry milestone", source: "https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=1845114" },
  { id: "industry-2022", year: "2022", title: "Kisan Drones Launched Nationwide", titleTe: "కిసాన్ డ్రోన్ల దేశవ్యాప్త ప్రారంభం", desc: "Kisan Drones launched at 100 locations, supporting crop assessment, land-record digitization and precision spraying.", kind: "Industry milestone", source: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2022/mar/doc202231124201.pdf" },
  { id: "ralo-2024", year: "2024", title: "A 10-State Network", titleTe: "10 రాష్ట్రాల నెట్‌వర్క్", desc: "Expansion to Chhattisgarh, Kerala, Tamil Nadu and Uttar Pradesh brought Ralo's reach to 10 states.", kind: "Ralo milestone" },
];

const values = [
  { title: "Farmer First", desc: "Every product is designed with direct farmer input and field testing." },
  { title: "Affordable Innovation", desc: "Cutting-edge technology at prices that work for Indian agriculture." },
  { title: "Growing Reach", desc: "Agricultural machinery and support across 10 Indian states." },
  { title: "24/7 Service", desc: "On-ground service teams in every district we operate in." },
];

const About = () => {
  return (
    <div className="min-h-screen pt-20">
      <Seo title="About Ralo – Our Story & Expansion Across 10 States" description="Learn how Ralo grew from Telangana to 10 Indian states, our mission to make paddy farming affordable, and key mechanization milestones." path="/about" />
      {/* Hero */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">About Ralo</span>
            <h1 className="text-4xl md:text-5xl font-display font-extrabold text-foreground mt-3">
              Revolutionizing Paddy Farming Since 2012
            </h1>
            <p className="text-lg text-muted-foreground mt-4 font-body leading-relaxed">
              From Hyderabad to a growing network across 10 states, we build machines that work as hard as the farmers who use them.
            </p>
            <p className="text-base text-muted-foreground font-telugu mt-2">
              2012 నుండి వరి సాగులో విప్లవం
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20">
        <div className="container">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-foreground leading-tight">
                “We Don't Just Build Machines, We Build Farmers' Futures.”
              </h2>
              <p className="text-muted-foreground mt-3 font-body leading-relaxed">
                Every Ralo machine is designed to save time, cut labour costs and help farm families earn more from every acre. From planting to harvest, we stand beside farmers with dependable equipment, subsidy guidance and local service support.
              </p>
            </div>
            <div className="max-w-3xl mx-auto text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-foreground leading-tight">
                “Innovation in Every Machine, Progress in Every Field.”
              </h2>
              <p className="text-muted-foreground mt-3 font-body leading-relaxed">
                We bring modern technology like transplanters, drones and solar irrigation to Indian farms. Each machine is tested in real fields, so farmers can plant faster, use less water and labour, and see better harvests season after season.
              </p>
            </div>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">Our Mission</span>
              <h2 className="text-3xl font-display font-extrabold text-foreground mt-2">
                Affordable, Reliable Machines for Every Farmer
              </h2>
              <p className="text-muted-foreground mt-4 font-body leading-relaxed">
                We believe every farmer in South India deserves access to modern agricultural technology. Our mission is to bridge the gap between cutting-edge farming solutions and the hardworking farmers who feed our nation.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                {values.map((v) => (
                  <div key={v.title} className="flex gap-3">
                    <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                    <div>
                      <p className="font-display font-bold text-sm text-foreground">{v.title}</p>
                      <p className="text-xs text-muted-foreground font-body mt-0.5">{v.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-elevated">
              <img src={heroImg} alt="Ralo paddy transplanter in field" className="w-full h-full object-cover" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">Our Journey</span>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-foreground mt-2">
              A Legacy of Innovation
            </h2>
          </div>
          <div className="max-w-2xl mx-auto relative">
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-primary/20 -translate-x-1/2" />
            {milestones.map((m, i) => (
              <motion.div
                 key={m.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                className="relative pl-12 md:pl-0 mb-12 last:mb-0"
              >
                <div className={`md:flex items-start gap-8 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                  <div className={`md:w-1/2 ${i % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                    <div className={`flex items-center gap-2 ${i % 2 === 0 ? "md:justify-end" : "md:justify-start"}`}>
                      <span className="text-2xl font-display font-extrabold text-primary">{m.year}</span>
                      <span className="rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">{m.kind}</span>
                    </div>
                    <h3 className="font-display font-bold text-foreground mt-1">{m.title}</h3>
                    <p className="text-xs text-muted-foreground font-telugu">{m.titleTe}</p>
                    <p className="text-sm text-muted-foreground font-body mt-2">{m.desc}</p>
                    {m.source && (
                      <a href={m.source} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-xs font-semibold text-primary hover:underline">
                        Government source
                      </a>
                    )}
                  </div>
                  <div className="hidden md:block md:w-1/2" />
                </div>
                {/* Node */}
                <div className="absolute left-4 md:left-1/2 top-1 w-3 h-3 rounded-full bg-primary -translate-x-1/2 ring-4 ring-background" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Integration Infographic */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">Integrated Solutions</span>
            <h2 className="text-3xl font-display font-extrabold text-foreground mt-2">
              Complete Farm Ecosystem
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { img: heroImg, title: "Planting", desc: "GPS-guided transplanters for precision paddy planting." },
              { img: droneImg, title: "Crop Care", desc: "Drone spraying and IoT monitoring for healthy crops." },
              { img: solarImg, title: "Irrigation", desc: "Solar-powered pumps for zero-cost water management." },
            ].map((item) => (
              <div key={item.title} className="bg-card rounded-3xl overflow-hidden border border-border shadow-card">
                <div className="aspect-video overflow-hidden">
                  <img src={item.img} alt={item.title} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-6">
                  <h3 className="font-display font-bold text-lg text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground font-body mt-2">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
