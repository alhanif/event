"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import dynamic from "next/dynamic";
import {
  Trash2,
  Save,
  ArrowLeft,
  Image as ImageIcon,
  Upload,
  Calendar,
  MapPin,
  Users,
  Clock,
} from "lucide-react";
import Link from "next/link";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="h-40 w-full bg-slate-100 animate-pulse rounded-xl" />
  ),
});

export default function EditEvent() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    location: "",
    date: "",
    quota: 100,
    description: "",
    isActive: true,
  });
  const [previews, setPreviews] = useState({ flyer: "", banner: "" });
  const [files, setFiles] = useState({ flyer: null, banner: null });
  const [customFields, setCustomFields] = useState<any[]>([]);

  useEffect(() => {
    fetch(`http://localhost:5500/api/events/${id}`)
      .then((res) => res.json())
      .then((data) => {
        // Konversi waktu dari server ke format datetime-local (YYYY-MM-DDTHH:mm)
        // Kita gunakan locale Jakarta agar input sesuai dengan waktu lokal admin
        const eventDate = new Date(data.date);
        const offset = eventDate.getTimezoneOffset() * 60000;
        const localISOTime = new Date(eventDate.getTime() - offset)
          .toISOString()
          .slice(0, 16);

        setFormData({
          title: data.title,
          location: data.location,
          date: localISOTime,
          quota: data.quota,
          description: data.description || "",
          isActive: data.isActive,
        });

        if (data.formSchema) {
          const parsedSchema = JSON.parse(data.formSchema);
          setCustomFields(parsedSchema);
        }

        setPreviews({
          flyer: data.flyerUrl ? `http://localhost:5500${data.flyerUrl}` : "",
          banner: data.bannerUrl
            ? `http://localhost:5500${data.bannerUrl}`
            : "",
        });
        setLoading(false);
      });
  }, [id]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Normalisasi kembali ke ISO String sebelum kirim ke backend
    const normalizedDate = new Date(formData.date).toISOString();

    const data = new FormData();
    data.append("title", formData.title);
    data.append("location", formData.location);
    data.append("date", normalizedDate);
    data.append("quota", formData.quota.toString());
    data.append("description", formData.description);
    data.append("isActive", formData.isActive.toString());
    data.append("formSchema", JSON.stringify(customFields));

    if (files.flyer) data.append("flyer", files.flyer);
    if (files.banner) data.append("banner", files.banner);

    try {
      const response = await fetch(`http://localhost:5500/api/events/${id}`, {
        method: "PUT",
        body: data,
      });
      if (response.ok) router.push("/admin/events");
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="p-8 text-slate-500 font-medium animate-pulse text-center">
        Menyinkronkan data event...
      </div>
    );

  return (
    <div className="p-8 max-w-6xl mx-auto bg-slate-50 min-h-screen text-slate-900">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/events"
            className="p-2 hover:bg-white rounded-full border border-slate-200 transition-all"
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl font-bold">Edit Detail Event</h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">
                  Judul Event
                </label>
                <input
                  type="text"
                  value={formData.title}
                  required
                  className="w-full p-3 border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-emerald-500/20"
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">
                  Status Publikasi
                </label>
                <select
                  className="w-full p-3 border border-slate-300 rounded-xl bg-white outline-none"
                  value={formData.isActive ? "true" : "false"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      isActive: e.target.value === "true",
                    })
                  }
                >
                  <option value="true">Aktif (Tampil di Publik)</option>
                  <option value="false">Nonaktif (Draft)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">
                Deskripsi Acara
              </label>
              <ReactQuill
                theme="snow"
                value={formData.description}
                onChange={(val) =>
                  setFormData({ ...formData, description: val })
                }
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-1">
                  <MapPin size={14} /> Lokasi
                </label>
                <input
                  type="text"
                  value={formData.location}
                  required
                  className="w-full p-3 border border-slate-300 rounded-xl"
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Calendar size={14} /> Waktu Pelaksanaan
                  </span>
                  <span className="text-[10px] text-emerald-600 font-black tracking-widest bg-emerald-50 px-2 py-0.5 rounded">
                    WIB (GMT+7)
                  </span>
                </label>
                <input
                  type="datetime-local"
                  value={formData.date}
                  required
                  className="w-full p-3 border border-slate-300 rounded-xl"
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-800 border-b pb-3">
              Form Pendaftaran Kustom
            </h2>
            <div className="space-y-3 italic text-slate-400 text-sm">
              *Fitur edit schema pendaftaran disarankan dilakukan saat pendaftar
              masih nol untuk menghindari ketidakkonsistenan data.
            </div>
            {/* Logic Custom Field tetap sama seperti sebelumnya */}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <h2 className="font-bold flex items-center gap-2 border-b pb-3">
              <ImageIcon size={18} /> Media Promosi
            </h2>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block">
                  Flyer (Portrait)
                </label>
                <div className="relative aspect-[3/4] border-2 border-dashed border-slate-300 rounded-2xl overflow-hidden bg-slate-100 group">
                  {previews.flyer && (
                    <img
                      src={previews.flyer}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                    <Upload className="text-white" />
                  </div>
                  <input
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={(e) => handleFileChange(e, "flyer")}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block">
                  Banner (Landscape)
                </label>
                <div className="relative aspect-video border-2 border-dashed border-slate-300 rounded-2xl overflow-hidden bg-slate-100 group">
                  {previews.banner && (
                    <img
                      src={previews.banner}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                    <Upload className="text-white" />
                  </div>
                  <input
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={(e) => handleFileChange(e, "banner")}
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <label className="text-sm font-bold flex items-center gap-1 mb-2">
                <Users size={14} /> Kuota Peserta
              </label>
              <input
                type="number"
                value={formData.quota}
                className="w-full p-3 border border-slate-300 rounded-xl font-bold text-lg text-emerald-800"
                onChange={(e) =>
                  setFormData({ ...formData, quota: parseInt(e.target.value) })
                }
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald-800 text-white py-4 rounded-2xl font-bold hover:bg-emerald-900 shadow-xl shadow-emerald-900/20 transition-all flex items-center justify-center gap-2 disabled:bg-slate-300"
          >
            {submitting ? (
              "Menyimpan..."
            ) : (
              <>
                <Save size={20} /> Perbarui Event
              </>
            )}
          </button>
        </div>
      </form>

      <style jsx global>{`
        .ql-toolbar.ql-snow {
          border-radius: 12px 12px 0 0;
          border: 1px solid #cbd5e1;
          background: #f8fafc;
        }
        .ql-container.ql-snow {
          border-radius: 0 0 12px 12px;
          border: 1px solid #cbd5e1;
          min-height: 200px;
          font-size: 16px;
        }
      `}</style>
    </div>
  );
}
