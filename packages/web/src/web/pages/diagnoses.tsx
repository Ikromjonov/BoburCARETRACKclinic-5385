import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authClient } from "../lib/auth";
import { Link } from "wouter";
import { Search, Stethoscope, Pencil, Trash2, X, Plus } from "lucide-react";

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

function DiagnosisModal({ diagnosis, onClose }: { diagnosis?: any; onClose: () => void }) {
  const qc = useQueryClient();
  const { data: patientsData } = useQuery({
    queryKey: ["patients-list"],
    queryFn: async () => {
      const res = await fetch("/api/patients", { credentials: "include" });
      return res.json();
    },
  });

  const [form, setForm] = useState({
    icdCode: diagnosis?.icdCode ?? "",
    description: diagnosis?.description ?? "",
    severity: diagnosis?.severity ?? "low",
    notes: diagnosis?.notes ?? "",
    patientId: diagnosis?.patientId ?? "",
  });

  const save = useMutation({
    mutationFn: async () => {
      const body = { ...form, patientId: parseInt(form.patientId) };
      if (diagnosis) {
        const res = await fetch(`/api/diagnoses/${diagnosis.id}`, {
          method: "PUT", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body), credentials: "include",
        });
        return res.json();
      } else {
        const res = await fetch("/api/diagnoses", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body), credentials: "include",
        });
        return res.json();
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["diagnoses"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800">
            {diagnosis ? "Tashxisni tahrirlash" : "Yangi tashxis qo'shish"}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Bemor</label>
            <select
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              value={form.patientId}
              onChange={e => setForm({ ...form, patientId: e.target.value })}
            >
              <option value="">Bemor tanlang</option>
              {(patientsData?.patients ?? []).map((p: any) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">ICD Kodi</label>
              <input
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                value={form.icdCode}
                onChange={e => setForm({ ...form, icdCode: e.target.value })}
                placeholder="A00.0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Og'irlik</label>
              <select
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                value={form.severity}
                onChange={e => setForm({ ...form, severity: e.target.value })}
              >
                <option value="low">Past</option>
                <option value="medium">O'rta</option>
                <option value="high">Yuqori</option>
                <option value="critical">Kritik</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Tavsif</label>
            <input
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Kasallik tavsifi..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Izohlar</label>
            <textarea
              rows={3}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        </div>

        <div className="flex gap-3 p-6 border-t border-slate-100">
          <button onClick={onClose} className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 font-medium">
            Bekor qilish
          </button>
          <button
            onClick={() => save.mutate()}
            disabled={save.isPending || !form.icdCode || !form.description || !form.patientId}
            className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-60 transition-colors"
          >
            {save.isPending ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DiagnosesPage() {
  const { data: session } = authClient.useSession();
  const userRole = (session?.user as any)?.role;
  const isAdmin = userRole === "admin";
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ open: boolean; diagnosis?: any }>({ open: false });

  const { data, isLoading } = useQuery({
    queryKey: ["diagnoses", search],
    queryFn: async () => {
      const res = await fetch(`/api/diagnoses${search ? `?search=${search}` : ""}`, { credentials: "include" });
      return res.json();
    },
  });

  const deleteMut = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`/api/diagnoses/${id}`, { method: "DELETE", credentials: "include" });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["diagnoses"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Kasallik / Tashxislar</h1>
          <p className="text-slate-500 text-sm mt-1">Barcha tashxislar ro'yxati</p>
        </div>
        <button
          onClick={() => setModal({ open: true })}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-md shadow-blue-200"
        >
          <Plus className="w-4 h-4" />
          Tashxis qo'shish
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          placeholder="ICD kodi yoki tavsif bo'yicha qidirish..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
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
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4">ICD Kodi</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4">Tavsif</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4">Og'irlik</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4 hidden md:table-cell">Bemor</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(data?.diagnoses ?? []).map((d: any) => (
                <tr key={d.id} className="hover:bg-blue-50/40 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-mono font-bold text-blue-600 text-sm">{d.icdCode}</span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-800 font-medium">{d.description}</p>
                    {d.notes && <p className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">{d.notes}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${severityColors[d.severity]}`}>
                      {severityLabels[d.severity]}
                    </span>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell">
                    {d.patientId ? (
                      <Link href={`/patients/${d.patientId}`}>
                        <a className="text-sm text-blue-600 hover:underline">{d.patientName}</a>
                      </Link>
                    ) : "—"}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setModal({ open: true, diagnosis: d })}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      {isAdmin && (
                        <button
                          onClick={() => { if (confirm("O'chirishni tasdiqlaysizmi?")) deleteMut.mutate(d.id); }}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(data?.diagnoses ?? []).length === 0 && (
            <div className="text-center py-16 text-slate-400">
              <Stethoscope className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Tashxis topilmadi</p>
            </div>
          )}
        </div>
      )}

      {modal.open && (
        <DiagnosisModal diagnosis={modal.diagnosis} onClose={() => setModal({ open: false })} />
      )}
    </div>
  );
}
