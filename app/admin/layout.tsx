import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 text-white p-6 shadow-xl">
        <h2 className="text-xl font-bold mb-8">Admin Panel</h2>
        <nav className="space-y-4">
          <Link href="/admin/participants" className="block hover:text-green-400">Daftar Peserta</Link>
          <Link href="/admin/whatsapp" className="block hover:text-green-400">Koneksi WhatsApp</Link>
          <div className="pt-4 border-t border-gray-700">
            <Link href="/" className="block text-sm text-gray-400 hover:text-white">Lihat Landing Page</Link>
          </div>
        </nav>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
