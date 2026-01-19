"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Users,
  Search,
  Phone,
  Filter,
  Calendar,
  FileSpreadsheet,
  RefreshCcw,
  CheckCircle2,
  Clock,
} from "lucide-react";
import * as XLSX from "xlsx";

function ParticipantsContent() {
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get("eventId") || "all";

  const [participants, setParticipants] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEvent, setSelectedEvent] = useState(initialEventId);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Helper Fungsi Waktu Jakarta
  const formatJakartaTime = (date: string | Date | null) => {
    if (!date) return "-";
    return (
      new Date(date).toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }) + " WIB"
    );
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const evRes = await fetch("http://localhost:5500/api/events");
      const evData = await evRes.json();
      setEvents(evData);

      const url =
        selectedEvent !== "all"
          ? `http://localhost:5500/api/participants/list?eventId=${selectedEvent}`
          : `http://localhost:5500/api/participants/list`;

      const pRes = await fetch(url);
      const pData = await pRes.json();
      setParticipants(pData);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedEvent]);

  const parseCustomData = (jsonString: string) => {
    try {
      return jsonString ? JSON.parse(jsonString) : {};
    } catch (e) {
      return {};
    }
  };

  const exportToExcel = () => {
    if (participants.length === 0) return alert("Tidak ada data");

    const dataToExport = filteredData.map((p) => {
      const custom = parseCustomData(p.customData);
      return {
        "Kode Tiket": p.ticketCode,
        Nama: p.name,
        WhatsApp: p.whatsapp,
        Event: p.event?.title || "Umum",
        ...custom,
        "Status WA": p.waStatus,
        Kehadiran: p.isAttended ? "HADIR" : "ABSEN",
        "Waktu Daftar (WIB)": formatJakartaTime(p.createdAt),
        "Waktu Check-in (WIB)": p.attendedAt
          ? formatJakartaTime(p.attendedAt)
          : "-",
      };
    });

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Peserta");
    XLSX.writeFile(wb, `Data_Peserta_${new Date().getTime()}.xlsx`);
  };

  const handleResend = async (id: number) => {
    if (!confirm("Kirim ulang pesan konfirmasi?")) return;
    try {
      const res = await fetch(
        `http://localhost:5500/api/participants/resend/${id}`,
        {
          method: "POST",
        },
      );
      if (res.ok) {
        alert("Berhasil dikirim!");
        fetchData();
      }
    } catch (err) {
      alert("Gagal kirim");
    }
  };

  const toggleAttendance = async (id: number, currentStatus: boolean) => {
    try {
      const res = await fetch(
        `http://localhost:5500/api/participants/checkin/${id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isPresent: !currentStatus }),
        },
      );
      if (res.ok) fetchData();
    } catch (err) {
      alert("Gagal update kehadiran");
    }
  };

  const filteredData = participants.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.whatsapp.includes(searchTerm) ||
      p.ticketCode.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Database Peserta
            </h1>
            <p className="text-slate-500 text-sm">
              Real-time Asia/Jakarta Timezone
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={exportToExcel}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm"
            >
              <FileSpreadsheet size={18} /> Export Excel
            </button>

            <div className="relative flex items-center">
              <Filter className="absolute left-3 text-slate-400" size={16} />
              <select
                value={selectedEvent}
                onChange={(e) => setSelectedEvent(e.target.value)}
                className="pl-10 pr-8 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-slate-700 appearance-none min-w-[180px]"
              >
                <option value="all">Semua Event</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex items-center">
              <Search className="absolute left-3 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Cari nama / tiket..."
                className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-white shadow-sm"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-20 text-center text-slate-400">
              <RefreshCcw className="animate-spin mx-auto mb-2" />
              Memuat data...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Profil Peserta</th>
                    <th className="px-6 py-4 font-semibold">Informasi Form</th>
                    <th className="px-6 py-4 font-semibold">
                      Notifikasi & Waktu
                    </th>
                    <th className="px-6 py-4 font-semibold text-center">
                      Check-in
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredData.map((p) => {
                    const customData = parseCustomData(p.customData);
                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">
                            {p.name}
                          </div>
                          <div className="text-[10px] text-emerald-600 font-mono font-bold tracking-tight uppercase">
                            {p.ticketCode.substring(0, 8)}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                            <Phone size={12} /> {p.whatsapp}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-[11px] space-y-1">
                            {Object.entries(customData).map(
                              ([key, val]: any) => (
                                <div key={key} className="flex gap-1">
                                  <span className="text-slate-400 capitalize">
                                    {key}:
                                  </span>
                                  <span className="text-slate-700 font-medium">
                                    {val}
                                  </span>
                                </div>
                              ),
                            )}
                            {Object.keys(customData).length === 0 && (
                              <span className="text-slate-300">
                                Tidak ada data kustom
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  p.waStatus === "SENT"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-rose-100 text-rose-700"
                                }`}
                              >
                                WA: {p.waStatus}
                              </span>
                              <button
                                onClick={() => handleResend(p.id)}
                                className="text-[10px] text-blue-600 font-bold hover:underline italic"
                              >
                                Resend
                              </button>
                            </div>
                            <div className="text-[10px] text-slate-400 flex items-center gap-1">
                              <Clock size={10} />{" "}
                              {formatJakartaTime(p.createdAt)}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => toggleAttendance(p.id, p.isAttended)}
                            className={`inline-flex flex-col items-center gap-1 px-4 py-2 rounded-lg text-[10px] font-black transition-all border ${
                              p.isAttended
                                ? "bg-emerald-500 text-white border-emerald-600 shadow-md"
                                : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            {p.isAttended ? (
                              <>
                                <CheckCircle2 size={16} /> HADIR
                              </>
                            ) : (
                              <>
                                <Clock size={16} /> ABSEN
                              </>
                            )}
                          </button>
                          {p.attendedAt && p.isAttended && (
                            <div className="text-[9px] text-emerald-600 mt-1 font-medium italic">
                              {new Date(p.attendedAt).toLocaleTimeString(
                                "id-ID",
                                { hour: "2-digit", minute: "2-digit" },
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ParticipantsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center font-bold">
          Inisialisasi Dashboard...
        </div>
      }
    >
      <ParticipantsContent />
    </Suspense>
  );
}
