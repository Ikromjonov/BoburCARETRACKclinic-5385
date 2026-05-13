import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";

const roleColors: Record<string, string> = {
  admin: "bg-purple-100 text-purple-700",
  clinician: "bg-blue-100 text-blue-700",
  receptionist: "bg-green-100 text-green-700",
};
const roleLabels: Record<string, string> = {
  admin: "Administrator",
  clinician: "Klinitsist",
  receptionist: "Qabulxona",
};

export function AdminUsersPage() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const res = await fetch("/api/users", { credentials: "include" });
      return res.json();
    },
  });

  const updateRole = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => {
      const res = await fetch(`/api/users/${id}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
        credentials: "include",
      });
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Foydalanuvchilar boshqaruvi</h1>
        <p className="text-slate-500 text-sm mt-1">Tizim foydalanuvchilarining rollarini boshqaring</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4">Foydalanuvchi</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4">Email</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4">Joriy rol</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4">Rolni o'zgartirish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(data?.users ?? []).map((u: any) => (
                <tr key={u.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-600">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-800">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${roleColors[u.role] || "bg-slate-100 text-slate-600"}`}>
                      {roleLabels[u.role] || u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      value={u.role}
                      onChange={e => updateRole.mutate({ id: u.id, role: e.target.value })}
                    >
                      <option value="admin">Administrator</option>
                      <option value="clinician">Klinitsist</option>
                      <option value="receptionist">Qabulxona</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(data?.users ?? []).length === 0 && (
            <div className="text-center py-16 text-slate-400">
              <ShieldCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Foydalanuvchi topilmadi</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
