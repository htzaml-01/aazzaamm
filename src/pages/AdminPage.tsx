import React, { useState } from "react";
import { Link } from "react-router-dom";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { useProjects, type ServiceCategory } from "../context/useProjects";
import { SERVICES, type ProjectItem } from "../data/projects";

interface FormState {
  id?: string;
  title: string;
  slug: string;
  service1: string;
  service2: string;
  coverImage: string;
  role: string;
  client: string;
  projectType: string;
  overview: string;
  projectUrl: string;
  gallery: string[];
  sortOrder: number;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (err && typeof err === "object" && "message" in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return fallback;
}

function isUuid(id?: string): boolean {
  if (!id) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    id
  );
}

function createEmptyForm(nextOrder: number): FormState {
  return {
    title: "",
    slug: "",
    service1: SERVICES[0],
    service2: SERVICES[1],
    coverImage: "",
    role: "Web Developer",
    client: "",
    projectType: "",
    overview: "",
    projectUrl: "",
    gallery: [],
    sortOrder: nextOrder,
  };
}

export const AdminPage: React.FC = () => {
  const {
    projects,
    categories,
    categoriesSource,
    categoriesError,
    loading,
    source,
    errorMessage,
    refreshProjects,
  } = useProjects();

  // CRUD state
  const minSortOrder =
    projects.length > 0
      ? Math.min(...projects.map((p) => p.sortOrder ?? 0)) - 1
      : 1;
  const [form, setForm] = useState<FormState>(() => createEmptyForm(minSortOrder));
  const [slugTouched, setSlugTouched] = useState(false);
  const [galleryUrlInput, setGalleryUrlInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState("");
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const startCreate = () => {
    setForm(createEmptyForm(minSortOrder));
    setSlugTouched(false);
    setStatusMsg(null);
  };

  const startEdit = (item: ProjectItem) => {
    setForm({
      id: item.id,
      title: item.title,
      slug: item.slug,
      service1: item.services[0] || SERVICES[0],
      service2: item.services[1] || SERVICES[1],
      coverImage: item.coverImage,
      role: item.role,
      client: item.client,
      projectType: item.projectType,
      overview: item.overview,
      projectUrl: item.projectUrl || "",
      gallery: item.gallery,
      sortOrder: item.sortOrder ?? 0,
    });
    setSlugTouched(true);
    setStatusMsg(null);
  };

  const uploadFileToStorage = async (file: File): Promise<string> => {
    if (!supabase) throw new Error("Supabase not configured.");
    const ext = file.name.split(".").pop() || "jpg";
    const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from("project-media")
      .upload(filePath, file, { upsert: false });
    if (error) throw error;
    const { data } = supabase.storage.from("project-media").getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setStatusMsg(null);
    try {
      const publicUrl = await uploadFileToStorage(file);
      setForm((prev) => ({ ...prev, coverImage: publicUrl }));
      setStatusMsg({ type: "ok", text: "Cover image uploaded." });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: getErrorMessage(err, "Failed to upload cover."),
      });
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    setStatusMsg(null);
    try {
      const urls = await Promise.all(files.map(uploadFileToStorage));
      setForm((prev) => ({ ...prev, gallery: [...prev.gallery, ...urls] }));
      setStatusMsg({
        type: "ok",
        text: `${urls.length} gallery image(s) uploaded.`,
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: getErrorMessage(err, "Failed to upload gallery."),
      });
    } finally {
      setUploadingGallery(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setStatusMsg(null);

    const finalSlug = slugify(form.slug || form.title);
    if (!form.title.trim() || !finalSlug || !form.coverImage.trim()) {
      setStatusMsg({
        type: "error",
        text: "Title, slug, and cover image are required.",
      });
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      slug: finalSlug,
      service_1: form.service1.trim() || "Frontend Engineering",
      service_2: form.service2.trim() || "Full-Stack Web",
      cover_image: form.coverImage.trim(),
      role: form.role.trim() || "Web Developer",
      client: form.client.trim() || form.title.trim(),
      project_type: form.projectType.trim() || "Web Application",
      overview: form.overview.trim(),
      project_url: form.projectUrl.trim(),
      gallery: form.gallery,
      sort_order: Number.isFinite(form.sortOrder) ? form.sortOrder : 0,
    };

    try {
      if (form.id && !isUuid(form.id)) {
        throw new Error(
          "Data masih menggunakan FALLBACK (belum terhubung ke tabel Supabase). Pastikan supabase/schema.sql sudah dijalankan di Supabase SQL Editor lalu klik Refresh."
        );
      }

      if (form.id) {
        const { error } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", form.id);
        if (error) throw error;
        setStatusMsg({ type: "ok", text: "Project updated." });
      } else {
        const { error } = await supabase.from("projects").insert(payload);
        if (error) throw error;
        setStatusMsg({
          type: "ok",
          text: "Project added and synced to Header 3D Carousel (Top 7).",
        });
        setForm(createEmptyForm(minSortOrder - 1));
        setSlugTouched(false);
      }
      await refreshProjects();
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: getErrorMessage(err, "Failed to save project."),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ProjectItem) => {
    if (!supabase) return;
    if (!isUuid(item.id)) {
      setStatusMsg({
        type: "error",
        text: "Data masih FALLBACK (belum terhubung ke Supabase). Jalankan supabase/schema.sql di SQL Editor lalu klik Refresh.",
      });
      return;
    }
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    setStatusMsg(null);
    const { error } = await supabase.from("projects").delete().eq("id", item.id);
    if (error) {
      setStatusMsg({ type: "error", text: error.message });
      return;
    }
    if (form.id === item.id) {
      startCreate();
    }
    setStatusMsg({ type: "ok", text: `"${item.title}" deleted.` });
    await refreshProjects();
  };

  const handleSwapOrder = async (index: number, direction: -1 | 1) => {
    if (!supabase) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const current = projects[index];
    const target = projects[targetIndex];
    if (!isUuid(current.id) || !isUuid(target.id)) {
      setStatusMsg({
        type: "error",
        text: "Data masih FALLBACK (belum terhubung ke Supabase). Jalankan supabase/schema.sql di SQL Editor lalu klik Refresh.",
      });
      return;
    }
    const currentOrder = current.sortOrder ?? index + 1;
    const targetOrder = target.sortOrder ?? targetIndex + 1;

    // Ensure distinct values if both happened to share the same sort_order
    const nextForCurrent =
      currentOrder === targetOrder ? targetIndex + 1 : targetOrder;
    const nextForTarget =
      currentOrder === targetOrder ? index + 1 : currentOrder;

    const [resA, resB] = await Promise.all([
      supabase
        .from("projects")
        .update({ sort_order: nextForCurrent })
        .eq("id", current.id),
      supabase
        .from("projects")
        .update({ sort_order: nextForTarget })
        .eq("id", target.id),
    ]);

    if (resA.error || resB.error) {
      setStatusMsg({
        type: "error",
        text: resA.error?.message || resB.error?.message || "Reorder failed.",
      });
      return;
    }
    await refreshProjects();
  };

  const addGalleryUrl = () => {
    const clean = galleryUrlInput.trim();
    if (!clean) return;
    setForm((prev) => ({ ...prev, gallery: [...prev.gallery, clean] }));
    setGalleryUrlInput("");
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const name = newCategoryName.trim();
    if (!name) return;
    if (categoriesSource !== "supabase") {
      setStatusMsg({
        type: "error",
        text: "Tabel services belum ada di Supabase. Jalankan ulang supabase/schema.sql di SQL Editor lalu klik Refresh.",
      });
      return;
    }

    const nextOrder =
      categories.length > 0
        ? Math.max(...categories.map((c) => c.sortOrder)) + 1
        : 1;
    const { error } = await supabase
      .from("services")
      .insert({ name, sort_order: nextOrder });

    if (error) {
      setStatusMsg({ type: "error", text: error.message });
      return;
    }
    setNewCategoryName("");
    setStatusMsg({ type: "ok", text: `Filter "${name}" ditambahkan.` });
    await refreshProjects();
  };

  const handleRenameCategory = async (cat: ServiceCategory) => {
    if (!supabase) return;
    if (categoriesSource !== "supabase") {
      setStatusMsg({
        type: "error",
        text: "Tabel services belum tersambung ke Supabase. Jalankan supabase/schema.sql di SQL Editor lalu klik Refresh.",
      });
      setEditingCatId(null);
      return;
    }
    const nextName = editingCatName.trim();
    if (!nextName) {
      setEditingCatId(null);
      return;
    }
    if (nextName === cat.name) {
      setEditingCatId(null);
      return;
    }

    const { data, error } = await supabase
      .from("services")
      .update({ name: nextName })
      .eq("id", cat.id)
      .select("id");
    if (error) {
      setStatusMsg({ type: "error", text: error.message });
      return;
    }
    if (!data || data.length === 0) {
      setStatusMsg({
        type: "error",
        text: "Gagal mengubah filter (RLS policy memblokir update). Jalankan ulang supabase/schema.sql.",
      });
      return;
    }

    // Keep matching project service tags in sync
    await Promise.all([
      supabase
        .from("projects")
        .update({ service_1: nextName })
        .eq("service_1", cat.name),
      supabase
        .from("projects")
        .update({ service_2: nextName })
        .eq("service_2", cat.name),
    ]);

    setEditingCatId(null);
    setStatusMsg({
      type: "ok",
      text: `Filter "${cat.name}" diubah menjadi "${nextName}".`,
    });
    await refreshProjects();
  };

  const handleDeleteCategory = async (cat: ServiceCategory) => {
    if (!supabase) return;
    if (categoriesSource !== "supabase") {
      setStatusMsg({
        type: "error",
        text: "Tabel services belum tersambung ke Supabase. Jalankan supabase/schema.sql di SQL Editor lalu klik Refresh.",
      });
      return;
    }
    const { data, error } = await supabase
      .from("services")
      .delete()
      .eq("id", cat.id)
      .select("id");
    if (error) {
      setStatusMsg({ type: "error", text: error.message });
      return;
    }
    if (!data || data.length === 0) {
      setStatusMsg({
        type: "error",
        text: "Gagal menghapus filter (tidak ada row terhapus / RLS memblokir delete). Jalankan ulang supabase/schema.sql.",
      });
      return;
    }
    setStatusMsg({ type: "ok", text: `Filter "${cat.name}" dihapus.` });
    await refreshProjects();
  };

  const handleSwapCategory = async (index: number, direction: -1 | 1) => {
    if (!supabase) return;
    if (categoriesSource !== "supabase") {
      setStatusMsg({
        type: "error",
        text: "Tabel services belum tersambung ke Supabase. Jalankan supabase/schema.sql di SQL Editor lalu klik Refresh.",
      });
      return;
    }
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const current = categories[index];
    const target = categories[targetIdx];

    const nextA =
      current.sortOrder === target.sortOrder ? targetIdx + 1 : target.sortOrder;
    const nextB =
      current.sortOrder === target.sortOrder ? index + 1 : current.sortOrder;

    const [resA, resB] = await Promise.all([
      supabase.from("services").update({ sort_order: nextA }).eq("id", current.id),
      supabase.from("services").update({ sort_order: nextB }).eq("id", target.id),
    ]);
    if (resA.error || resB.error) {
      setStatusMsg({
        type: "error",
        text: resA.error?.message || resB.error?.message || "Reorder gagal.",
      });
      return;
    }
    await refreshProjects();
  };

  return (
    <div className="km-admin-page">
      <div className="km-admin-container">
        <header className="km-admin-header">
          <div>
            <p className="preset-tag" style={{ opacity: 0.7, marginBottom: 8 }}>
              Portfolio CMS — Azzam Daniswara
            </p>
            <h1 className="km-admin-title">Projects Admin</h1>
          </div>

          <div className="km-admin-actions">
            <Link to="/" className="km-admin-btn km-admin-btn--ghost">
              ← View Site
            </Link>
            {isSupabaseConfigured && (
              <button
                type="button"
                className="km-admin-btn km-admin-btn--ghost"
                onClick={() => void refreshProjects()}
                disabled={loading}
              >
                Refresh
              </button>
            )}
          </div>
        </header>

        {!isSupabaseConfigured ? (
          <div className="km-admin-banner">
            <p className="preset-body-upper">Supabase Belum Dikonfigurasi</p>
            <p style={{ fontSize: 14, lineHeight: 1.5, opacity: 0.8 }}>
              Tambahkan <code>VITE_SUPABASE_URL</code> dan{" "}
              <code>VITE_SUPABASE_ANON_KEY</code> ke file <code>.env</code>{" "}
              (lokal) atau Environment Variables di Vercel, lalu jalankan SQL di{" "}
              <code>supabase/schema.sql</code> pada Supabase SQL Editor.
            </p>
          </div>
        ) : (
          <>
            <div className="km-admin-banner">
              <p className="preset-body-upper">
                Header 3D Carousel: Menampilkan {Math.min(projects.length, 7)}{" "}
                dari {projects.length} project (Maksimal 7 Teratas)
              </p>
              <p style={{ fontSize: 14, opacity: 0.75 }}>
                Sumber data: <strong>{source.toUpperCase()}</strong>. Gunakan
                tombol ↑ / ↓ untuk mengatur urutan—hanya posisi{" "}
                <strong>#1 s/d #7</strong> yang tampil pada carousel 3D di
                header, sedangkan semuanya tetap tampil di Selected Projects &
                halaman /projects.
              </p>
            </div>

            {errorMessage && (
              <div className="km-admin-msg km-admin-msg--error">
                <strong>Supabase Error:</strong> {errorMessage}
              </div>
            )}

            {statusMsg && (
              <div
                className={`km-admin-msg ${
                  statusMsg.type === "error"
                    ? "km-admin-msg--error"
                    : "km-admin-msg--ok"
                }`}
              >
                {statusMsg.text}
              </div>
            )}

            <div className="km-admin-grid">
              {/* LEFT: PROJECTS LIST */}
              <section className="km-admin-panel">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <h2 className="km-admin-panel-title">
                    All Projects ({projects.length})
                  </h2>
                  <button
                    type="button"
                    className="km-admin-btn km-admin-btn--sm"
                    onClick={startCreate}
                  >
                    + New Project
                  </button>
                </div>

                {categoriesError && (
                <div className="km-admin-msg km-admin-msg--error">
                  <strong>Supabase Services Error:</strong> {categoriesError} —
                  Jalankan isi terbaru <code>supabase/schema.sql</code> di
                  Supabase SQL Editor lalu klik Refresh.
                </div>
              )}

              <div className="km-admin-list">
                  {projects.map((item, idx) => {
                    const inCarousel = idx < 7;
                    return (
                      <div
                        key={item.id}
                        className={`km-admin-item ${
                          form.id === item.id ? "km-admin-item--active" : ""
                        }`}
                      >
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="km-admin-thumb"
                        />
                        <div className="km-admin-item-info">
                          <div className="km-admin-item-top">
                            <span
                              style={{
                                fontSize: 12,
                                fontWeight: 700,
                                opacity: 0.6,
                              }}
                            >
                              #{idx + 1}
                            </span>
                            <strong style={{ fontSize: 15 }}>
                              {item.title}
                            </strong>
                            <span
                              className={`km-admin-badge ${
                                inCarousel
                                  ? "km-admin-badge--hero"
                                  : "km-admin-badge--archive"
                              }`}
                            >
                              {inCarousel ? "Header Carousel" : "Archive Only"}
                            </span>
                          </div>
                          <span style={{ fontSize: 12, opacity: 0.7 }}>
                            {item.services[0]} · {item.services[1]} —{" "}
                            {item.projectUrl || "Belum ada URL"}
                          </span>
                        </div>

                        <div className="km-admin-item-actions">
                          <button
                            type="button"
                            className="km-admin-btn km-admin-btn--ghost km-admin-btn--sm"
                            title="Move up"
                            disabled={idx === 0}
                            onClick={() => void handleSwapOrder(idx, -1)}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="km-admin-btn km-admin-btn--ghost km-admin-btn--sm"
                            title="Move down"
                            disabled={idx === projects.length - 1}
                            onClick={() => void handleSwapOrder(idx, 1)}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="km-admin-btn km-admin-btn--ghost km-admin-btn--sm"
                            onClick={() => startEdit(item)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="km-admin-btn km-admin-btn--danger km-admin-btn--sm"
                            onClick={() => void handleDelete(item)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* RIGHT: ADD / EDIT FORM */}
              <section className="km-admin-panel">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <h2 className="km-admin-panel-title">
                    {form.id ? `Edit: ${form.title}` : "Add New Project"}
                  </h2>
                  {form.id && (
                    <button
                      type="button"
                      className="km-admin-btn km-admin-btn--ghost km-admin-btn--sm"
                      onClick={startCreate}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <form className="km-admin-form" onSubmit={handleSave}>
                  <datalist id="km-services-list">
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name} />
                    ))}
                  </datalist>

                  <div className="km-admin-row-2">
                    <div className="km-admin-field">
                      <label className="km-admin-label" htmlFor="p-title">
                        Project Title *
                      </label>
                      <input
                        id="p-title"
                        className="km-admin-input"
                        required
                        value={form.title}
                        onChange={(e) => {
                          const title = e.target.value;
                          setForm((prev) => ({
                            ...prev,
                            title,
                            slug: slugTouched ? prev.slug : slugify(title),
                          }));
                        }}
                        placeholder="Contoh: Kopi Nusantara"
                      />
                    </div>

                    <div className="km-admin-field">
                      <label className="km-admin-label" htmlFor="p-slug">
                        URL Slug *
                      </label>
                      <input
                        id="p-slug"
                        className="km-admin-input"
                        required
                        value={form.slug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setForm((prev) => ({
                            ...prev,
                            slug: slugify(e.target.value),
                          }));
                        }}
                        placeholder="kopi-nusantara"
                      />
                    </div>
                  </div>

                  <div className="km-admin-field">
                    <label className="km-admin-label" htmlFor="p-url">
                      Live Website URL (diklik langsung buka link ini)
                    </label>
                    <input
                      id="p-url"
                      className="km-admin-input"
                      value={form.projectUrl}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          projectUrl: e.target.value,
                        }))
                      }
                      placeholder="https://website-project.vercel.app"
                    />
                  </div>

                  <div className="km-admin-row-2">
                    <div className="km-admin-field">
                      <label className="km-admin-label" htmlFor="p-svc1">
                        Service 1
                      </label>
                      <input
                        id="p-svc1"
                        list="km-services-list"
                        className="km-admin-input"
                        value={form.service1}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, service1: e.target.value }))
                        }
                      />
                    </div>

                    <div className="km-admin-field">
                      <label className="km-admin-label" htmlFor="p-svc2">
                        Service 2
                      </label>
                      <input
                        id="p-svc2"
                        list="km-services-list"
                        className="km-admin-input"
                        value={form.service2}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, service2: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="km-admin-row-2">
                    <div className="km-admin-field">
                      <label className="km-admin-label" htmlFor="p-client">
                        Client
                      </label>
                      <input
                        id="p-client"
                        className="km-admin-input"
                        value={form.client}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, client: e.target.value }))
                        }
                        placeholder="PT Nusantara Digital"
                      />
                    </div>

                    <div className="km-admin-field">
                      <label className="km-admin-label" htmlFor="p-type">
                        Project Type
                      </label>
                      <input
                        id="p-type"
                        className="km-admin-input"
                        value={form.projectType}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            projectType: e.target.value,
                          }))
                        }
                        placeholder="SaaS Web App / E-Commerce"
                      />
                    </div>
                  </div>

                  <div className="km-admin-row-2">
                    <div className="km-admin-field">
                      <label className="km-admin-label" htmlFor="p-role">
                        Role
                      </label>
                      <input
                        id="p-role"
                        className="km-admin-input"
                        value={form.role}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, role: e.target.value }))
                        }
                      />
                    </div>

                    <div className="km-admin-field">
                      <label className="km-admin-label" htmlFor="p-order">
                        Sort Order (kecil = prioritas teratas)
                      </label>
                      <input
                        id="p-order"
                        type="number"
                        className="km-admin-input"
                        value={form.sortOrder}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            sortOrder: Number(e.target.value),
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="km-admin-field">
                    <label className="km-admin-label" htmlFor="p-cover">
                      Cover Image URL * (atau upload file)
                    </label>
                    <input
                      id="p-cover"
                      className="km-admin-input"
                      required
                      value={form.coverImage}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, coverImage: e.target.value }))
                      }
                      placeholder="https://... atau /images/..."
                    />
                    <div className="km-admin-upload-row">
                      <label className="km-admin-btn km-admin-btn--ghost km-admin-btn--sm">
                        {uploadingCover ? "Uploading..." : "Upload Cover Image"}
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          disabled={uploadingCover}
                          onChange={handleCoverUpload}
                        />
                      </label>
                    </div>
                    {form.coverImage && (
                      <img
                        src={form.coverImage}
                        alt="Cover preview"
                        className="km-admin-preview"
                      />
                    )}
                  </div>

                  <div className="km-admin-field">
                    <label className="km-admin-label" htmlFor="p-overview">
                      Project Overview
                    </label>
                    <textarea
                      id="p-overview"
                      className="km-admin-textarea"
                      value={form.overview}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, overview: e.target.value }))
                      }
                      placeholder="Ceritakan arsitektur web, fitur, dan hasil project..."
                    />
                  </div>

                  <div className="km-admin-field">
                    <label className="km-admin-label">
                      Gallery Images ({form.gallery.length})
                    </label>
                    <div className="km-admin-upload-row">
                      <input
                        className="km-admin-input"
                        style={{ flex: 1 }}
                        value={galleryUrlInput}
                        onChange={(e) => setGalleryUrlInput(e.target.value)}
                        placeholder="Paste image URL lalu klik Add URL"
                      />
                      <button
                        type="button"
                        className="km-admin-btn km-admin-btn--ghost km-admin-btn--sm"
                        onClick={addGalleryUrl}
                      >
                        Add URL
                      </button>
                      <label className="km-admin-btn km-admin-btn--ghost km-admin-btn--sm">
                        {uploadingGallery ? "Uploading..." : "Upload Files"}
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          hidden
                          disabled={uploadingGallery}
                          onChange={handleGalleryUpload}
                        />
                      </label>
                    </div>

                    {form.gallery.length > 0 && (
                      <div className="km-admin-gallery-strip">
                        {form.gallery.map((url, idx) => (
                          <div key={`${url}-${idx}`} className="km-admin-gallery-thumb">
                            <img src={url} alt={`Gallery ${idx + 1}`} />
                            <button
                              type="button"
                              className="km-admin-gallery-remove"
                              aria-label="Remove gallery image"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  gallery: prev.gallery.filter((_, i) => i !== idx),
                                }))
                              }
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="km-admin-btn"
                    disabled={saving || uploadingCover || uploadingGallery}
                  >
                    {saving
                      ? "Saving..."
                      : form.id
                        ? "Update Project"
                        : "Create Project"}
                  </button>
                </form>
              </section>
            </div>

            {/* FILTER CATEGORIES MANAGER */}
            <section className="km-admin-panel">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div>
                  <h2 className="km-admin-panel-title">
                    Filter Categories (/projects)
                  </h2>
                  <p style={{ fontSize: 13, opacity: 0.7, marginTop: 4 }}>
                    Sumber filter:{" "}
                    <strong>{categoriesSource.toUpperCase()}</strong>. Ubah,
                    tambah, urutkan, atau hapus kategori filter yang tampil di
                    halaman /projects.
                  </p>
                </div>

                <form
                  onSubmit={handleAddCategory}
                  style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
                >
                  <input
                    className="km-admin-input"
                    style={{ width: 240 }}
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Nama filter baru (mis. SaaS)"
                  />
                  <button type="submit" className="km-admin-btn km-admin-btn--sm">
                    + Add Filter
                  </button>
                </form>
              </div>

              {categoriesError && (
                <div className="km-admin-msg km-admin-msg--error">
                  <strong>Supabase Services Error:</strong> {categoriesError} —
                  Jalankan isi terbaru <code>supabase/schema.sql</code> di
                  Supabase SQL Editor lalu klik Refresh.
                </div>
              )}

              <div className="km-admin-list">
                {categories.map((cat, idx) => (
                  <div key={cat.id} className="km-admin-item">
                    <div className="km-admin-item-info">
                      {editingCatId === cat.id ? (
                        <input
                          className="km-admin-input"
                          value={editingCatName}
                          onChange={(e) => setEditingCatName(e.target.value)}
                          autoFocus
                        />
                      ) : (
                        <div className="km-admin-item-top">
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              opacity: 0.6,
                            }}
                          >
                            #{idx + 1}
                          </span>
                          <strong style={{ fontSize: 15 }}>{cat.name}</strong>
                        </div>
                      )}
                    </div>

                    <div className="km-admin-item-actions">
                      {editingCatId === cat.id ? (
                        <>
                          <button
                            type="button"
                            className="km-admin-btn km-admin-btn--sm"
                            onClick={() => void handleRenameCategory(cat)}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="km-admin-btn km-admin-btn--ghost km-admin-btn--sm"
                            onClick={() => setEditingCatId(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="km-admin-btn km-admin-btn--ghost km-admin-btn--sm"
                            disabled={idx === 0}
                            onClick={() => void handleSwapCategory(idx, -1)}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="km-admin-btn km-admin-btn--ghost km-admin-btn--sm"
                            disabled={idx === categories.length - 1}
                            onClick={() => void handleSwapCategory(idx, 1)}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="km-admin-btn km-admin-btn--ghost km-admin-btn--sm"
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setEditingCatName(cat.name);
                            }}
                          >
                            Rename
                          </button>
                          <button
                            type="button"
                            className="km-admin-btn km-admin-btn--danger km-admin-btn--sm"
                            onClick={() => void handleDeleteCategory(cat)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
