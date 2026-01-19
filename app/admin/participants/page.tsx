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
        <h1 className="text-2xl font-bold mb-6">Daftar Peserta Event</h1>
        
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="bg-gray-100 border-b">
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Nama</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">WhatsApp</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Domisili</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Jumlah</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status WA</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="p-5 text-center">Memuat data...</td></tr>
              ) : data.map((p) => (
                <tr key={p.id} className="border-b">
                  <td className="px-5 py-4 text-sm">{p.name}</td>
                  <td className="px-5 py-4 text-sm">{p.phone}</td>
                  <td className="px-5 py-4 text-sm">{p.domicile}</td>
                  <td className="px-5 py-4 text-sm">{p.attendees}</td>
                  <td className="px-5 py-4 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      p.status === 'SENT' ? 'bg-green-100 text-green-700' : 
                      p.status === 'FAILED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
