import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, ImageOff, Loader2, Send } from "lucide-react";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { resolveProductImage } from "@/lib/productImages";


const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100, "Name is too long"),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number")
    .max(20, "Phone number is too long")
    .regex(/^[0-9+() -]+$/, "Only digits, spaces and + ( ) - allowed"),
  email: z
    .string()
    .trim()
    .max(254)
    .refine((v) => v === "" || /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(v), "Invalid email address"),
  place: z.string().trim().max(200, "Place is too long"),
  message: z.string().trim().max(1800, "Message is too long"),
});

export function ImageGallery({ paths, fallback, name }: { paths: string[]; fallback?: string; name: string }) {
  const [urls, setUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all(paths.map((p) => resolveProductImage(p))).then((res) => {
      if (!active) return;
      const list = res.filter((u): u is string => !!u);
      setUrls(list.length ? list : fallback ? [fallback] : []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [paths.join("|"), fallback]);

  const scrollTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(urls.length - 1, i));
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="aspect-[4/3] rounded-2xl bg-muted flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (urls.length === 0) {
    return (
      <div className="aspect-[4/3] rounded-2xl bg-muted flex items-center justify-center">
        <ImageOff className="w-10 h-10 text-muted-foreground/50" />
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="flex overflow-x-auto snap-x snap-mandatory rounded-2xl bg-muted [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {urls.map((u, i) => (
          <img
            key={u}
            src={u}
            alt={`${name} photo ${i + 1}`}
            className="w-full shrink-0 snap-center aspect-[4/3] object-contain"
          />
        ))}
      </div>
      {urls.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => scrollTo(index - 1)}
            disabled={index === 0}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-card/90 text-foreground shadow-card flex items-center justify-center disabled:opacity-40"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => scrollTo(index + 1)}
            disabled={index === urls.length - 1}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-card/90 text-foreground shadow-card flex items-center justify-center disabled:opacity-40"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="flex justify-center gap-1.5 mt-2">
            {urls.map((u, i) => (
              <button
                key={u}
                type="button"
                aria-label={`Show photo ${i + 1}`}
                onClick={() => scrollTo(i)}
                className={`h-2 rounded-full transition-all ${i === index ? "w-5 bg-primary" : "w-2 bg-border"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function EnquiryForm({ productName }: { productName: string }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", place: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = enquirySchema.safeParse(form);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        const k = String(i.path[0]);
        if (!errs[k]) errs[k] = i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setStatus("sending");
    const { name, phone, email, place, message } = parsed.data;
    const { error } = await supabase.from("contacts").insert({
      name,
      phone_number: phone,
      email: email || null,
      location: place || null,
      inquiry_type: "product",
      message: `[${productName}] ${message || "Enquiry about this product"}`.slice(0, 2000),
    });
    setStatus(error ? "error" : "done");
  };

  if (status === "done") {
    return (
      <div className="rounded-2xl bg-accent/15 px-4 py-5 text-center">
        <CheckCircle2 className="w-8 h-8 text-accent mx-auto mb-2" />
        <p className="font-display font-bold text-foreground">Thank you!</p>
        <p className="text-sm text-muted-foreground font-body">Our team will call you soon about {productName}.</p>
      </div>
    );
  }

  const input =
    "w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm font-body text-foreground focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <div>
        <p className="text-xs text-muted-foreground font-body">
          Enquiry for: <span className="font-semibold text-primary">{productName}</span>
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <input className={input} placeholder="Name *" value={form.name} onChange={set("name")} maxLength={100} />
          {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
        </div>
        <div>
          <input className={input} placeholder="Phone number *" type="tel" value={form.phone} onChange={set("phone")} maxLength={20} />
          {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
        </div>
      </div>
      <div>
        <input className={input} placeholder="Email (optional)" type="email" value={form.email} onChange={set("email")} maxLength={254} />
        {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
      </div>
      <div>
        <input className={input} placeholder="Place (optional)" value={form.place} onChange={set("place")} maxLength={200} />
        {errors.place && <p className="text-xs text-destructive mt-1">{errors.place}</p>}
      </div>
      <div>
        <textarea className={input} rows={3} placeholder="Message (optional)" value={form.message} onChange={set("message")} maxLength={1800} />
        {errors.message && <p className="text-xs text-destructive mt-1">{errors.message}</p>}
      </div>
      {status === "error" && (
        <p className="text-xs text-destructive">Something went wrong. Please try again or call us.</p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full py-3 rounded-2xl bg-primary text-primary-foreground font-display font-semibold text-sm flex items-center justify-center gap-2 btn-mechanical disabled:opacity-60"
      >
        {status === "sending" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        Submit
      </button>
    </form>
  );
}

export default function EnquiryDialog({
  open,
  onOpenChange,
  productName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productName: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-md rounded-3xl max-h-[90vh] overflow-y-auto overflow-x-hidden">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground">Enquire Now</DialogTitle>
          <DialogDescription className="font-body text-sm">
            Share your details and our team will call you back.
          </DialogDescription>
        </DialogHeader>
        {open && <EnquiryForm key={productName} productName={productName} />}
      </DialogContent>
    </Dialog>
  );
}
