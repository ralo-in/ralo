import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { routeRobots } from "@/lib/seo";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProtectedRoute from "@/components/ProtectedRoute";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index.tsx";
import About from "./pages/About.tsx";
import Products from "./pages/Products.tsx";
import ProductDetails from "./pages/ProductDetails.tsx";
import Gallery from "./pages/Gallery.tsx";
import Contact from "./pages/Contact.tsx";
import NotFound from "./pages/NotFound.tsx";
import AdminLogin from "./pages/admin/AdminLogin.tsx";
import AdminProducts from "./pages/admin/AdminProducts.tsx";
import AdminCallbacks from "./pages/admin/AdminCallbacks.tsx";
import AdminDashboard from "./pages/admin/AdminDashboard.tsx";
import AdminTeam from "./pages/admin/AdminTeam.tsx";
import AdminBanners from "./pages/admin/AdminBanners.tsx";

const LEGACY_PANEL_URL = "https://origin.raloagrogenetics.com/adminpanel/admin/login.php";

const LegacyPanelRedirect = () => {
  window.location.replace(LEGACY_PANEL_URL);
  return null;
};

const queryClient = new QueryClient();

function RouteIndexing() {
  const { pathname } = useLocation();
  return <Helmet><meta name="robots" content={routeRobots(pathname)} /></Helmet>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <RouteIndexing />
        <AuthProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/administrator/signin" element={<AdminLogin />} />
            <Route path="/administrator/login" element={<Navigate to="/administrator/signin" replace />} />

            <Route
              path="/administrator"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/administrator/team"
              element={
                <ProtectedRoute allowedRoles={["product_administrator"]}>
                  <AdminTeam />
                </ProtectedRoute>
              }
            />
            <Route
              path="/administrator/products"
              element={
                <ProtectedRoute allowedRoles={["product_administrator"]}>
                  <AdminProducts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/administrator/banners"
              element={
                <ProtectedRoute allowedRoles={["product_administrator"]}>
                  <AdminBanners />
                </ProtectedRoute>
              }
            />
            <Route
              path="/administrator/callbacks"
              element={
                <ProtectedRoute allowedRoles={["product_administrator", "callback_administrator"]}>
                  <AdminCallbacks />
                </ProtectedRoute>
              }
            />
            <Route path="/admin" element={<Navigate to="/administrator" replace />} />
            <Route path="/admin/login" element={<Navigate to="/administrator/signin" replace />} />
            <Route path="/admin/team" element={<Navigate to="/administrator/team" replace />} />
            <Route path="/admin/products" element={<Navigate to="/administrator/products" replace />} />
            <Route path="/admin/callbacks" element={<Navigate to="/administrator/callbacks" replace />} />
            <Route path="/adminpanel" element={<LegacyPanelRedirect />} />
            <Route path="/adminpanel/*" element={<LegacyPanelRedirect />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
