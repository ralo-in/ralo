import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ImageOff } from "lucide-react";
import { clearProductImageCache, useProductImage } from "@/lib/productImages";

interface ProductCardProps {
  /** Product id used for the details page link */
  id: string;
  /** Direct URL (bundled asset) */
  image?: string;
  /** Storage object path or URL stored in the database */
  imagePath?: string | null;
  title: string;
  titleTelugu?: string;
  description: string;
  /** Short chips shown on the card */
  specs: string[];
  subsidyEligible?: boolean;
  category?: string | null;
}

const ProductCard = ({
  id,
  image,
  imagePath,
  title,
  titleTelugu,
  description,
  specs,
  subsidyEligible,
  category,
}: ProductCardProps) => {
  const [imageRetry, setImageRetry] = useState(0);
  const resolved = useProductImage(imagePath, imageRetry);
  const src = image ?? resolved;
  const href = `/products/${id}`;

  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="bg-card p-3 sm:p-5 rounded-2xl sm:rounded-3xl border border-border shadow-card hover:border-primary hover:shadow-elevated transition-all duration-250 group flex flex-col h-full min-w-0"
    >
      <Link
        to={href}
        aria-label={`View details for ${title}`}
        className="aspect-square bg-muted rounded-xl sm:rounded-2xl mb-3 sm:mb-4 overflow-hidden flex items-center justify-center p-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {src ? (
          <img
            src={src}
            alt={title}
            className="max-w-full max-h-full object-contain pointer-events-none"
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
      </Link>

      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2">
        {category && (
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-primary font-display truncate">{category}</span>
        )}
        {subsidyEligible && (
          <span className="bg-accent text-accent-foreground px-2 sm:px-3 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase">
            Subsidy
          </span>
        )}
      </div>

      <h3 className="text-sm sm:text-lg font-bold font-display text-foreground leading-snug line-clamp-2 break-words">{title}</h3>
      {titleTelugu && <p className="text-xs text-muted-foreground font-telugu">{titleTelugu}</p>}
      <p className="text-muted-foreground text-xs sm:text-sm mt-1 sm:mt-2 font-body leading-relaxed line-clamp-2 sm:line-clamp-3 flex-1">{description}</p>

      <div className="hidden sm:flex flex-wrap gap-1.5 mt-3">
        {specs.slice(0, 4).map((spec, i) => (
          <span key={`${spec}-${i}`} className="text-[11px] px-2 py-1 rounded-2xl bg-muted text-muted-foreground font-body">
            {spec}
          </span>
        ))}
      </div>

      <Link
        to={href}
        className="w-full mt-4 sm:mt-5 py-2 sm:py-3 bg-primary text-primary-foreground rounded-xl sm:rounded-2xl font-semibold font-display text-xs sm:text-sm btn-mechanical hover:bg-primary/90 transition-colors text-center"
      >
        View Details
      </Link>
    </motion.div>
  );
};

export default ProductCard;
