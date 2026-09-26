import { Link } from "react-router-dom";
import { Phone, Mail, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-foreground text-primary-foreground">
      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-display font-extrabold text-lg">R</span>
              </div>
              <span className="font-display font-extrabold text-xl">RALO</span>
            </div>
            <p className="text-sm opacity-70 font-body leading-relaxed">
              Empowering South Indian farmers with cutting-edge agricultural technology since 2012.
            </p>
            <p className="text-sm opacity-50 font-telugu mt-2">
              దక్షిణ భారత రైతులకు అత్యాధునిక వ్యవసాయ సాంకేతికత
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-bold text-sm uppercase tracking-widest mb-4 opacity-50">Quick Links</h4>
            <div className="flex flex-col gap-2">
              {[
                { label: "About Us", path: "/about" },
                { label: "Products", path: "/products" },
                { label: "Gallery", path: "/gallery" },
                { label: "Contact", path: "/contact" },
              ].map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-sm opacity-70 hover:opacity-100 transition-opacity font-body"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="font-display font-bold text-sm uppercase tracking-widest mb-4 opacity-50">Products</h4>
            <div className="flex flex-col gap-2">
              {["Paddy Transplanters", "Drone Sprayers", "Submersible Pumps", "Solar Irrigation", "Automated Harvesters"].map((product) => (
                <span key={product} className="text-sm opacity-70 font-body">{product}</span>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-bold text-sm uppercase tracking-widest mb-4 opacity-50">Contact</h4>
            <div className="flex flex-col gap-3">
              <a href="tel:+919701524429" className="flex items-center gap-2 text-sm opacity-70 hover:opacity-100 transition-opacity">
                <Phone className="w-4 h-4" />
                +91 97015 24429
              </a>
              <a href="mailto:info@raloagrotech.com" className="flex items-center gap-2 text-sm opacity-70 hover:opacity-100 transition-opacity">
                <Mail className="w-4 h-4" />
                info@raloagrotech.com
              </a>
              <div className="flex items-start gap-2 text-sm opacity-70">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Miyapur, Hyderabad, Telangana 500049</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs opacity-50 font-body">© 2026 Ralo Agrotech Pvt. Ltd. All rights reserved.</p>
          <p className="text-xs opacity-50 font-body">Govt. Approved Vendor | MSME Registered</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
