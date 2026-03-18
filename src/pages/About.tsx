import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import heroImg from "@/assets/hero-transplanter.jpg";
import droneImg from "@/assets/drone-spraying.jpg";
import solarImg from "@/assets/solar-irrigation.jpg";

const milestones = [
  { year: "2012", title: "Founded in Hyderabad", titleTe: "హైదరాబాద్‌లో స్థాపించబడింది", desc: "Ralo Agrotech established with a mission to modernize paddy farming in Telangana." },
  { year: "2014", title: "First 500 Machines Sold", titleTe: "మొదటి 500 యంత్రాలు", desc: "Rapid adoption across Telangana's major paddy growing districts." },
  { year: "2016", title: "Expansion to Andhra Pradesh", titleTe: "ఆంధ్రప్రదేశ్‌కు విస్తరణ", desc: "Opened Vijayawada branch to serve AP's Krishna and Guntur districts." },
  { year: "2018", title: "Drone Division Launched", titleTe: "డ్రోన్ విభాగం ప్రారంభం", desc: "Introduced precision agriculture drones for crop spraying and monitoring." },
  { year: "2020", title: "Solar Irrigation Integration", titleTe: "సోలార్ ఇరిగేషన్ ఏకీకరణ", desc: "Partnered with solar manufacturers for zero-cost irrigation solutions." },
  { year: "2022", title: "10,000 Machines Milestone", titleTe: "10,000 యంత్రాల మైలురాయి", desc: "Crossed 10,000 successful installations across 4 South Indian states." },
  { year: "2024", title: "AI-Powered Farming Suite", titleTe: "AI వ్యవసాయ సూట్", desc: "Launched smart farming dashboard with IoT sensors and AI crop advisory." },
];

const values = [
  { title: "Farmer First", desc: "Every product is designed with direct farmer input and field testing." },
  { title: "Affordable Innovation", desc: "Cutting-edge technology at prices that work for Indian agriculture." },
  { title: "Government Partnership", desc: "Official vendor for subsidy schemes across 4 states." },
  { title: "24/7 Service", desc: "On-ground service teams in every district we operate in." },
];

const About = () => {
  return (
    <div className="min-h-screen pt-20 pb-20 md:pb-0">
      {/* Hero */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">About Ralo</span>
            <h1 className="text-4xl md:text-5xl font-display font-extrabold text-foreground mt-3">
              Revolutionizing Paddy Farming Since 2012
            </h1>
            <p className="text-lg text-muted-foreground mt-4 font-body leading-relaxed">
              From a small workshop in Hyderabad to South India's most trusted agrotech brand. We build machines that work as hard as the farmers who use them.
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
                key={m.year}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                className="relative pl-12 md:pl-0 mb-12 last:mb-0"
              >
                <div className={`md:flex items-start gap-8 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                  <div className={`md:w-1/2 ${i % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                    <span className="text-2xl font-display font-extrabold text-primary">{m.year}</span>
                    <h3 className="font-display font-bold text-foreground mt-1">{m.title}</h3>
                    <p className="text-xs text-muted-foreground font-telugu">{m.titleTe}</p>
                    <p className="text-sm text-muted-foreground font-body mt-2">{m.desc}</p>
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
