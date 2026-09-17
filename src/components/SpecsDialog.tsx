import { Link } from "react-router-dom";
import { CheckCircle2, Info, PhoneCall } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SpecsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  description: string;
  specs: string[];
}

const SpecsDialog = ({ open, onOpenChange, name, description, specs }: SpecsDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-lg rounded-3xl max-h-[85vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="font-display text-xl text-foreground">{name}</DialogTitle>
        <DialogDescription className="font-body text-sm leading-relaxed">{description}</DialogDescription>
      </DialogHeader>

      {specs.length > 0 ? (
        <ul className="mt-2 grid sm:grid-cols-2 gap-2">
          {specs.map((spec, i) => (
            <li
              key={`${spec}-${i}`}
              className="flex items-start gap-2 rounded-2xl bg-muted/70 px-3 py-2.5 text-sm font-body text-foreground"
            >
              <CheckCircle2 className="w-4 h-4 text-accent mt-0.5 shrink-0" />
              <span>{spec}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-2 flex items-center gap-2 rounded-2xl bg-muted px-4 py-4 text-sm font-body text-muted-foreground">
          <Info className="w-4 h-4 shrink-0" />
          No specifications are available for this product yet.
        </div>
      )}

      <Link
        to={`/contact?product=${encodeURIComponent(name)}`}
        onClick={() => onOpenChange(false)}
        className="mt-4 w-full py-3 rounded-2xl bg-primary text-primary-foreground font-display font-semibold text-sm flex items-center justify-center gap-2 btn-mechanical"
      >
        <PhoneCall className="w-4 h-4" />
        Request a Callback
      </Link>
    </DialogContent>
  </Dialog>
);

export default SpecsDialog;
