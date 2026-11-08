import Seo from "@/components/Seo";
import { Phone, Mail, MapPin, MessageCircle, Send, Clock, FileText, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { regionalContacts, telHref, whatsappHref, showrooms, WHATSAPP_NUMBER } from "@/lib/contact";

const Contact = () => {
  const [params] = useSearchParams();
  const productName = params.get("product");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    location: "",
    inquiry: productName ? "product" : "general",
    message: productName
      ? `I am interested in the ${productName}. Please call me back with price and subsidy details.`
      : "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!productName) return;
    setFormData((f) => ({
      ...f,
      inquiry: "product",
      message: `I am interested in the ${productName}. Please call me back with price and subsidy details.`,
    }));
  }, [productName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setFormError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from("contacts").insert({
      name: formData.name.trim(),
      phone_number: formData.phone.trim() || null,
      email: formData.email.trim() || null,
      location: formData.location.trim() || null,
      inquiry_type: formData.inquiry,
      message: formData.message.trim() || "Callback request",
      is_answered: false,
      status: "new",
    });
    setSubmitting(false);

    if (error) {
      setFormError("Sorry, we couldn't send your request. Please try again or call us directly.");
      return;
    }

    setFormData({ name: "", phone: "", email: "", location: "", inquiry: "general", message: "" });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 6000);
  };

  return (
    <div className="min-h-screen pt-20 pb-20 md:pb-0">
      <Seo title="Contact Ralo – Showrooms, Phone & WhatsApp Enquiries" description="Call or WhatsApp Ralo, find our showrooms in 10 state capitals, and get help with farm machinery subsidies." path="/contact" />
      <section className="py-20 bg-muted/50">
        <div className="container text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-primary font-display">Contact Us</span>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-foreground mt-3">
            Let's Talk Agriculture
          </h1>
          <p className="text-lg text-muted-foreground font-body mt-3">మీ వ్యవసాయ అవసరాల గురించి మాట్లాడండి</p>
        </div>
      </section>

      <section className="py-16">
        <div className="container">
          <div className="grid lg:grid-cols-5 gap-8">
            {/* Form */}
            <div className="lg:col-span-3">
              <div className="bg-card rounded-3xl border border-border p-8 shadow-card">
                <h2 className="text-xl font-display font-bold text-foreground mb-6">Send us a message</h2>
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                  >
                    <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                      <Send className="w-8 h-8 text-accent" />
                    </div>
                    <h3 className="font-display font-bold text-lg text-foreground">Message Sent!</h3>
                    <p className="text-muted-foreground font-body text-sm mt-2">
                      Our team will contact you within 24 hours.
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-display font-semibold text-foreground mb-1.5">
                          Name <span className="text-muted-foreground font-telugu text-xs">/ పేరు</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full px-4 py-3 rounded-2xl border border-input bg-background text-foreground font-body text-sm focus:ring-2 focus:ring-ring focus:border-primary outline-none transition-all"
                          placeholder="Your full name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-display font-semibold text-foreground mb-1.5">
                          Phone <span className="text-muted-foreground font-telugu text-xs">/ ఫోన్</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full px-4 py-3 rounded-2xl border border-input bg-background text-foreground font-body text-sm focus:ring-2 focus:ring-ring focus:border-primary outline-none transition-all"
                          placeholder="+91 97015 24429"
                        />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-display font-semibold text-foreground mb-1.5">
                          Email <span className="text-muted-foreground font-telugu text-xs">/ ఇమెయిల్</span>
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-4 py-3 rounded-2xl border border-input bg-background text-foreground font-body text-sm focus:ring-2 focus:ring-ring focus:border-primary outline-none transition-all"
                          placeholder="email@example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-display font-semibold text-foreground mb-1.5">
                          Location <span className="text-muted-foreground font-telugu text-xs">/ ప్రదేశం</span>
                        </label>
                        <input
                          type="text"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          className="w-full px-4 py-3 rounded-2xl border border-input bg-background text-foreground font-body text-sm focus:ring-2 focus:ring-ring focus:border-primary outline-none transition-all"
                          placeholder="District, State"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-display font-semibold text-foreground mb-1.5">
                        Inquiry Type <span className="text-muted-foreground font-telugu text-xs">/ విచారణ రకం</span>
                      </label>
                      <select
                        value={formData.inquiry}
                        onChange={(e) => setFormData({ ...formData, inquiry: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl border border-input bg-background text-foreground font-body text-sm focus:ring-2 focus:ring-ring focus:border-primary outline-none transition-all"
                      >
                        <option value="general">General Inquiry</option>
                        <option value="product">Product Information</option>
                        <option value="subsidy">Subsidy Assistance</option>
                        <option value="service">Service & Repair</option>
                        <option value="dealer">Dealer Partnership</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-display font-semibold text-foreground mb-1.5">
                        Message <span className="text-muted-foreground font-telugu text-xs">/ సందేశం</span>
                      </label>
                      <textarea
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full px-4 py-3 rounded-2xl border border-input bg-background text-foreground font-body text-sm focus:ring-2 focus:ring-ring focus:border-primary outline-none transition-all resize-none"
                        placeholder="Tell us about your requirements..."
                      />
                    </div>
                    {formError && (
                      <p className="text-sm font-body text-destructive bg-destructive/10 rounded-2xl px-4 py-3">
                        {formError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-display font-bold text-base btn-mechanical hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                      {submitting ? "Sending…" : "Send Message"}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Contact */}
              <div className="bg-card rounded-3xl border border-border p-6 shadow-card">
                <h3 className="font-display font-bold text-foreground mb-4">Quick Contact</h3>
                <div className="space-y-4">
                  {regionalContacts.map((c) => (
                    <a
                      key={c.phone}
                      href={telHref(c.phone)}
                      className="flex items-center gap-3 text-foreground hover:text-primary transition-colors"
                    >
                      <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Phone className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold font-display">+91 {c.phone.slice(0, 5)} {c.phone.slice(5)}</p>
                        <p className="text-xs text-muted-foreground font-body">{c.states}</p>
                      </div>
                    </a>
                  ))}
                  <a
                    href={whatsappHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-foreground hover:text-accent transition-colors"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-accent/10 flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold font-display">WhatsApp · +91 {WHATSAPP_NUMBER.slice(0, 5)} {WHATSAPP_NUMBER.slice(5)}</p>
                      <p className="text-xs text-muted-foreground font-body">Fastest response</p>
                    </div>
                  </a>
                  <a
                    href="mailto:info@raloagrotech.com"
                    className="flex items-center gap-3 text-foreground hover:text-primary transition-colors"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold font-display">raloagrogenetics@gmail.com</p>
                      <p className="text-xs text-muted-foreground font-body">Email us anytime</p>
                    </div>
                  </a>
                  <div className="flex items-center gap-3 text-foreground">
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold font-display">Mon–Sat, 9AM–7PM</p>
                      <p className="text-xs text-muted-foreground font-body">24/7 Emergency Support</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Subsidy Desk */}
              <div className="bg-secondary/20 rounded-3xl border border-primary/20 p-6">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-5 h-5 text-primary" />
                  <h3 className="font-display font-bold text-foreground">Subsidy Desk</h3>
                </div>
                <p className="text-sm text-muted-foreground font-body leading-relaxed">
                  Need help with government subsidy applications? Our dedicated team assists with documentation for
                  NABARD, PM-KUSUM, and state-level schemes.
                </p>
                <p className="text-xs text-muted-foreground font-telugu mt-2">సబ్సిడీ దరఖాస్తులకు సహాయం అవసరమా?</p>
                <a
                  href={whatsappHref("Hi, I need help with subsidy application")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-2xl bg-primary text-primary-foreground text-sm font-display font-semibold btn-mechanical"
                >
                  <MessageCircle className="w-4 h-4" />
                  Get Subsidy Help
                </a>
              </div>

              {/* Showrooms */}
              <div className="bg-card rounded-3xl border border-border p-6 shadow-card">
                <h3 className="font-display font-bold text-foreground mb-4">Our Showrooms</h3>
                <div className="space-y-3">
                  {showrooms.map((s) => (
                    <div key={s.city} className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-primary shrink-0" />
                      <p className="text-sm font-display font-semibold text-foreground">
                        {s.city}
                        {s.type === "HQ" && (
                          <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-primary text-primary-foreground font-bold">
                            HQ
                          </span>
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
