import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import heroImg from "@/assets/hero-transplanter.jpg";
import droneImg from "@/assets/drone-spraying.jpg";
import pumpImg from "@/assets/submersible-pump.jpg";
import solarImg from "@/assets/solar-irrigation.jpg";
import harvesterImg from "@/assets/harvester.jpg";
import expoImg from "@/assets/gallery-expo.jpg";
import aerialImg from "@/assets/gallery-aerial.jpg";
import tractorImg from "@/assets/gallery-tractor.jpg";

const categories = ["All", "Machines", "Fields", "Events", "Installations"];

const galleryItems = [
  { src: heroImg, alt: "Ralo paddy transplanter in green field, Telangana", cat: "Machines", location: "Warangal, Telangana" },
  { src: droneImg, alt: "Ralo drone spraying over paddy field", cat: "Machines", location: "Guntur, AP" },
  { src: pumpImg, alt: "Submersible pump installation in South India", cat: "Installations", location: "Krishna, AP" },
  { src: solarImg, alt: "Solar irrigation panels in agricultural field", cat: "Installations", location: "Mysore, Karnataka" },
  { src: harvesterImg, alt: "Automated paddy harvester in golden field", cat: "Machines", location: "Nalgonda, Telangana" },
  { src: expoImg, alt: "Ralo exhibition at agricultural technology fair", cat: "Events", location: "Hyderabad, Telangana" },
  { src: aerialImg, alt: "Aerial view of paddy fields in South India", cat: "Fields", location: "Godavari, AP" },
  { src: tractorImg, alt: "Modern tractor in green paddy field", cat: "Machines", location: "Kurnool, AP" },
  { src: heroImg, alt: "Transplanter demonstration, farmer training event", cat: "Events", location: "Vijayawada, AP" },
  { src: droneImg, alt: "Precision drone spraying demonstration", cat: "Machines", location: "Raichur, Karnataka" },
  { src: aerialImg, alt: "Mechanized paddy fields after Ralo solutions", cat: "Fields", location: "Thanjavur, TN" },
  { src: solarImg, alt: "Solar pump powering irrigation canal", cat: "Installations", location: "Bellary, Karnataka" },
];

const Gallery = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  const filtered = activeCategory === "All" ? galleryItems : galleryItems.filter((item) => item.cat === activeCategory);

  return (
    <div className="min-h-screen pt-20 pb-20 md:pb-0">
      <section className="py-20 bg-muted/50">
        <div className="container text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">Gallery</span>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-foreground mt-3">
            Field Evidence
          </h1>
          <p className="text-lg text-muted-foreground font-body mt-3">
            Real machines, real farms, real results across South India.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container">
          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 rounded-2xl text-sm font-display font-semibold transition-colors ${
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-border"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
          <motion.div layout className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((item, i) => (
                <motion.div
                  layout
                  key={item.alt + i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="break-inside-avoid group relative rounded-2xl overflow-hidden border border-border cursor-pointer"
                  onClick={() => setSelectedImage(i)}
                >
                  <img src={item.src} alt={item.alt} className="w-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/40 transition-colors duration-300 flex items-end">
                    <div className="p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                      <span className="text-xs font-bold text-primary-foreground bg-primary/80 px-3 py-1 rounded-full backdrop-blur-sm">
                        📍 {item.location}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/90 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.img
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              src={filtered[selectedImage]?.src}
              alt={filtered[selectedImage]?.alt}
              className="max-w-full max-h-[85vh] rounded-2xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Gallery;
