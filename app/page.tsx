"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Users, ArrowRight } from "lucide-react";
import Navbar from "../components/Navbar";

export default function HomePage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5500/api/events")
      .then((res) => res.json())
      .then((data) => {
        setEvents(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Fetch error:", err);
        setLoading(false);
      });
  }, []);

  if (loading)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-accent">
        <div className="animate-pulse font-bold tracking-widest">MEMUAT...</div>
      </div>
    );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* Main Content - Langsung List Card di bawah Navbar dengan padding top */}
      <main className="max-w-7xl mx-auto px-6 pt-28 pb-20">
        {/* Header Section Singkat */}
        <div className="mb-12 border-l-4 border-accent pl-6">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-2">
            Event & <span className="text-accent">Kajian</span>
          </h1>
          <p className="text-foreground/60 text-sm md:text-base max-w-xl">
            Pilih event di bawah untuk reservasi kursi Anda.
          </p>
        </div>

        {/* Grid List Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map((event) => {
            const currentParticipants = event._count?.participants || 0;
            const isFull = currentParticipants >= event.quota;
            const isPast = new Date(event.date) < new Date();

            return (
              <div
                key={event.id}
                className="group bg-primary/20 rounded-[32px] overflow-hidden border border-white/5 hover:border-accent/30 transition-all duration-500 flex flex-col shadow-2xl backdrop-blur-sm"
              >
                {/* Image Section - Menggunakan flyerUrl sesuai instruksi */}
                <div className="relative aspect-[4/5] overflow-hidden bg-primary/40">
                  {event.flyerUrl ? (
                    <img
                      src={`http://localhost:5500${event.flyerUrl}`}
                      alt={event.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/10 italic text-sm">
                      Flyer tidak tersedia
                    </div>
                  )}

                  {/* Overlay Gradient ala gambar referensi */}
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90" />

                  {/* Status Badge */}
                  <div className="absolute top-6 left-6">
                    <span
                      className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg backdrop-blur-md ${
                        isPast
                          ? "bg-black/60 text-slate-400"
                          : isFull
                            ? "bg-rose-600 text-white"
                            : "bg-accent text-primary"
                      }`}
                    >
                      {isPast ? "Selesai" : isFull ? "Full" : "Tersedia"}
                    </span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-8 -mt-10 relative z-10">
                  <h3 className="text-xl font-bold text-foreground mb-5 line-clamp-2 leading-tight group-hover:text-accent transition-colors">
                    {event.title}
                  </h3>

                  <div className="space-y-4 mb-8">
                    <div className="flex items-center gap-4 text-foreground/70">
                      <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-accent border border-white/10 shadow-inner">
                        <Calendar size={18} />
                      </div>
                      <div className="text-xs">
                        <p className="text-foreground/30 uppercase font-bold tracking-tighter">
                          Waktu
                        </p>
                        <p className="font-semibold">
                          {new Date(event.date).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-foreground/70">
                      <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-accent border border-white/10 shadow-inner">
                        <MapPin size={18} />
                      </div>
                      <div className="text-xs">
                        <p className="text-foreground/30 uppercase font-bold tracking-tighter">
                          Lokasi
                        </p>
                        <p className="font-semibold line-clamp-1">
                          {event.location}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Quota Progress Bar */}
                  <div className="mb-8">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-foreground/30 mb-2">
                      <span>Kapasitas</span>
                      <span
                        className={isFull ? "text-rose-500" : "text-accent"}
                      >
                        {currentParticipants} / {event.quota} Terisi
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-1000 ${isFull ? "bg-rose-600" : "bg-accent shadow-[0_0_8px_rgba(212,175,55,0.5)]"}`}
                        style={{
                          width: `${Math.min((currentParticipants / event.quota) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Button Action */}
                  <Link
                    href={isFull || isPast ? "#" : `/event/${event.id}`}
                    className={`w-full py-4 rounded-[20px] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all duration-300 border-2 ${
                      isFull || isPast
                        ? "bg-transparent text-foreground/20 border-white/10 cursor-not-allowed"
                        : "bg-accent text-primary border-accent hover:bg-accent-glow hover:scale-[1.02] shadow-xl shadow-accent/20"
                    }`}
                  >
                    {isFull
                      ? "KUOTA PENUH"
                      : isPast
                        ? "EVENT SELESAI"
                        : "Daftar Sekarang"}
                    {!isFull && !isPast && <ArrowRight size={18} />}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
