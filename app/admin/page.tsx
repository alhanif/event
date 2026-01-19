"use client";
import { useEffect, useState } from "react";
import {
  Users,
  Calendar,
  CheckCircle,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalParticipants: 0,
    activeEvents: 0,
  });

  useEffect(() => {
    // Ambil data statistik dari backend
    Promise.all([
      fetch("http://localhost:5500/api/events").then((res) => res.json()),
      fetch("http://localhost:5500/api/participants/list").then((res) =>
        res.json(),
      ),
    ]).then(([events, participants]) => {
      setStats({
        totalEvents: events.length,
        totalParticipants: participants.length,
        activeEvents: events.filter((e: any) => e.isActive).length,
      });
    });
  }, []);

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Dashboard Admin</h1>
          <p className="text-slate-500">
            Selamat datang kembali! Berikut ringkasan sistem Anda hari ini.
          </p>
        </header>

        {/* Statistik Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mb-4">
              <Calendar size={24} />
            </div>
            <h3 className="text-slate-500 text-sm font-medium">Total Event</h3>
            <p className="text-2xl font-bold text-slate-900">
              {stats.totalEvents}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center mb-4">
              <Users size={24} />
            </div>
            <h3 className="text-slate-500 text-sm font-medium">
              Total Peserta
            </h3>
            <p className="text-2xl font-bold text-slate-900">
              {stats.totalParticipants}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="w-12 h-12 bg-purple-100 text-purple-700 rounded-xl flex items-center justify-center mb-4">
              <CheckCircle size={24} />
            </div>
            <h3 className="text-slate-500 text-sm font-medium">Event Aktif</h3>
            <p className="text-2xl font-bold text-slate-900">
              {stats.activeEvents}
            </p>
          </div>
        </div>

        {/* Menu Navigasi Cepat */}
        <h2 className="text-xl font-bold text-slate-900 mb-4">Akses Cepat</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/admin/events"
            className="group bg-emerald-800 p-6 rounded-2xl text-white flex justify-between items-center hover:bg-emerald-900 transition-all"
          >
            <div>
              <h3 className="text-lg font-bold">Kelola Event</h3>
              <p className="text-emerald-100 text-sm">
                Tambah, edit, atau hapus acara.
              </p>
            </div>
            <ArrowRight className="group-hover:translate-x-2 transition-transform" />
          </Link>

          <Link
            href="/admin/participants"
            className="group bg-white p-6 rounded-2xl border border-slate-200 flex justify-between items-center hover:shadow-md transition-all"
          >
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Data Semua Peserta
              </h3>
              <p className="text-slate-500 text-sm">
                Lihat seluruh database pendaftar.
              </p>
            </div>
            <ArrowRight className="text-slate-400 group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
