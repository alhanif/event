"use client";
import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Plus,
  Trash2,
  Save,
  ArrowLeft,
  Image as ImageIcon,
  FileText,
  Upload,
  Calendar,
  MapPin,
  Users,
} from "lucide-react";

// Import Rich Text Editor secara dinamis (Client-side only)
import "react-quill-new/dist/quill.snow.css";
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="h-40 w-full bg-slate-100 animate-pulse rounded-xl" />
  ),
});

export default function CreateEvent() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // 1. State Data Teks
  const [formData, setFormData] = useState({
    title: "",
    location: "",
    date: "",
    quota: 100,
    description: "",
  });

  // 2. State Media & Preview
  const [files, setFiles] = useState<{
    flyer: File | null;
    banner: File | null;
  }>({
    flyer: null,
    banner: null,
  });
  const [previews, setPreviews] = useState({ flyer: "", banner: "" });

  // 3. State Custom Form Schema
  const [customFields, setCustomFields] = useState<any[]>([]);

  // Handler File Upload
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "flyer" | "banner",
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      setFiles((prev) => ({ ...prev, [type]: file }));
      setPreviews((prev) => ({ ...prev, [type]: URL.createObjectURL(file) }));
    }
  };

  // Handler Custom Form
  const addField = () => {
    setCustomFields([
      ...customFields,
      { id: Date.now(), label: "", type: "text", options: "" },
    ]);
  };

  const removeField = (id: number) => {
    setCustomFields(customFields.filter((f) => f.id !== id));
  };

  const updateField = (id: number, key: string, value: string) => {
    setCustomFields(
      customFields.map((f) => (f.id === id ? { ...f, [key]: value } : f)),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append("title", formData.title);
    data.append("location", formData.location);
    data.append("date", formData.date);
    data.append("quota", formData.quota.toString());
    data.append("description", formData.description);
    data.append("formSchema", JSON.stringify(customFields));

    if (files.flyer) data.append("flyer", files.flyer);
    if (files.banner) data.append("banner", files.banner);

    try {
      const response = await fetch("http://localhost:5500/api/events", {
        method: "POST",
        body: data,
      });

      if (response.ok) router.push("/admin/events");
    } catch (error) {
      console.error("Error saving event:", error);
    } finally {
      setLoading(false);
    }
  };

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, false] }],
      ["bold", "italic", "underline"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["link", "clean"],
    ],
  };

  return (
    <div className="p-8 max-w-6xl mx-auto bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/events"
            className="p-2 hover:bg-white rounded-full text-slate-600 border border-transparent hover:border-slate-200 transition-all"
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            Publikasikan Event Baru
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        {/* KOLOM KIRI: Detail Konten */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b pb-3 text-emerald-800">
              <FileText size={20} /> Informasi Acara
            </h2>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700">
                  Nama Acara
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Seminar Internasional Teknologi"
                  className="w-full p-3 border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700">
                  Deskripsi Acara
                </label>
                <div className="bg-white rounded-xl text-slate-900">
                  <ReactQuill
                    theme="snow"
                    value={formData.description}
                    onChange={(content) =>
                      setFormData({ ...formData, description: content })
                    }
                    placeholder="Tulis detail acara..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                    <MapPin size={14} /> Lokasi
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nama Tempat/Gedung"
                    className="w-full p-3 border border-slate-300 rounded-xl text-slate-900"
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                    <Calendar size={14} /> Waktu Pelaksanaan
                  </label>
                  <input
                    type="datetime-local"
                    required
                    className="w-full p-3 border border-slate-300 rounded-xl text-slate-900"
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Custom Form Builder */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="text-lg font-bold text-slate-800">
                Pendaftaran Kustom
              </h2>
              <button
                type="button"
                onClick={addField}
                className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-2 rounded-lg hover:bg-emerald-100 transition-colors flex items-center gap-1 font-bold"
              >
                <Plus size={14} /> Tambah Input
              </button>
            </div>
            <div className="space-y-3">
              {customFields.map((field) => (
                <div
                  key={field.id}
                  className="flex gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 border-dashed"
                >
                  <input
                    placeholder="Contoh: Ukuran Baju"
                    className="flex-1 p-2 text-sm border border-slate-300 rounded-lg text-slate-900"
                    onChange={(e) =>
                      updateField(field.id, "label", e.target.value)
                    }
                  />
                  <select
                    className="p-2 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white"
                    onChange={(e) =>
                      updateField(field.id, "type", e.target.value)
                    }
                  >
                    <option value="text">Teks</option>
                    <option value="select">Pilihan Ganda</option>
                    <option value="number">Angka</option>
                  </select>
                  {field.type === "select" && (
                    <input
                      placeholder="Opsi (S,M,L)"
                      className="flex-1 p-2 text-sm border border-slate-300 rounded-lg text-slate-900"
                      onChange={(e) =>
                        updateField(field.id, "options", e.target.value)
                      }
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => removeField(field.id)}
                    className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {customFields.length === 0 && (
                <p className="text-center text-slate-400 text-xs py-4 italic">
                  Hanya mengumpulkan Nama & WhatsApp (Default)
                </p>
              )}
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: Media & Submit */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b pb-3 text-emerald-800">
              <ImageIcon size={20} /> Media Promosi
            </h2>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                Flyer (Portrait)
              </label>
              <div className="relative group border-2 border-dashed border-slate-300 rounded-2xl overflow-hidden bg-slate-50 aspect-[3/4] flex flex-col items-center justify-center text-slate-400">
                {previews.flyer ? (
                  <img
                    src={previews.flyer}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <Upload size={30} className="mb-2" />
                    <span className="text-[10px] uppercase font-bold tracking-widest">
                      Upload Flyer
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => handleFileChange(e, "flyer")}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                Banner (Landscape)
              </label>
              <div className="relative group border-2 border-dashed border-slate-300 rounded-2xl overflow-hidden bg-slate-50 aspect-video flex flex-col items-center justify-center text-slate-400">
                {previews.banner ? (
                  <img
                    src={previews.banner}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <Upload size={30} className="mb-2" />
                    <span className="text-[10px] uppercase font-bold tracking-widest">
                      Upload Banner
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => handleFileChange(e, "banner")}
                />
              </div>
            </div>

            <div className="pt-4 border-t">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-1 mb-2">
                <Users size={14} /> Kuota Peserta
              </label>
              <input
                type="number"
                required
                defaultValue={100}
                className="w-full p-3 border border-slate-300 rounded-xl text-slate-900 text-lg font-bold"
                onChange={(e) =>
                  setFormData({ ...formData, quota: parseInt(e.target.value) })
                }
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-800 text-white py-4 rounded-2xl font-bold hover:bg-emerald-900 shadow-xl shadow-emerald-900/10 transition-all flex items-center justify-center gap-2 disabled:bg-slate-300"
          >
            {loading ? (
              "Sedang Menyimpan..."
            ) : (
              <>
                <Save size={20} /> Publikasikan Sekarang
              </>
            )}
          </button>
        </div>
      </form>

      {/* Styles untuk Quill agar tampil cantik */}
      <style jsx global>{`
        .ql-toolbar.ql-snow {
          border: 1px solid #cbd5e1;
          border-top-left-radius: 12px;
          border-top-right-radius: 12px;
          background: #f8fafc;
        }
        .ql-container.ql-snow {
          border: 1px solid #cbd5e1;
          border-bottom-left-radius: 12px;
          border-bottom-right-radius: 12px;
          min-height: 180px;
          font-size: 16px;
        }
      `}</style>
    </div>
  );
}
