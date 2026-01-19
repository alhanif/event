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
} from "lucide-react";
import Link from "next/link";
import "react-quill-new/dist/quill.snow.css";

// Perbaikan: Deklarasi di luar untuk menghindari error Invalid Hook Call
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
        setFormData({
          title: data.title,
          location: data.location,
          date: new Date(data.date).toISOString().slice(0, 16),
          quota: data.quota,
          description: data.description || "",
          isActive: data.isActive,
        });

        // Perbaikan: Normalisasi data dari API agar options selalu menjadi Array
        if (data.formSchema) {
          const parsedSchema = JSON.parse(data.formSchema);
          const normalizedSchema = parsedSchema.map((field: any) => ({
            ...field,
            options:
              typeof field.options === "string"
                ? field.options
                    .split(",")
                    .map((o: string) => o.trim())
                    .filter((o: string) => o !== "")
                : Array.isArray(field.options)
                  ? field.options
                  : [],
          }));
          setCustomFields(normalizedSchema);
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

  // Helper: Menghindari munculnya [object Object] pada input teks
  const renderOptionsValue = (options: any) => {
    if (Array.isArray(options)) return options.join(", ");
    if (typeof options === "string") return options;
    return "";
  };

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

  const updateOptions = (fieldId: number, optionsString: string) => {
    // Simpan kembali ke state sebagai Array
    const optionsArray = optionsString.split(",").map((o) => o.trim());
    setCustomFields(
      customFields.map((f) =>
        f.id === fieldId ? { ...f, options: optionsArray } : f,
      ),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const data = new FormData();
    data.append("title", formData.title);
    data.append("location", formData.location);
    data.append("date", formData.date);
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
      <div className="p-8 text-slate-500 font-medium">Memuat data event...</div>
    );

  return (
    <div className="p-8 max-w-6xl mx-auto bg-slate-50 min-h-screen text-slate-900">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/events"
            className="p-2 hover:bg-white rounded-full border border-transparent hover:border-slate-200 transition-all"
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
                  Status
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
              <div className="bg-white rounded-xl">
                <ReactQuill
                  theme="snow"
                  value={formData.description}
                  onChange={(val) =>
                    setFormData({ ...formData, description: val })
                  }
                />
              </div>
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
                  className="w-full p-3 border border-slate-300 rounded-xl bg-white"
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-1">
                  <Calendar size={14} /> Waktu
                </label>
                <input
                  type="datetime-local"
                  value={formData.date}
                  required
                  className="w-full p-3 border border-slate-300 rounded-xl bg-white"
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* Section: Pertanyaan Pendaftaran */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-slate-800">
                Pertanyaan Pendaftaran
              </h2>
              <button
                type="button"
                onClick={() =>
                  setCustomFields([
                    ...customFields,
                    { id: Date.now(), label: "", type: "text", options: [] },
                  ])
                }
                className="text-xs bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg border border-emerald-200 font-bold"
              >
                + Tambah Input
              </button>
            </div>
            <div className="space-y-3">
              {customFields.map((field) => (
                <div
                  key={field.id}
                  className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200"
                >
                  <div className="flex gap-3">
                    <input
                      value={field.label}
                      placeholder="Label Pertanyaan"
                      className="flex-1 p-2 border border-slate-300 rounded-lg text-sm bg-white outline-none"
                      onChange={(e) =>
                        setCustomFields(
                          customFields.map((f) =>
                            f.id === field.id
                              ? { ...f, label: e.target.value }
                              : f,
                          ),
                        )
                      }
                    />
                    <select
                      className="p-2 border border-slate-300 rounded-lg text-sm bg-white"
                      value={field.type}
                      onChange={(e) =>
                        setCustomFields(
                          customFields.map((f) =>
                            f.id === field.id
                              ? { ...f, type: e.target.value }
                              : f,
                          ),
                        )
                      }
                    >
                      <option value="text">Teks</option>
                      <option value="select">Pilihan</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setCustomFields(
                          customFields.filter((f) => f.id !== field.id),
                        )
                      }
                      className="text-red-500 p-2 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  {field.type === "select" && (
                    <div className="space-y-1 animate-in slide-in-from-top-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">
                        Opsi Pilihan (Pisahkan dengan koma)
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: S, M, L, XL"
                        className="w-full p-2 border border-emerald-200 rounded-lg text-xs bg-white outline-none"
                        // Perbaikan: Gunakan helper untuk menampilkan data array sebagai string
                        value={renderOptionsValue(field.options)}
                        onChange={(e) =>
                          updateOptions(field.id, e.target.value)
                        }
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <h2 className="font-bold flex items-center gap-2 border-b pb-3">
              <ImageIcon size={18} /> Media Promosi
            </h2>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-500">
                Flyer (Portrait)
              </label>
              <div className="relative aspect-[3/4] border-2 border-dashed border-slate-300 rounded-2xl overflow-hidden bg-slate-100 group">
                {previews.flyer && (
                  <img
                    src={previews.flyer}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all cursor-pointer">
                  <Upload className="text-white" />
                </div>
                <input
                  type="file"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => handleFileChange(e, "flyer")}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-500">
                Banner (Landscape)
              </label>
              <div className="relative aspect-video border-2 border-dashed border-slate-300 rounded-2xl overflow-hidden bg-slate-100 group">
                {previews.banner && (
                  <img
                    src={previews.banner}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all cursor-pointer">
                  <Upload className="text-white" />
                </div>
                <input
                  type="file"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => handleFileChange(e, "banner")}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <label className="text-sm font-bold flex items-center gap-1 mb-2">
                <Users size={14} /> Kuota Peserta
              </label>
              <input
                type="number"
                value={formData.quota}
                className="w-full p-3 border border-slate-300 rounded-xl font-bold text-lg"
                onChange={(e) =>
                  setFormData({ ...formData, quota: parseInt(e.target.value) })
                }
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald-800 text-white py-4 rounded-2xl font-bold hover:bg-emerald-900 shadow-lg shadow-emerald-900/20 transition-all flex items-center justify-center gap-2 disabled:bg-slate-300"
          >
            {submitting ? (
              "Sedang Menyimpan..."
            ) : (
              <>
                <Save size={20} /> Simpan Perubahan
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
