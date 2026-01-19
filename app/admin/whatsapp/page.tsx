"use client";
import { useEffect, useState } from "react";
import io from "socket.io-client";
import { QRCodeSVG } from "qrcode.react";
import {
  Smartphone,
  CheckCircle,
  RefreshCcw,
  AlertCircle,
  LogOut,
  Send,
} from "lucide-react";

// Hubungkan ke URL backend Anda
const socket = io("http://localhost:5500");

export default function WhatsAppAdmin() {
  const [qrCode, setQrCode] = useState<string>("");
  const [status, setStatus] = useState<string>("Menyambungkan ke server...");
  const [isConnected, setIsConnected] = useState<boolean>(false);

  useEffect(() => {
    // Fungsi untuk meminta status terbaru dari backend
    const checkCurrentStatus = () => {
      console.log("Meminta status ke server...");
      socket.emit("get_status");
    };

    // Jalankan saat pertama kali mount atau saat socket terhubung
    if (socket.connected) checkCurrentStatus();
    socket.on("connect", checkCurrentStatus);

    // Mendengarkan status koneksi dari backend
    socket.on("wa_status", (data) => {
      setIsConnected(data.isConnected);
      setStatus(data.message);
      if (data.isConnected) {
        setQrCode(""); // Hapus QR jika sudah terhubung
      }
    });

    // Mendengarkan event QR Code
    socket.on("qr_code", (qr) => {
      setQrCode(qr);
      setStatus("Silakan scan QR Code melalui WhatsApp");
      setIsConnected(false);
    });

    // Mendengarkan saat WA berhasil login (Ready)
    socket.on("wa_ready", (data) => {
      setStatus(data.message);
      setIsConnected(true);
      setQrCode("");
    });

    // Mendengarkan error
    socket.on("wa_error", (data) => {
      setStatus(data.message);
      setIsConnected(false);
    });

    return () => {
      socket.off("connect");
      socket.off("wa_status");
      socket.off("qr_code");
      socket.off("wa_ready");
      socket.off("wa_error");
    };
  }, []);

  const handleTestSend = () => {
    const testPhone = window.prompt(
      "Masukkan nomor WA tes (contoh: 628123456789):",
    );
    if (testPhone) {
      socket.emit("test_send_message", { phone: testPhone });
      alert(
        "Permintaan pengiriman tes dikirim. Cek konsol backend jika gagal.",
      );
    }
  };

  const handleLogout = () => {
    if (
      window.confirm(
        "Apakah Anda yakin ingin memutuskan koneksi dan mengganti nomor?",
      )
    ) {
      socket.emit("logout_whatsapp");
      setStatus("Memutuskan koneksi...");
      setIsConnected(false);
      // Tunggu sebentar lalu refresh untuk mendapatkan QR baru
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Smartphone className="text-emerald-600" /> Pengelola WhatsApp
          </h1>
          <p className="text-slate-500 text-sm">
            Status integrasi notifikasi pendaftaran event.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 flex flex-col items-center">
          {/* Badge Status */}
          <div
            className={`mb-6 px-6 py-2 rounded-full flex items-center gap-2 text-sm font-bold shadow-sm transition-all ${
              isConnected
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {isConnected ? (
              <CheckCircle size={16} />
            ) : (
              <RefreshCcw size={16} className="animate-spin" />
            )}
            {isConnected ? "WHATSAPP TERHUBUNG" : "MENUNGGU KONEKSI"}
          </div>

          <div className="text-center max-w-sm mb-8">
            <p className="text-slate-600 font-medium">{status}</p>
          </div>

          {/* Area QR Code */}
          {qrCode && !isConnected ? (
            <div className="bg-white p-6 shadow-xl rounded-2xl border-4 border-emerald-50 mb-4 animate-in fade-in zoom-in">
              <QRCodeSVG value={qrCode} size={256} />
              <p className="text-xs text-center text-slate-400 mt-4 italic">
                Scan untuk menautkan nomor admin
              </p>
            </div>
          ) : isConnected ? (
            <div className="py-10 flex flex-col items-center animate-in fade-in slide-in-from-bottom-4">
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                <CheckCircle size={40} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Koneksi Aktif
              </h3>
              <p className="text-slate-500 text-sm mb-6 text-center px-4">
                Sistem siap mengirimkan pesan konfirmasi ke setiap peserta baru
                secara otomatis.
              </p>

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={handleTestSend}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 shadow-sm"
                >
                  <Send size={16} /> Tes Kirim Pesan
                </button>

                <button
                  onClick={handleLogout}
                  className="bg-white border border-red-200 text-red-600 hover:bg-red-50 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 shadow-sm"
                >
                  <LogOut size={16} /> Ganti Nomor
                </button>
              </div>
            </div>
          ) : (
            <div className="p-16 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 flex flex-col items-center">
              <RefreshCcw size={48} className="mb-4 animate-spin opacity-20" />
              <p className="text-sm">Mempersiapkan sesi WhatsApp...</p>
            </div>
          )}

          <div className="mt-8 flex items-start gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100 w-full">
            <AlertCircle className="text-slate-400 shrink-0" size={20} />
            <div className="text-[11px] text-slate-500 leading-relaxed">
              <b>Tips:</b> Jika QR tidak kunjung muncul, pastikan server backend
              berjalan di port 5500. Jika ingin mengganti akun, klik{" "}
              <b>Ganti Nomor</b> dan scan dengan WhatsApp baru.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
