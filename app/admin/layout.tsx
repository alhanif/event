"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Cookies from "js-cookie";
import {
  Users,
  Smartphone,
  Globe,
  LogOut,
  Calendar,
  LayoutDashboard, // Tambahkan ikon ini
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const token = Cookies.get("admin_token");
    if (!token && pathname !== "/admin/login") {
      router.replace("/admin/login");
    } else {
      setIsAuthorized(true);
    }
  }, [pathname, router]);

  const handleLogout = () => {
    Cookies.remove("admin_token");
    localStorage.removeItem("admin_data");
    localStorage.removeItem("token");
    router.replace("/admin/login");
  };

  if (!isAuthorized && pathname !== "/admin/login") {
    return <div className="min-h-screen bg-gray-900" />;
  }

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white p-6 shadow-xl flex flex-col fixed h-full">
        <h2 className="text-2xl font-bold text-emerald-500 mb-8">
          Admin Panel
        </h2>

        <nav className="space-y-2 flex-1">
          {/* MENU DASHBOARD - BARU */}
          <Link
            href="/admin"
            className={`flex items-center gap-3 py-2 px-4 rounded-lg transition-colors ${
              pathname === "/admin"
                ? "bg-emerald-600 text-white"
                : "hover:bg-gray-800 text-gray-400"
            }`}
          >
            <LayoutDashboard size={18} /> Dashboard
          </Link>

          {/* KELOLA EVENT */}
          <Link
            href="/admin/events"
            className={`flex items-center gap-3 py-2 px-4 rounded-lg transition-colors ${
              pathname.includes("/admin/events")
                ? "bg-emerald-600 text-white"
                : "hover:bg-gray-800 text-gray-400"
            }`}
          >
            <Calendar size={18} /> Kelola Event
          </Link>

          {/* DAFTAR PESERTA - PERBAIKAN PATH */}
          <Link
            href="/admin/participants"
            className={`flex items-center gap-3 py-2 px-4 rounded-lg transition-colors ${
              pathname.includes("/admin/participants")
                ? "bg-emerald-600 text-white"
                : "hover:bg-gray-800 text-gray-400"
            }`}
          >
            <Users size={18} /> Daftar Peserta
          </Link>

          <Link
            href="/admin/whatsapp"
            className={`flex items-center gap-3 py-2 px-4 rounded-lg transition-colors ${
              pathname === "/admin/whatsapp"
                ? "bg-emerald-600 text-white"
                : "hover:bg-gray-800 text-gray-400"
            }`}
          >
            <Smartphone size={18} /> Koneksi WhatsApp
          </Link>

          <div className="pt-4 border-t border-gray-700">
            <Link
              href="/"
              className="flex items-center gap-3 py-2 px-4 text-gray-400 hover:text-emerald-400 transition-colors"
            >
              <Globe size={18} /> Lihat Landing Page
            </Link>
          </div>
        </nav>

        {/* Tombol Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 py-2 px-4 mt-auto text-red-400 hover:bg-red-500/10 rounded-lg transition-colors w-full"
        >
          <LogOut size={18} /> Keluar Akun
        </button>
      </aside>

      {/* Content Area */}
      <main className="flex-1 ml-64 min-h-screen bg-slate-50">{children}</main>
    </div>
  );
}
