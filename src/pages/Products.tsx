import { useState } from "react";
import { motion } from "framer-motion";
import { Filter } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import heroImg from "@/assets/hero-transplanter.jpg";
import droneImg from "@/assets/drone-spraying.jpg";
import pumpImg from "@/assets/submersible-pump.jpg";
import solarImg from "@/assets/solar-irrigation.jpg";
import harvesterImg from "@/assets/harvester.jpg";
import ridingTransplanterImg from "@/assets/riding-transplanter.png";
import combineHarvesterImg from "@/assets/combine-harvester.png";

const allProducts = [
  {
    image: ridingTransplanterImg, title: "Ralo Riding Transplanter 6", titleTelugu: "రాలో రైడింగ్ ట్రాన్స్‌ప్లాంటర్ 6",
    description: "6-row high-speed paddy transplanter with 100 sheets of payload. Covers 3 acres per hour and reduces 50% of labour cost.",
    specs: ["6-Row", "100 Sheets Payload", "3 Acres/Hr", "50% Labor Save"], subsidyEligible: true, category: "Transplanter",
  },
  {
    image: ridingTransplanterImg, title: "Ralo Riding Transplanter 8", titleTelugu: "రాలో రైడింగ్ ట్రాన్స్‌ప్లాంటర్ 8",
    description: "8-row high-speed paddy transplanter for large-scale operations. Maximum planting efficiency with precision GPS guidance.",
    specs: ["8-Row", "High Payload", "GPS Enabled", "Auto-Level"], subsidyEligible: true, category: "Transplanter",
  },
  {
    image: heroImg, title: "Ralo RT-4 GPS Transplanter", titleTelugu: "రాలో RT-4 GPS ట్రాన్స్‌ప్లాంటర్",
    description: "4-row high-speed paddy planting with GPS-enabled precision. Reduces labor by 30% and increases planting accuracy.",
    specs: ["4-Row", "GPS Enabled", "30% Labor Save", "1 Acre/Hr"], subsidyEligible: true, category: "Transplanter",
  },
  {
    image: heroImg, title: "Ralo RT-6 Pro Transplanter", titleTelugu: "రాలో RT-6 ప్రో ట్రాన్స్‌ప్లాంటర్",
    description: "6-row professional transplanter for large-scale operations. Double the planting speed with RTK GPS.",
    specs: ["6-Row", "RTK GPS", "2 Acres/Hr", "Auto-Level"], subsidyEligible: true, category: "Transplanter",
  },
  {
    image: droneImg, title: "Ralo AgroDrone X1", titleTelugu: "రాలో అగ్రోడ్రోన్ X1",
    description: "10L capacity agricultural drone for precision spraying. Covers 8 acres per battery cycle with auto-flight.",
    specs: ["10L Tank", "8 Acres/Cycle", "Auto-Flight", "RTK GPS"], subsidyEligible: true, category: "Drone",
  },
  {
    image: droneImg, title: "Ralo AgroDrone X3 Heavy", titleTelugu: "రాలో అగ్రోడ్రోన్ X3 హెవీ",
    description: "30L heavy-duty drone for commercial farming operations. Covers 20 acres per battery with obstacle avoidance.",
    specs: ["30L Tank", "20 Acres/Cycle", "Obstacle Avoid", "Terrain Follow"], subsidyEligible: true, category: "Drone",
  },
  {
    image: pumpImg, title: "Ralo SubMax 5HP", titleTelugu: "రాలో సబ్‌మ్యాక్స్ 5HP",
    description: "Heavy-duty submersible pump for bore wells. Stainless steel impeller with corrosion-resistant body.",
    specs: ["5 HP", "SS Impeller", "200ft Depth", "Energy Star"], subsidyEligible: false, category: "Pump",
  },
  {
    image: pumpImg, title: "Ralo SubMax 7.5HP", titleTelugu: "రాలో సబ్‌మ్యాక్స్ 7.5HP",
    description: "High-capacity submersible pump for deep bore wells. Ideal for 300ft+ depth with high discharge rate.",
    specs: ["7.5 HP", "SS Body", "350ft Depth", "High Flow"], subsidyEligible: false, category: "Pump",
  },
  {
    image: solarImg, title: "Ralo SolarFlow 3kW", titleTelugu: "రాలో సోలార్‌ఫ్లో 3kW",
    description: "Solar-powered irrigation system with zero electricity cost. Government subsidy up to 90% available.",
    specs: ["3 kW", "90% Subsidy", "Zero Bills", "25yr Warranty"], subsidyEligible: true, category: "Solar",
  },
  {
    image: solarImg, title: "Ralo SolarFlow 5kW", titleTelugu: "రాలో సోలార్‌ఫ్లో 5kW",
    description: "5kW solar system for medium to large farms. Powers both irrigation pump and farm equipment.",
    specs: ["5 kW", "90% Subsidy", "Dual Output", "IoT Monitor"], subsidyEligible: true, category: "Solar",
  },
  {
    image: combineHarvesterImg, title: "Ralo Combine Harvester", titleTelugu: "రాలో కంబైన్ హార్వెస్టర్",
    description: "Automated combine harvester with grain tank. Harvest 5 acres per day with minimal grain loss.",
    specs: ["5 Acres/Day", "Auto Clean", "Low Loss", "AC Cabin"], subsidyEligible: true, category: "Harvester",
  },
  {
    image: harvesterImg, title: "Ralo HarvestPro 200", titleTelugu: "రాలో హార్వెస్ట్‌ప్రో 200",
    description: "Automated paddy harvester with grain tank. Harvest 5 acres per day with minimal grain loss.",
    specs: ["5 Acres/Day", "Auto Clean", "Low Loss", "AC Cabin"], subsidyEligible: true, category: "Harvester",
  },
];

const categories = ["All", "Transplanter", "Drone", "Pump", "Solar", "Harvester"];

const Products = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [subsidyOnly, setSubsidyOnly] = useState(false);

  const filtered = allProducts
    .filter((p) => activeCategory === "All" || p.category === activeCategory)
    .filter((p) => !subsidyOnly || p.subsidyEligible);

  return (
    <div className="min-h-screen pt-20 pb-20 md:pb-0">
      <section className="py-20 bg-muted/50">
        <div className="container text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">Products</span>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-foreground mt-3">
            Paddy Plantation Machines South India
          </h1>
          <p className="text-lg text-muted-foreground font-body mt-3 max-w-2xl mx-auto">
            Complete range of agricultural machinery, drones, pumps and solar solutions. All backed by our 24/7 service network.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container">
          {/* Filters */}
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

          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((product) => (
              <ProductCard key={product.title} {...product} />
            ))}
          </motion.div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="text-muted-foreground font-body">No products match your filters.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Products;
