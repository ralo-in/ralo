import { motion } from "framer-motion";

interface ProductCardProps {
  image: string;
  title: string;
  titleTelugu?: string;
  description: string;
  specs: string[];
  subsidyEligible?: boolean;
  category: string;
}

const ProductCard = ({ image, title, titleTelugu, description, specs, subsidyEligible, category }: ProductCardProps) => {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="bg-card p-5 rounded-3xl border border-border shadow-card hover:border-primary hover:shadow-elevated transition-all duration-250 group"
    >
      <div className="aspect-square bg-muted rounded-2xl mb-4 overflow-hidden">
        <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
      </div>
      
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-primary font-display">{category}</span>
        {subsidyEligible && (
          <span className="bg-accent text-accent-foreground px-3 py-0.5 rounded-full text-[10px] font-black uppercase">
            Subsidy Available
          </span>
        )}
      </div>
      
      <h3 className="text-lg font-bold font-display text-foreground">{title}</h3>
      {titleTelugu && (
        <p className="text-xs text-muted-foreground font-telugu">{titleTelugu}</p>
      )}
      <p className="text-muted-foreground text-sm mt-2 font-body leading-relaxed">{description}</p>
      
      <div className="flex flex-wrap gap-1.5 mt-3">
        {specs.map((spec) => (
          <span key={spec} className="text-[11px] px-2 py-1 rounded-2xl bg-muted text-muted-foreground font-body">
            {spec}
          </span>
        ))}
      </div>
      
      <button className="w-full mt-5 py-3 bg-primary text-primary-foreground rounded-2xl font-semibold font-display text-sm btn-mechanical hover:bg-primary/90 transition-colors">
        View Specifications
      </button>
    </motion.div>
  );
};

export default ProductCard;
