import Link from "next/link"; // Tambahkan import ini
import { User } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="fixed top-0 w-full z-50 px-6 py-4 backdrop-blur-md border-b border-white/5 bg-background/50">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex gap-4 items-center">
          <div className="text-xl font-bold tracking-tighter text-white">
            SELA<span className="text-accent">TOUR</span>
          </div>
          <div className="h-6 w-px bg-white/20"></div>
          <div className="text-sm tracking-widest text-white/80 uppercase">
            SurauTV
          </div>
        </div>

        {/* PERBAIKAN: Menggunakan Link agar tombol bisa diklik dan berpindah halaman */}
        <Link
          href="/admin"
          className="hidden md:flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full text-sm font-medium transition-all text-white border border-white/10 cursor-pointer"
        >
          <User size={16} />
          <span>Area Admin</span>
        </Link>
      </div>
    </nav>
  );
}
