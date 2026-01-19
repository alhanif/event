"use client";
import { useEffect, useState } from "react";

interface Participant {
  id: number;
  name: string;
  phone: string;
  domicile: string;
  attendees: string;
  status: string;
  createdAt: string;
}

export default function AdminParticipants() {
  const [data, setData] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5500/api/participants/list")
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setLoading(false);
      });
  }, []);

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-primary">
          Daftar Peserta Event
        </h1>

        <div className="bg-white shadow rounded-lg overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="bg-gray-100 border-b">
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Nama
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  WhatsApp
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Domisili
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Jumlah
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Status WA
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-5 text-center">
                    Memuat data...
                  </td>
                </tr>
              ) : data.length > 0 ? (
                data.map((p) => (
                  <tr key={p.id} className="border-b">
                    <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                      {p.name}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600 font-mono">
                      {p.phone}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {p.domicile}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {p.attendees}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          p.status === "SENT"
                            ? "bg-green-100 text-green-700"
                            : p.status === "FAILED"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-slate-400 italic"
                  >
                    Belum ada data peserta.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
