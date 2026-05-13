import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { Plus, Search, Pencil, Trash2, X, Phone, Mail, Building2, Stethoscope } from "lucide-react";

const departments = ["Kardiologiya", "Nevrologiya", "Dermatologiya", "Ortopediya", "Umumiy amaliyot", "Diagnostika"];
const specialties = ["Kardiolog", "Nevrolog", "Dermatolog", "Ortoped", "Umumiy amaliyotchi", "Radiolog", "Laborant"];

type Doctor = {
  id: number;
  name: string;
  specialty: string;
  department: string;
  phone: string;
  email: string;
};

function DoctorModal({ doctor, onClose }: { doctor?: Doctor; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    name: doctor?.name ?? "",
    specialty: doctor?.specialty ?? "",
    department: doctor?.department ?? "",
    phone: doctor?.phone ?? "",
    email: doctor?.email ?? "",
  });

  const save = useMutation({
    mutationFn: async () => {
      if (doctor) {
        const res = await fetch(`/api/doctors/${doctor.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
          credentials: "include",
        });
        return res.json();
      } else {
        const res = await fetch("/api/doctors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
          credentials: "include",
        });
        return res.json();
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["doctors"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800">
            {doctor ? "Shifokorni tahrirlash" : "Yangi shifokor qo'shish"}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Ism Familiya</label>
            <input
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Dr. Ahmad Karimov"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Mutaxassislik</label>
              <select
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                value={form.specialty}
                onChange={e => setForm({ ...form, specialty: e.target.value })}
              >
                <option value="">Tanlang</option>
                {specialties.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Bo'lim</label>
              <select
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                value={form.department}
                onChange={e => setForm({ ...form, department: e.target.value })}
              >
                <option value="">Tanlang</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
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
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <input
              type="email"
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="shifokor@caretrack.uz"
            />
          </div>
        </div>

        <div className="flex gap-3 p-6 border-t border-slate-100">
          <button onClick={onClose} className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 font-medium">
            Bekor qilish
          </button>
          <button
            onClick={() => save.mutate()}
            disabled={save.isPending || !form.name || !form.specialty || !form.department}
            className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-60 transition-colors"
          >
            {save.isPending ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DoctorsPage() {
  const { data: session } = authClient.useSession();
  const userRole = (session?.user as any)?.role;
  const isAdmin = userRole === "admin";
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ open: boolean; doctor?: Doctor }>({ open: false });

  const { data, isLoading } = useQuery({
    queryKey: ["doctors", search],
    queryFn: async () => {
      const res = await fetch(`/api/doctors${search ? `?search=${search}` : ""}`, { credentials: "include" });
      return res.json();
    },
  });

  const deleteMut = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`/api/doctors/${id}`, { method: "DELETE", credentials: "include" });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["doctors"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Shifokorlar</h1>
          <p className="text-slate-500 text-sm mt-1">Barcha shifokorlar ro'yxati</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setModal({ open: true })}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-md shadow-blue-200"
          >
            <Plus className="w-4 h-4" />
            Qo'shish
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          placeholder="Ism, mutaxassislik yoki bo'lim bo'yicha qidirish..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(data?.doctors ?? []).map((doc: Doctor) => (
            <div key={doc.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                    {doc.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{doc.name}</p>
                    <p className="text-xs text-blue-600">{doc.specialty}</p>
                  </div>
                </div>
                {isAdmin && (
                  <div className="flex gap-1">
                    <button
                      onClick={() => setModal({ open: true, doctor: doc })}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { if (confirm("O'chirishni tasdiqlaysizmi?")) deleteMut.mutate(doc.id); }}
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>{doc.department}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{doc.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{doc.email}</span>
                </div>
              </div>
            </div>
          ))}

          {(data?.doctors ?? []).length === 0 && (
            <div className="col-span-full text-center py-16 text-slate-400">
              <Stethoscope className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Shifokor topilmadi</p>
            </div>
          )}
        </div>
      )}

      {modal.open && (
        <DoctorModal doctor={modal.doctor} onClose={() => setModal({ open: false })} />
      )}
    </div>
  );
}
