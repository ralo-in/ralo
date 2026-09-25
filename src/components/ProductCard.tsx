import { useState } from "react";
import { motion } from "framer-motion";
import { ImageOff } from "lucide-react";
import SpecsDialog from "@/components/SpecsDialog";
import { clearProductImageCache, useProductImage } from "@/lib/productImages";

interface ProductCardProps {
  /** Direct URL (bundled asset) */
  image?: string;
  /** Storage object path or URL stored in the database */
  imagePath?: string | null;
  title: string;
  titleTelugu?: string;
  description: string;
  /** Short chips shown on the card */
  specs: string[];
  /** Full spec list shown in the dialog (defaults to specs) */
  fullSpecs?: string[];
  subsidyEligible?: boolean;
  category?: string | null;
}

const ProductCard = ({
  image,
  imagePath,
  title,
  titleTelugu,
  description,
  specs,
  fullSpecs,
  subsidyEligible,
  category,
}: ProductCardProps) => {
  const [open, setOpen] = useState(false);
  const [imageRetry, setImageRetry] = useState(0);
  const resolved = useProductImage(imagePath, imageRetry);
  const src = image ?? resolved;
  const dialogSpecs = fullSpecs ?? specs;
  const hasSpecs = dialogSpecs.length > 0;

  return (
    <>
      <motion.div
        whileHover={{ y: -8 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="bg-card p-5 rounded-3xl border border-border shadow-card hover:border-primary hover:shadow-elevated transition-all duration-250 group flex flex-col"
      >
        <div className="aspect-square bg-muted rounded-2xl mb-4 overflow-hidden flex items-center justify-center">
          {src ? (
            <img
              src={src}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              onError={() => {
                if (!imagePath || imageRetry >= 1) return;
                clearProductImageCache(imagePath);
                setImageRetry((attempt) => attempt + 1);
              }}
            />
          ) : (
            <ImageOff className="w-10 h-10 text-muted-foreground/50" />
          )}
        </div>

        <div className="flex items-center gap-2 mb-2">
          {category && (
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary font-display">{category}</span>
          )}
          {subsidyEligible && (
            <span className="bg-accent text-accent-foreground px-3 py-0.5 rounded-full text-[10px] font-black uppercase">
              Subsidy Available
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold font-display text-foreground">{title}</h3>
        {titleTelugu && <p className="text-xs text-muted-foreground font-telugu">{titleTelugu}</p>}
        <p className="text-muted-foreground text-sm mt-2 font-body leading-relaxed line-clamp-3">{description}</p>

        <div className="flex flex-wrap gap-1.5 mt-3">
          {specs.slice(0, 4).map((spec, i) => (
            <span key={`${spec}-${i}`} className="text-[11px] px-2 py-1 rounded-2xl bg-muted text-muted-foreground font-body">
              {spec}
            </span>
          ))}
        </div>

        <button
          onClick={() => setOpen(true)}
          title={hasSpecs ? "View full specifications" : "No specifications available"}
          className="w-full mt-5 py-3 bg-primary text-primary-foreground rounded-2xl font-semibold font-display text-sm btn-mechanical hover:bg-primary/90 transition-colors"
        >
          View Specifications
        </button>
      </motion.div>

      <SpecsDialog
        open={open}
        onOpenChange={setOpen}
        name={title}
        description={description}
        specs={dialogSpecs}
      />
    </>
  );
};

export default ProductCard;
