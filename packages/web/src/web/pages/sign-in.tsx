import { useState } from "react";
import { useLocation } from "wouter";
import { authClient } from "../lib/auth";
import { HeartPulse, Eye, EyeOff } from "lucide-react";

export function SignInPage() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authClient.signIn.email({ email, password });
      if (res.error) {
        setError("Email yoki parol noto'g'ri");
      } else {
        window.location.href = "/dashboard";
      }
    } catch {
      setError("Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-[#1E3A5F]">
      {/* Wave backgrounds */}
      <div className="absolute inset-0 pointer-events-none">
        <svg viewBox="0 0 1440 900" className="absolute bottom-0 w-full" preserveAspectRatio="none">
          <path fill="#2563EB" fillOpacity="0.4" d="M0,640L80,618.7C160,597,320,555,480,549.3C640,544,800,576,960,570.7C1120,565,1280,523,1360,501.3L1440,480L1440,900L1360,900C1280,900,1120,900,960,900C800,900,640,900,480,900C320,900,160,900,80,900L0,900Z"/>
        </svg>
        <svg viewBox="0 0 1440 900" className="absolute bottom-0 w-full" preserveAspectRatio="none">
          <path fill="#3B82F6" fillOpacity="0.3" d="M0,720L80,704C160,688,320,656,480,650.7C640,645,800,667,960,672C1120,677,1280,667,1360,661.3L1440,656L1440,900L1360,900C1280,900,1120,900,960,900C800,900,640,900,480,900C320,900,160,900,80,900L0,900Z"/>
        </svg>
        <svg viewBox="0 0 1440 900" className="absolute bottom-0 w-full" preserveAspectRatio="none">
          <path fill="#60A5FA" fillOpacity="0.2" d="M0,800L80,789.3C160,779,320,757,480,757.3C640,757,800,779,960,784C1120,789,1280,779,1360,773.3L1440,768L1440,900L1360,900C1280,900,1120,900,960,900C800,900,640,900,480,900C320,900,160,900,80,900L0,900Z"/>
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-md px-4">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center mb-3 shadow-lg shadow-blue-200">
              <HeartPulse className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">CareTrack Clinic</h1>
            <p className="text-slate-500 text-sm mt-1">Tizimga kirish</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-800 placeholder-slate-400"
                placeholder="email@caretrack.uz"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Parol</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-800 placeholder-slate-400 pr-12"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg border border-red-100">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-60 shadow-md shadow-blue-200"
            >
              {loading ? "Kirish..." : "Kirish"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-500">
              Hisobingiz yo'qmi?{" "}
              <a href="/sign-up" className="text-blue-600 font-medium hover:underline">
                Ro'yxatdan o'tish
              </a>
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-xs text-center text-slate-400 mb-3">Demo hisoblar:</p>
            <div className="grid grid-cols-3 gap-2 text-xs text-center text-slate-500">
              <div className="bg-slate-50 rounded-lg p-2">
                <p className="font-semibold text-slate-700">Admin</p>
                <p>admin@care.uz</p>
                <p>CareAdmin@2024</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-2">
                <p className="font-semibold text-slate-700">Klinitsist</p>
                <p>doctor@care.uz</p>
                <p>CareDoctor@2024</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-2">
                <p className="font-semibold text-slate-700">Qabulxona</p>
                <p>recept@care.uz</p>
                <p>CareRecept@2024</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
