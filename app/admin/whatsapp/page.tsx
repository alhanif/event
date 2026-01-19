"use client";
import { useEffect, useState } from "react";
import io from "socket.io-client";
import { QRCodeSVG } from "qrcode.react";

// Hubungkan ke URL backend Node.js Anda
const socket = io("http://localhost:5500");

export default function WhatsAppAdmin() {
  const [qrCode, setQrCode] = useState<string>("");
  const [status, setStatus] = useState<string>("Memulai koneksi...");
  const [isConnected, setIsConnected] = useState<boolean>(false);

  useEffect(() => {
    // Mendengarkan event QR Code dari backend
    socket.on("qr_code", (qr) => {
      setQrCode(qr);
      setStatus("Silakan scan QR Code di bawah ini melalui WhatsApp");
      setIsConnected(false);
    });

    // Mendengarkan saat WhatsApp berhasil terhubung
    socket.on("wa_ready", (data) => {
      setStatus(data.message);
      setIsConnected(true);
      setQrCode(""); // Hapus QR jika sudah terhubung
    });

    // Mendengarkan error
    socket.on("wa_error", (data) => {
      setStatus(data.message);
      setIsConnected(false);
    });

    return () => {
      socket.off("qr_code");
      socket.off("wa_ready");
      socket.off("wa_error");
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-2xl p-6">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">Pengelola WhatsApp</h1>
        
        <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-200 rounded-lg">
          {/* Status Badge */}
          <div className={`mb-4 px-4 py-1 rounded-full text-sm font-semibold ${
            isConnected ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
          }`}>
            Status: {isConnected ? "Terhubung" : "Menunggu Koneksi"}
          </div>

          <p className="text-center text-gray-600 mb-6">{status}</p>

          {/* Render QR Code jika tersedia */}
          {qrCode && !isConnected ? (
            <div className="bg-white p-4 shadow-lg rounded-lg border">
              <QRCodeSVG value={qrCode} size={256} />
            </div>
          ) : null}

          {/* Tampilan jika sudah terhubung */}
          {isConnected && (
            <div className="text-center">
              <div className="text-6-xl mb-4">✅</div>
              <p className="text-gray-500 text-sm">
                Sistem siap mengirim notifikasi otomatis ke peserta.
              </p>
              <button 
                onClick={() => window.location.reload()} 
                className="mt-6 text-blue-600 hover:underline text-sm"
              >
                Putuskan & Reset Koneksi
              </button>
            </div>
          )}
        </div>

        <div className="mt-8 text-xs text-gray-400">
          <p>Tips: Pastikan HP Anda tetap terhubung ke internet. Gunakan fitur "Tautkan Perangkat" di aplikasi WhatsApp Anda.</p>
        </div>
      </div>
    </div>
  );
}
