import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Users, UserRound, Stethoscope, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { authClient } from "../lib/auth";

const severityColors: Record<string, string> = {
  low: "bg-green-100 text-green-700",
  medium: "bg-yellow-100 text-yellow-700",
  high: "bg-orange-100 text-orange-700",
  critical: "bg-red-100 text-red-700",
};

const severityLabels: Record<string, string> = {
  low: "Past",
  medium: "O'rta",
  high: "Yuqori",
  critical: "Kritik",
};

export function DashboardPage() {
  const { data: session } = authClient.useSession();
  const userRole = (session?.user as any)?.role || "receptionist";

  const { data, isLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const res = await api.api.stats.$get();
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  const stats = [
    { label: "Shifokorlar", value: data?.doctorCount ?? 0, icon: UserRound, color: "bg-blue-500", show: ["admin", "receptionist"] },
    { label: "Bemorlar", value: data?.patientCount ?? 0, icon: Users, color: "bg-cyan-500", show: ["admin", "clinician", "receptionist"] },
    { label: "Tashxislar", value: data?.diagnosisCount ?? 0, icon: Stethoscope, color: "bg-indigo-500", show: ["admin", "clinician"] },
  ].filter(s => s.show.includes(userRole));

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Boshqaruv paneli</h1>
        <p className="text-slate-500 text-sm mt-1">CareTrack Clinic — tibbiy yozuvlar tizimi</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-center gap-4">
              <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
                <p className="text-sm text-slate-500">{stat.label}</p>
              </div>
            </div>
          );
        })}
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 flex items-center gap-4 text-white">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-3xl font-bold">Faol</p>
            <p className="text-sm text-blue-100">Tizim holati</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent patients */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-slate-800">So'nggi bemorlar</h2>
            <Link href="/patients">
              <a className="text-sm text-blue-600 hover:underline">Barchasi</a>
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.recentPatients ?? []).length === 0 && (
              <p className="text-slate-400 text-sm">Hali bemor yo'q</p>
            )}
            {(data?.recentPatients ?? []).map((p: any) => (
              <Link key={p.id} href={`/patients/${p.id}`}>
                <a className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 transition-colors">
                  <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm">
                    {p.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.gender} · {p.phone}</p>
                  </div>
                </a>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent diagnoses */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-slate-800">So'nggi tashxislar</h2>
            <Link href="/diagnoses">
              <a className="text-sm text-blue-600 hover:underline">Barchasi</a>
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.recentDiagnoses ?? []).length === 0 && (
              <p className="text-slate-400 text-sm">Hali tashxis yo'q</p>
            )}
            {(data?.recentDiagnoses ?? []).map((d: any) => (
              <div key={d.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-blue-50 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-blue-600">{d.icdCode}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${severityColors[d.severity]}`}>
                      {severityLabels[d.severity]}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 mt-0.5">{d.description}</p>
                  <p className="text-xs text-slate-500">{d.patientName}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
