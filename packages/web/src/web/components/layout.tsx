import { Link, useLocation } from "wouter";
import { authClient } from "../lib/auth";
import {
  LayoutDashboard,
  UserRound,
  Users,
  Stethoscope,
  LogOut,
  Menu,
  X,
  HeartPulse,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { path: "/dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard, roles: ["admin", "clinician", "receptionist"] },
  { path: "/doctors", label: "Shifokorlar", icon: UserRound, roles: ["admin", "receptionist"] },
  { path: "/patients", label: "Bemorlar", icon: Users, roles: ["admin", "clinician", "receptionist"] },
  { path: "/diagnoses", label: "Tashxislar", icon: Stethoscope, roles: ["admin", "clinician"] },
  { path: "/admin/users", label: "Foydalanuvchilar", icon: ShieldCheck, roles: ["admin"] },
];

const roleLabels: Record<string, string> = {
  admin: "Administrator",
  clinician: "Klinitsist",
  receptionist: "Qabulxona",
};

export function Layout({ children }: { children: React.ReactNode }) {
  const { data: session } = authClient.useSession();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const userRole = (session?.user as any)?.role || "receptionist";

  const handleSignOut = async () => {
    await authClient.signOut();
    window.location.href = "/sign-in";
  };

  const filteredNav = navItems.filter((item) => item.roles.includes(userRole));

  return (
    <div className="min-h-screen flex bg-[#F0F7FF]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 bg-[#1E3A5F] flex flex-col transform transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 lg:static lg:flex`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
          <div className="w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center">
            <HeartPulse className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-lg leading-none">CareTrack</span>
            <p className="text-blue-300 text-xs">Clinic</p>
          </div>
          <button
            className="ml-auto lg:hidden text-white/60 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {filteredNav.map((item) => {
            const Icon = item.icon;
            const active = location === item.path || location.startsWith(item.path + "/");
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-blue-500 text-white"
                    : "text-blue-100/70 hover:bg-white/10 hover:text-white"
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-4.5 h-4.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-3 py-2 mb-1">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold">
              {session?.user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{session?.user?.name}</p>
              <p className="text-blue-300 text-xs">{roleLabels[userRole]}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-red-300 hover:bg-red-500/20 hover:text-red-200 rounded-lg text-sm transition-all"
          >
            <LogOut className="w-4 h-4" />
            Chiqish
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-100 px-4 lg:px-8 py-3 flex items-center gap-4">
          <button
            className="lg:hidden text-slate-500 hover:text-slate-700"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <span className="text-sm text-slate-500">
            {new Date().toLocaleDateString("uz-UZ", { year: "numeric", month: "long", day: "numeric" })}
          </span>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
