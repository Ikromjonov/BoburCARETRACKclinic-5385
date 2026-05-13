import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authClient } from "../lib/auth";
import { Link } from "wouter";
import { Plus, Search, Pencil, Trash2, X, Users, Phone, Calendar } from "lucide-react";

type Patient = {
  id: number;
  name: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  address?: string;
  doctorId?: number;
  doctorName?: string;
};

function PatientModal({ patient, onClose }: { patient?: Patient; onClose: () => void }) {
  const qc = useQueryClient();
  const { data: doctorsData } = useQuery({
    queryKey: ["doctors-list"],
    queryFn: async () => {
      const res = await fetch("/api/doctors", { credentials: "include" });
      return res.json();
    },
  });

  const [form, setForm] = useState({
    name: patient?.name ?? "",
    dateOfBirth: patient?.dateOfBirth ?? "",
    gender: patient?.gender ?? "Erkak",
    phone: patient?.phone ?? "",
    address: patient?.address ?? "",
    doctorId: patient?.doctorId ?? "",
  });

  const save = useMutation({
    mutationFn: async () => {
      const body = { ...form, doctorId: form.doctorId ? parseInt(form.doctorId as string) : null };
      if (patient) {
        const res = await fetch(`/api/patients/${patient.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          credentials: "include",
        });
        return res.json();
      } else {
        const res = await fetch("/api/patients", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          credentials: "include",
        });
        return res.json();
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["patients"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800">
            {patient ? "Bemorni tahrirlash" : "Yangi bemor qo'shish"}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Ism Familiya</label>
            <input
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Bekzod Rahimov"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Tug'ilgan sana</label>
              <input
                type="date"
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.dateOfBirth}
                onChange={e => setForm({ ...form, dateOfBirth: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Jinsi</label>
              <select
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                value={form.gender}
                onChange={e => setForm({ ...form, gender: e.target.value })}
              >
                <option>Erkak</option>
                <option>Ayol</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Telefon</label>
            <input
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              placeholder="+998 90 123 45 67"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Manzil</label>
            <input
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
              placeholder="Toshkent shahri, Chilonzor tumani"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Biriktirilgan shifokor</label>
            <select
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              value={form.doctorId}
              onChange={e => setForm({ ...form, doctorId: e.target.value })}
            >
              <option value="">Shifokor tanlanmagan</option>
              {(doctorsData?.doctors ?? []).map((d: any) => (
                <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-3 p-6 border-t border-slate-100">
          <button onClick={onClose} className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 font-medium">
            Bekor qilish
          </button>
          <button
            onClick={() => save.mutate()}
            disabled={save.isPending || !form.name || !form.phone}
            className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-60 transition-colors"
          >
            {save.isPending ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PatientsPage() {
  const { data: session } = authClient.useSession();
  const userRole = (session?.user as any)?.role;
  const isAdmin = userRole === "admin";
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ open: boolean; patient?: Patient }>({ open: false });

  const { data, isLoading } = useQuery({
    queryKey: ["patients", search],
    queryFn: async () => {
      const res = await fetch(`/api/patients${search ? `?search=${search}` : ""}`, { credentials: "include" });
      return res.json();
    },
  });

  const deleteMut = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`/api/patients/${id}`, { method: "DELETE", credentials: "include" });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["patients"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  const getAge = (dob: string) => {
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Bemorlar</h1>
          <p className="text-slate-500 text-sm mt-1">Barcha bemorlar ro'yxati</p>
        </div>
        <button
          onClick={() => setModal({ open: true })}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-md shadow-blue-200"
        >
          <Plus className="w-4 h-4" />
          Ro'yxatga olish
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          placeholder="Ism yoki telefon bo'yicha qidirish..."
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
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4">Bemor</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4 hidden sm:table-cell">Yosh / Jinsi</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4 hidden md:table-cell">Telefon</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4 hidden lg:table-cell">Shifokor</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-4">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(data?.patients ?? []).map((p: Patient) => (
                <tr key={p.id} className="hover:bg-blue-50/40 transition-colors">
                  <td className="px-6 py-4">
                    <Link href={`/patients/${p.id}`}>
                      <a className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-cyan-100 rounded-full flex items-center justify-center text-cyan-700 font-bold text-sm flex-shrink-0">
                          {p.name[0]}
                        </div>
                        <span className="font-medium text-slate-800 hover:text-blue-600">{p.name}</span>
                      </a>
                    </Link>
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {p.dateOfBirth ? `${getAge(p.dateOfBirth)} yosh` : "—"} · {p.gender}
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell">
                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {p.phone}
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell">
                    <span className="text-sm text-slate-600">{p.doctorName || "—"}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <Link href={`/patients/${p.id}`}>
                        <a className="px-3 py-1.5 text-xs bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 font-medium">Ko'rish</a>
                      </Link>
                      {isAdmin && (
                        <>
                          <button
                            onClick={() => setModal({ open: true, patient: p })}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => { if (confirm("O'chirishni tasdiqlaysizmi?")) deleteMut.mutate(p.id); }}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(data?.patients ?? []).length === 0 && (
            <div className="text-center py-16 text-slate-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Bemor topilmadi</p>
            </div>
          )}
        </div>
      )}

      {modal.open && (
        <PatientModal patient={modal.patient} onClose={() => setModal({ open: false })} />
      )}
    </div>
  );
}
