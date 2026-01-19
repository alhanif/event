"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  MapPin,
  Users,
  Plus,
  Edit,
  Trash2,
  Clock,
} from "lucide-react";

const stripHtml = (html: string) => {
  if (!html) return "Tidak ada deskripsi.";
  return html.replace(/<[^>]*>?/gm, "").replace(/&nbsp;/g, " ");
};

export default function EventList() {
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

  const handleDelete = async (eventId: number, eventTitle: string) => {
    const confirmDelete = window.confirm(
      `Apakah Anda yakin ingin menghapus "${eventTitle}"?`,
    );
    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5500/api/events/${eventId}`,
        { method: "DELETE" },
      );

      if (response.ok) {
        setEvents((prev) => prev.filter((event) => event.id !== eventId));
        alert("Event berhasil dihapus.");
      } else {
        const errorText = await response.text();
        alert(`Gagal menghapus: ${errorText}`);
      }
    } catch (error) {
      console.error("Error saat menghapus:", error);
      alert("Terjadi kesalahan koneksi.");
    }
  };

  if (loading)
    return (
      <div className="p-8 text-center text-slate-500 animate-pulse">
        Memuat daftar event...
      </div>
    );

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manajemen Event</h1>
          <p className="text-slate-500 text-sm">
            Waktu operasional:{" "}
            <span className="font-semibold text-emerald-700">
              Asia/Jakarta (WIB)
            </span>
          </p>
        </div>
        <Link
          href="/admin/events/new"
          className="bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-all text-sm font-bold"
        >
          <Plus size={18} /> Event Baru
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event: any) => (
          <div
            key={event.id}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all group"
          >
            {/* Thumbnail Section */}
            <div className="relative h-48 bg-slate-200 overflow-hidden">
              {event.bannerUrl ? (
                <img
                  src={`http://localhost:5500${event.bannerUrl}`}
                  alt={event.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <Calendar size={40} />
                </div>
              )}
              <div className="absolute top-3 right-3">
                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-black uppercase shadow-sm ${
                    event.isActive
                      ? "bg-emerald-500 text-white"
                      : "bg-rose-500 text-white"
                  }`}
                >
                  {event.isActive ? "Aktif" : "Draft"}
                </span>
              </div>
            </div>

            {/* Content Section */}
            <div className="p-5 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 line-clamp-1">
                  {event.title}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1 italic">
                  {stripHtml(event.description)}
                </p>
              </div>

              <div className="space-y-2">
                {/* PERBAIKAN: Format Tanggal Jakarta */}
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <Calendar size={14} className="text-emerald-700" />
                  {new Intl.DateTimeFormat("id-ID", {
                    dateStyle: "long",
                    timeZone: "Asia/Jakarta",
                  }).format(new Date(event.date))}
                </div>

                {/* PERBAIKAN: Format Jam Jakarta */}
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <Clock size={14} className="text-emerald-700" />
                  {new Intl.DateTimeFormat("id-ID", {
                    timeStyle: "short",
                    timeZone: "Asia/Jakarta",
                  }).format(new Date(event.date))}{" "}
                  WIB
                </div>

                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <MapPin size={14} className="text-emerald-700" />
                  {event.location}
                </div>

                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <Users size={14} className="text-emerald-700" />
                  <span>
                    {event._count?.participants || 0} /{" "}
                    <span className="font-bold">{event.quota}</span> Terdaftar
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-100 rounded-full h-1.5">
                <div
                  className="bg-emerald-600 h-1.5 rounded-full transition-all"
                  style={{
                    width: `${Math.min(((event._count?.participants || 0) / event.quota) * 100, 100)}%`,
                  }}
                ></div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2 border-t border-slate-50">
                <Link
                  href={`/admin/events/edit/${event.id}`}
                  className="flex-1 flex items-center justify-center gap-1 text-[11px] bg-slate-100 hover:bg-slate-200 py-2 rounded-lg font-bold text-slate-700 transition-colors"
                >
                  <Edit size={12} /> EDIT
                </Link>
                <Link
                  href={`/admin/participants?eventId=${event.id}`}
                  className="flex-1 flex items-center justify-center gap-1 text-[11px] bg-emerald-800 hover:bg-emerald-900 py-2 rounded-lg font-bold text-white transition-colors"
                >
                  <Users size={12} /> PESERTA
                </Link>
                <button
                  onClick={() => handleDelete(event.id, event.title)}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {events.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
          <Calendar size={48} className="mx-auto text-slate-200 mb-4" />
          <h3 className="text-lg font-medium text-slate-900">
            Belum Ada Event
          </h3>
          <p className="text-slate-400 text-sm">
            Mulai buat event pertama Anda di dashboard ini.
          </p>
        </div>
      )}
    </div>
  );
}
