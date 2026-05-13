import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { authClient } from "../lib/auth";
import { ArrowLeft, Phone, Calendar, MapPin, UserRound, Plus, Pencil, Trash2, X, Stethoscope } from "lucide-react";
import { useState } from "react";

const severityColors: Record<string, string> = {
  low: "bg-green-100 text-green-700 border-green-200",
  medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
  high: "bg-orange-100 text-orange-700 border-orange-200",
  critical: "bg-red-100 text-red-700 border-red-200",
};
const severityLabels: Record<string, string> = {
  low: "Past",
  medium: "O'rta",
  high: "Yuqori",
  critical: "Kritik",
};

function DiagnosisModal({ patientId, diagnosis, onClose }: { patientId: number; diagnosis?: any; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    icdCode: diagnosis?.icdCode ?? "",
    description: diagnosis?.description ?? "",
    severity: diagnosis?.severity ?? "low",
    notes: diagnosis?.notes ?? "",
  });

  const save = useMutation({
    mutationFn: async () => {
      if (diagnosis) {
        const res = await fetch(`/api/diagnoses/${diagnosis.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
          credentials: "include",
        });
        return res.json();
      } else {
        const res = await fetch("/api/diagnoses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, patientId }),
          credentials: "include",
        });
        return res.json();
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["patient", patientId] });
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
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Og'irlik darajasi</label>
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
              placeholder="Qo'shimcha izohlar..."
            />
          </div>
        </div>

        <div className="flex gap-3 p-6 border-t border-slate-100">
          <button onClick={onClose} className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 font-medium">
            Bekor qilish
          </button>
          <button
            onClick={() => save.mutate()}
            disabled={save.isPending || !form.icdCode || !form.description}
            className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-60 transition-colors"
          >
            {save.isPending ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PatientProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: session } = authClient.useSession();
  const userRole = (session?.user as any)?.role;
  const isAdmin = userRole === "admin";
  const canEdit = ["admin", "clinician"].includes(userRole);
  const qc = useQueryClient();
  const [diagModal, setDiagModal] = useState<{ open: boolean; diagnosis?: any }>({ open: false });

  const { data, isLoading } = useQuery({
    queryKey: ["patient", parseInt(id)],
    queryFn: async () => {
      const res = await fetch(`/api/patients/${id}`, { credentials: "include" });
      return res.json();
    },
  });

  const deleteDiag = useMutation({
    mutationFn: async (diagId: number) => {
      await fetch(`/api/diagnoses/${diagId}`, { method: "DELETE", credentials: "include" });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["patient", parseInt(id)] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>;
  }

  const patient = data?.patient;
  const diagnoses = data?.diagnoses ?? [];

  if (!patient) return <div className="text-center text-slate-500 py-16">Bemor topilmadi</div>;

  const getAge = (dob: string) => {
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  };

  return (
    <div>
      <Link href="/patients">
        <a className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Bemorlar ro'yxati
        </a>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient info */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                {patient.name[0]}
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">{patient.name}</h1>
                <p className="text-sm text-slate-500">{patient.gender}</p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>{patient.dateOfBirth} ({getAge(patient.dateOfBirth)} yosh)</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>{patient.phone}</span>
              </div>
              {patient.address && (
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>{patient.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Doctor info */}
          {patient.doctorName && (
            <div className="bg-blue-50 rounded-xl border border-blue-100 p-5">
              <div className="flex items-center gap-2 mb-3">
                <UserRound className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-semibold text-blue-800">Biriktirilgan shifokor</h3>
              </div>
              <p className="font-semibold text-slate-800">{patient.doctorName}</p>
              {patient.doctorSpecialty && <p className="text-sm text-blue-600">{patient.doctorSpecialty}</p>}
              {patient.doctorDepartment && <p className="text-xs text-slate-500 mt-1">{patient.doctorDepartment}</p>}
              {patient.doctorPhone && (
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                  <Phone className="w-3 h-3" />{patient.doctorPhone}
                </p>
              )}
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
            <p className="text-xs text-slate-400">Jami tashxislar</p>
            <p className="text-3xl font-bold text-slate-800">{diagnoses.length}</p>
          </div>
        </div>

        {/* Diagnoses */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-blue-600" />
                <h2 className="font-semibold text-slate-800">Kasallik/Tashxis tarixi</h2>
              </div>
              {canEdit && (
                <button
                  onClick={() => setDiagModal({ open: true })}
                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-2 rounded-lg font-medium transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Tashxis qo'shish
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-50">
              {diagnoses.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                  <Stethoscope className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p>Hali tashxis yo'q</p>
                </div>
              )}
              {diagnoses.map((d: any) => (
                <div key={d.id} className="p-5 hover:bg-blue-50/30 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-blue-600 text-sm bg-blue-50 px-2 py-0.5 rounded">
                          {d.icdCode}
                        </span>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${severityColors[d.severity]}`}>
                          {severityLabels[d.severity]}
                        </span>
                      </div>
                      <p className="font-medium text-slate-800 mt-2">{d.description}</p>
                      {d.notes && <p className="text-sm text-slate-500 mt-1">{d.notes}</p>}
                      <p className="text-xs text-slate-400 mt-2">
                        {new Date(d.createdAt).toLocaleDateString("uz-UZ")}
                      </p>
                    </div>
                    {canEdit && (
                      <div className="flex gap-1 flex-shrink-0">
                        <button
                          onClick={() => setDiagModal({ open: true, diagnosis: d })}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => { if (confirm("O'chirishni tasdiqlaysizmi?")) deleteDiag.mutate(d.id); }}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {diagModal.open && (
        <DiagnosisModal
          patientId={parseInt(id)}
          diagnosis={diagModal.diagnosis}
          onClose={() => setDiagModal({ open: false })}
        />
      )}
    </div>
  );
}
