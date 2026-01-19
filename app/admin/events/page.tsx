"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Users, Plus, Edit, Trash2 } from "lucide-react";

// Fungsi pembantu tetap di luar komponen
const stripHtml = (html: string) => {
  if (!html) return "Tidak ada deskripsi.";
  return html.replace(/<[^>]*>?/gm, "").replace(/&nbsp;/g, " ");
};

export default function EventList() {
  const [events, setEvents] = useState<any[]>([]); // Mendefinisikan state
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5500/api/events")
      .then((res) => res.json())
      .then((data) => {
        setEvents(data);
        setLoading(false);
      });
  }, []);

  // PINDAHKAN handleDelete ke DALAM komponen agar bisa akses setEvents
  const handleDelete = async (eventId: number, eventTitle: string) => {
    const confirmDelete = window.confirm(
      `Apakah Anda yakin ingin menghapus "${eventTitle}"?`,
    );
    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5500/api/events/${eventId}`,
        {
          method: "DELETE",
        },
      );

      if (response.ok) {
        // Sekarang setEvents dapat ditemukan karena berada di dalam scope yang sama
        setEvents((prev) => prev.filter((event) => event.id !== eventId));
        alert("Event berhasil dihapus.");
      } else {
        const errorText = await response.text();
        alert(`Gagal menghapus: ${errorText}`);
      }
    } catch (error) {
      console.error("Error saat menghapus:", error);
      alert("Terjadi kesalahan koneksi. Silakan coba lagi.");
    }
  };

  if (loading)
    return <div className="p-8 text-slate-500">Memuat daftar event...</div>;

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manajemen Event</h1>
          <p className="text-slate-500 text-sm">
            Kelola semua acara dan pendaftar Anda di sini.
          </p>
        </div>
        <Link
          href="/admin/events/new"
          className="bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-all"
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
              {/* Badge Status */}
              <div className="absolute top-3 right-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                    event.isActive
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {event.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </div>
            </div>

            {/* Content Section */}
            <div className="p-5 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 line-clamp-1">
                  {event.title}
                </h3>
                <p className="text-sm text-slate-500 line-clamp-2 mt-1">
                  {stripHtml(event.description)}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar size={14} className="text-emerald-700" />
                  {new Intl.DateTimeFormat("id-ID", {
                    dateStyle: "long",
                  }).format(new Date(event.date))}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <MapPin size={14} className="text-emerald-700" />
                  {event.location}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Users size={14} className="text-emerald-700" />
                  <span>
                    {event._count?.participants || 0} /{" "}
                    <span className="font-bold">{event.quota}</span> Peserta
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-emerald-600 h-2 rounded-full transition-all"
                  style={{
                    width: `${Math.min(((event._count?.participants || 0) / event.quota) * 100, 100)}%`,
                  }}
                ></div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Link
                  href={`/admin/events/edit/${event.id}`}
                  className="flex-1 flex items-center justify-center gap-1 text-sm bg-slate-50 hover:bg-slate-100 border border-slate-200 py-2 rounded-lg font-medium text-slate-700 transition-colors"
                >
                  <Edit size={14} /> Edit
                </Link>
                <Link
                  href={`/admin/participants?eventId=${event.id}`}
                  className="flex-1 flex items-center justify-center gap-1 text-sm bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 py-2 rounded-lg font-medium text-emerald-700 transition-colors"
                >
                  <Users size={14} /> Peserta
                </Link>
                <button
                  onClick={() => handleDelete(event.id, event.title)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200"
                  title="Hapus Event"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {events.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
          <Calendar size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-900">
            Belum ada event
          </h3>
          <p className="text-slate-500">
            Mulai dengan membuat event pertama Anda.
          </p>
          <Link
            href="/admin/events/new"
            className="text-emerald-700 font-bold hover:underline mt-2 inline-block"
          >
            Buat Event Sekarang
          </Link>
        </div>
      )}
    </div>
  );
}
