import { Redirect } from "wouter";
import { authClient } from "../lib/auth";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session) return <Redirect to="/sign-in" />;

  const userRole = (session.user as any).role;
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800">Ruxsat yo'q</h2>
          <p className="text-slate-500 mt-2">Bu sahifaga kirish huquqingiz yo'q.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
