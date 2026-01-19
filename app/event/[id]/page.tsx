"use client";
import { useEffect, useState } from "react";
import { Calendar, MapPin, ArrowRight, Loader2, Clock } from "lucide-react";
import Navbar from "../../../components/Navbar";

export default function EventLandingPage({
  params,
}: {
  params: { id: string };
}) {
  const id = params.id;
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Data Wajib sesuai Schema
  const [mainData, setMainData] = useState({ name: "", whatsapp: "" });
  // Data Dinamis (Domisili, dll) akan masuk ke sini
  const [customFields, setCustomFields] = useState<any>({});

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch(`http://localhost:5500/api/events/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setEvent(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date
      .toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
      .replace(".", ":");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      name: mainData.name,
      whatsapp: mainData.whatsapp,
      eventId: id,
      customData: JSON.stringify(customFields), // Semua input dinamis digabung jadi JSON String
    };

    try {
      const res = await fetch(
        "http://localhost:5500/api/participants/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const result = await res.json();
      if (res.ok) {
        alert(
          `Alhamdulillah! Pendaftaran berhasil.\nKode Tiket: ${result.data.ticketCode}`,
        );
        setMainData({ name: "", whatsapp: "" });
        setCustomFields({});
      } else {
        alert("Gagal mendaftar: " + result.error);
      }
    } catch (err) {
      alert("Terjadi kesalahan koneksi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-accent">
        <Loader2 className="animate-spin" />
      </div>
    );

  const dynamicForm = event?.formSchema ? JSON.parse(event.formSchema) : [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 pt-32 pb-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* INFO EVENT (KIRI) */}
        <div className="space-y-8">
          <h1 className="text-4xl md:text-5xl font-black leading-tight tracking-tight uppercase">
            {event?.title}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-primary/20 backdrop-blur-md border border-white/5 p-5 rounded-2xl flex items-center gap-4">
              <Calendar className="text-accent" size={20} />
              <div>
                <p className="font-bold text-white text-sm">
                  {new Date(event?.date).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
                <p className="text-[10px] text-foreground/40 font-bold uppercase tracking-widest">
                  Tanggal Acara
                </p>
              </div>
            </div>
            <div className="bg-primary/20 backdrop-blur-md border border-white/5 p-5 rounded-2xl flex items-center gap-4">
              <Clock className="text-accent" size={20} />
              <div>
                <p className="font-bold text-white text-sm">
                  {formatTime(event?.date)} - Selesai
                </p>
                <p className="text-[10px] text-foreground/40 font-bold uppercase tracking-widest">
                  Waktu
                </p>
              </div>
            </div>
            <div className="bg-primary/20 backdrop-blur-md border border-white/5 p-5 rounded-2xl flex items-center gap-4 md:col-span-2">
              <MapPin className="text-accent" size={20} />
              <div>
                <p className="font-bold text-white text-sm">
                  {event?.location}
                </p>
                <p className="text-[10px] text-foreground/40 font-bold uppercase tracking-widest">
                  Lokasi
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/5">
            <div
              className="text-foreground/80 text-base prose prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: event?.description }}
            />
          </div>
        </div>

        {/* FORMULIR (KANAN) */}
        <div className="bg-primary/30 backdrop-blur-2xl border border-white/10 p-8 md:p-10 rounded-[40px] shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">
            Formulir Pendaftaran
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-foreground/40 uppercase tracking-widest">
                Nama Lengkap
              </label>
              <input
                required
                type="text"
                value={mainData.name}
                onChange={(e) =>
                  setMainData({ ...mainData, name: e.target.value })
                }
                placeholder="Nama sesuai KTP"
                className="w-full bg-black/20 border border-white/10 rounded-xl px-5 py-3.5 text-white outline-none focus:border-accent/50"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-foreground/40 uppercase tracking-widest">
                WhatsApp
              </label>
              <input
                required
                type="text"
                value={mainData.whatsapp}
                onChange={(e) =>
                  setMainData({ ...mainData, whatsapp: e.target.value })
                }
                placeholder="0812xxxx"
                className="w-full bg-black/20 border border-white/10 rounded-xl px-5 py-3.5 text-white outline-none focus:border-accent/50"
              />
            </div>

            {/* LOOP INPUT DINAMIS DARI DB */}
            {dynamicForm.map((field: any) => (
              <div key={field.id} className="space-y-1">
                <label className="text-[10px] font-black text-foreground/40 uppercase tracking-widest">
                  {field.label}
                </label>
                {field.type === "select" ? (
                  <div className="relative">
                    <select
                      required
                      onChange={(e) =>
                        setCustomFields({
                          ...customFields,
                          [field.label]: e.target.value,
                        })
                      }
                      className="w-full bg-black/20 border border-white/10 rounded-xl px-5 py-3.5 text-white outline-none focus:border-accent/50 appearance-none"
                    >
                      <option value="">Pilih {field.label}</option>
                      {field.options.map((opt: string) => (
                        <option key={opt} value={opt} className="bg-primary">
                          {opt}
                        </option>
                      ))}
                    </select>
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 pointer-events-none text-xs">
                      ▼
                    </span>
                  </div>
                ) : (
                  <input
                    required
                    type={field.type}
                    onChange={(e) =>
                      setCustomFields({
                        ...customFields,
                        [field.label]: e.target.value,
                      })
                    }
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-5 py-3.5 text-white outline-none focus:border-accent/50"
                  />
                )}
              </div>
            ))}

            <button
              disabled={isSubmitting || !event?.isActive}
              type="submit"
              className="w-full bg-accent hover:bg-accent-glow text-primary py-4 rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all mt-4 disabled:opacity-50"
            >
              {isSubmitting ? "Memproses..." : "Daftar Sekarang"}{" "}
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
