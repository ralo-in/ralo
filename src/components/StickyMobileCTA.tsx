import { Phone, MessageCircle } from "lucide-react";
import { MAIN_PHONE, telHref, whatsappHref } from "@/lib/contact";

const StickyMobileCTA = () => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-card/95 backdrop-blur-lg border-t border-border p-3 flex gap-3">
      <a
        href={telHref(MAIN_PHONE)}
        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm btn-mechanical"
      >
        <Phone className="w-4 h-4" />
        Call
      </a>
      <a
        href={whatsappHref()}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-accent text-accent-foreground font-semibold text-sm btn-mechanical"
      >
        <MessageCircle className="w-4 h-4" />
        WhatsApp
      </a>
    </div>
  );
};

export default StickyMobileCTA;
