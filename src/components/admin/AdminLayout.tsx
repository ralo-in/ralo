import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PhoneCall,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

const AdminLayout = ({ title, subtitle, children }: AdminLayoutProps) => {
  const { admin, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const isAdmin = admin?.role === "product_admin";

  const links = [
    { label: "Dashboard", path: "/admin", icon: LayoutDashboard, show: true },
    { label: "Products", path: "/admin/products", icon: Package, show: isAdmin },
    { label: "Callbacks", path: "/admin/callbacks", icon: PhoneCall, show: true },
    { label: "Admin & Staff", path: "/admin/team", icon: Users, show: isAdmin },
    { label: "Analytics", path: "/admin/analytics", icon: BarChart3, show: true },
    { label: "Settings", path: "/admin/settings", icon: Settings, show: true },
  ].filter((l) => l.show);

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const nav = (
    <nav className="flex flex-col gap-1">
      {links.map((link) => {
        const active = location.pathname === link.path;
        return (
          <Link
            key={link.path}
            to={link.path}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-display font-semibold transition-colors ${
              active
                ? "bg-primary text-primary-foreground shadow-card"
                : "text-foreground hover:bg-secondary/40"
            }`}
          >
            <link.icon className="w-4 h-4" />
            {link.label}
          </Link>
        );
      })}
      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-display font-semibold text-destructive hover:bg-destructive/10 transition-colors mt-2"
      >
        <LogOut className="w-4 h-4" />
        Logout
      </button>
    </nav>
  );

  return (
    <div className="min-h-screen bg-muted/40 pt-16 md:pt-20">
      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 min-h-[calc(100vh-5rem)] bg-card border-r border-border p-5 sticky top-20">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-2xl bg-primary/10 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-foreground">Admin Portal</span>
          </div>
          {nav}
          {admin && (
            <div className="mt-auto pt-6">
              <div className="rounded-2xl bg-secondary/40 p-4">
                <p className="font-display font-semibold text-sm text-foreground">{admin.fullName}</p>
                <p className="text-xs text-muted-foreground font-body truncate">{admin.email}</p>
                <span className="inline-block mt-2 text-xs font-display font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                  {isAdmin ? "Admin" : "Staff"}
                </span>
              </div>
            </div>
          )}
        </aside>

        {/* Mobile drawer */}
        {open && (
          <div className="lg:hidden fixed inset-0 z-40 bg-foreground/40" onClick={() => setOpen(false)}>
            <div
              className="absolute left-0 top-0 bottom-0 w-72 bg-card p-5 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <span className="font-display font-bold text-foreground">Admin Portal</span>
                <button onClick={() => setOpen(false)} className="p-2 rounded-2xl hover:bg-muted">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {nav}
            </div>
          </div>
        )}

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-8">
          <div className="flex items-start gap-3">
            <button
              onClick={() => setOpen(true)}
              className="lg:hidden p-2 rounded-2xl bg-card border border-border"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">{title}</h1>
              {subtitle && <p className="text-muted-foreground font-body mt-1">{subtitle}</p>}
            </div>
          </div>
          <div className="mt-8">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
