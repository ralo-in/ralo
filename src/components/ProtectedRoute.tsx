import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2, ShieldAlert } from "lucide-react";
import { AdminRole, useAuth } from "@/contexts/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: AdminRole[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { user, admin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/administrator/signin" state={{ from: location.pathname }} replace />;
  }

  if (!admin) {
    return (
      <div className="min-h-screen pt-28 pb-20 container max-w-lg text-center">
        <ShieldAlert className="w-12 h-12 text-destructive mx-auto" />
        <h1 className="text-2xl font-display font-bold text-foreground mt-4">No administrator access</h1>
        <p className="text-muted-foreground font-body mt-2">
          This account is signed in but is not registered as a Ralo administrator.
        </p>
        <a href="/" className="inline-block mt-6 px-5 py-2.5 rounded-2xl bg-primary text-primary-foreground font-display font-semibold">
          Back to home
        </a>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(admin.role)) {
    return <Navigate to="/administrator/callbacks" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
