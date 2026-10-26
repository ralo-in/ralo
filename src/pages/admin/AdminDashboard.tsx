import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Package, PhoneCall } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const AdminDashboard = () => {
  const { admin } = useAuth();
  const isAdmin = admin?.role === "product_administrator";
  const [stats, setStats] = useState({ products: 0, callbacks: 0, pending: 0, team: 0 });

  useEffect(() => {
    (async () => {
      const [products, callbacks, pending, team] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("contacts").select("id", { count: "exact", head: true }),
        supabase.from("contacts").select("id", { count: "exact", head: true }).eq("is_answered", false),
        supabase.from("administrators").select("id", { count: "exact", head: true }),
      ]);
      setStats({
        products: products.count ?? 0,
        callbacks: callbacks.count ?? 0,
        pending: pending.count ?? 0,
        team: team.count ?? 0,
      });
    })();
  }, []);

  const cards = [
    {
      icon: Package,
      title: "Products Management",
      desc: "View, add, edit, and delete products from your catalogue. Manage images, pricing and product status.",
      cta: "Manage Products",
      to: "/administrator/products",
      show: isAdmin,
    },
    {
      icon: PhoneCall,
      title: "Callback Requests",
      desc: "Review every callback and enquiry from the website, add private notes and mark them as responded.",
      cta: "View Callbacks",
      to: "/administrator/callbacks",
      show: true,
    },
    {
      icon: BarChart3,
      title: "Administrator & Staff Team",
      desc: "Create Administrator and Staff accounts, update their details and control who can access which dashboard.",
      cta: "Open Team",
      to: "/administrator/team",
      show: isAdmin,
    },
  ].filter((c) => c.show);

  const tiles = [
    { label: "Products", value: stats.products },
    { label: "Total callbacks", value: stats.callbacks },
    { label: "Awaiting reply", value: stats.pending },
    { label: "Team members", value: stats.team },
  ];

  return (
    <AdminLayout
      title="Welcome to Administrator Portal"
      subtitle="Manage products, callbacks and team members from one centralised dashboard"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {tiles.map((t) => (
          <div key={t.label} className="bg-card rounded-3xl border border-border p-5 shadow-card">
            <p className="text-3xl font-display font-bold text-primary">{t.value}</p>
            <p className="text-sm text-muted-foreground font-body mt-1">{t.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
        {cards.map((c) => (
          <div key={c.title} className="bg-card rounded-3xl border border-border p-6 shadow-card flex flex-col">
            <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center">
              <c.icon className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-lg font-display font-bold text-foreground mt-4">{c.title}</h2>
            <p className="text-sm text-muted-foreground font-body mt-2 flex-1">{c.desc}</p>
            <Link
              to={c.to}
              className="inline-flex items-center gap-2 mt-5 px-4 py-2.5 rounded-2xl bg-primary text-primary-foreground text-sm font-display font-semibold btn-mechanical self-start"
            >
              {c.cta}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
