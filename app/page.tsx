"use client";
import { useState } from "react";
import { motion } from "framer-motion"; // Animasi ala Finwise
import {
  Calendar,
  MapPin,
  User,
  CheckCircle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import Navbar from "../components/Navbar";

export default function LandingPage() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    domicile: "",
    attendees: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(
        "http://localhost:5500/api/participants/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      if (res.ok) alert("Pendaftaran Berhasil!");
    } catch (err) {
      alert("Gagal koneksi server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden selection:bg-accent selection:text-background">
      <Navbar />

      {/* Background Gradients & Grid (Efek Modern) */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-grid-pattern opacity-20"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/40 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[120px] translate-y-1/3 -translate-x-1/3"></div>
      </div>

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20 grid lg:grid-cols-2 gap-16 items-center">
        {/* --- LEFT SIDE: TYPOGRAPHY & INFO --- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-8"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-semibold tracking-wider uppercase">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
            </span>
            Kajian Eksklusif 1447 H
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl font-bold leading-tight tracking-tight">
            Menyambut <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-[#fff5cc]">
              Ramadhan
            </span>
          </h1>

          <p className="text-lg text-white/60 max-w-lg leading-relaxed">
            Silaturahmi & Persiapan bekal ilmu bersama{" "}
            <strong>Buya Muhammad Elvi Syam, LC.MA</strong>. Mari siapkan hati
            menyambut bulan suci.
          </p>

          {/* Info Grid (Bento Style) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoCard
              icon={<Calendar className="text-accent" />}
              title="Ahad, 1 Feb 2026"
              desc="08.00 - Selesai"
            />
            <InfoCard
              icon={<MapPin className="text-accent" />}
              title="Hotel Axana"
              desc="Padang, Sumatera Barat"
            />
          </div>

          {/* Benefits List */}
          <div className="pt-4 border-t border-white/10">
            <h3 className="text-sm font-semibold text-white/80 mb-3 uppercase tracking-wider">
              Fasilitas Peserta
            </h3>
            <ul className="space-y-2">
              {[
                "Transportasi PP (Pyk, Bkt, Slk)",
                "Buku Risalah Puasa Nabi",
                "Snack & Makan Siang",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 text-sm text-white/70"
                >
                  <CheckCircle size={16} className="text-primary-light" />{" "}
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        {/* --- RIGHT SIDE: GLASS FORM --- */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          {/* Form Container with Glass Effect */}
          <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-3xl pointer-events-none"></div>

            <h2 className="text-2xl font-bold mb-1">Formulir Pendaftaran</h2>
            <p className="text-sm text-white/50 mb-6">
              Isi data diri Anda untuk reservasi kursi.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
              <InputGroup
                label="Nama Lengkap"
                placeholder="Sesuai KTP"
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <InputGroup
                label="No WhatsApp"
                placeholder="62812xxxx"
                type="tel"
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />

              <InputGroup
                label="Domisili"
                placeholder="Kota/Kabupaten"
                onChange={(e) => setForm({ ...form, domicile: e.target.value })}
              />

              {/* Custom Radio Group */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-white/70 uppercase tracking-wide">
                  Datang Bersama
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {["1 Orang", "2 Orang", "3 Orang", "Max 4 Orang"].map(
                    (opt) => (
                      <label
                        key={opt}
                        className={`cursor-pointer border rounded-xl p-3 text-sm transition-all text-center
                      ${
                        form.attendees === opt
                          ? "bg-accent text-background border-accent font-bold"
                          : "bg-white/5 border-white/10 hover:bg-white/10 text-white/80"
                      }`}
                      >
                        <input
                          type="radio"
                          name="attendees"
                          value={opt}
                          className="hidden"
                          onChange={(e) =>
                            setForm({ ...form, attendees: e.target.value })
                          }
                        />
                        {opt}
                      </label>
                    ),
                  )}
                </div>
              </div>

              <button
                disabled={loading}
                className="w-full bg-gradient-to-r from-accent to-[#eac655] hover:brightness-110 text-background font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-4 shadow-[0_0_20px_rgba(212,175,55,0.3)]"
              >
                {loading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <>
                    Daftar Sekarang <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

// --- SUB COMPONENTS (Untuk kerapihan kode) ---

function InfoCard({
  icon,
  title,
  desc,
}: {
  icon: any;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
      <div className="p-2 bg-background rounded-lg border border-white/10">
        {icon}
      </div>
      <div>
        <h4 className="font-semibold text-white">{title}</h4>
        <p className="text-sm text-white/50">{desc}</p>
      </div>
    </div>
  );
}

function InputGroup({ label, type = "text", placeholder, onChange }: any) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-white/70 uppercase tracking-wide ml-1">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        required
        onChange={onChange}
        className="w-full bg-black/20 border border-white/10 focus:border-accent/50 focus:ring-1 focus:ring-accent/50 rounded-xl px-4 py-3 text-white placeholder:text-white/20 outline-none transition-all backdrop-blur-sm"
      />
    </div>
  );
}
