import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { useProjects } from "../context/useProjects";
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
    gallery: [],
    sortOrder: nextOrder,
  };
}

export const AdminPage: React.FC = () => {
  const { projects, loading, source, refreshProjects } = useProjects();
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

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
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError("");
    setAuthLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setAuthLoading(false);
    if (error) {
      setAuthError(error.message);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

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
        text: err instanceof Error ? err.message : "Failed to upload cover.",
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
        text: err instanceof Error ? err.message : "Failed to upload gallery.",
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
      gallery: form.gallery,
      sort_order: Number.isFinite(form.sortOrder) ? form.sortOrder : 0,
    };

    try {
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
        text: err instanceof Error ? err.message : "Failed to save project.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ProjectItem) => {
    if (!supabase) return;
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
            {session && (
              <>
                <button
                  type="button"
                  className="km-admin-btn km-admin-btn--ghost"
                  onClick={() => void refreshProjects()}
                  disabled={loading}
                >
                  Refresh
                </button>
                <button
                  type="button"
                  className="km-admin-btn km-admin-btn--ghost"
                  onClick={() => void handleLogout()}
                >
                  Sign out ({session.user.email})
                </button>
              </>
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
              <code>supabase/schema.sql</code> pada Supabase SQL Editor dan buat
              1 user di Supabase Authentication → Users untuk login admin.
            </p>
          </div>
        ) : authLoading ? (
          <p className="preset-body-upper">Checking session...</p>
        ) : !session ? (
          <form className="km-admin-auth-card" onSubmit={handleLogin}>
            <h2 className="km-admin-panel-title">Admin Sign In</h2>
            <p style={{ fontSize: 14, opacity: 0.75, lineHeight: 1.4 }}>
              Masuk dengan akun Supabase Auth (Authentication → Users) untuk
              mengelola project dan carousel header.
            </p>

            {authError && (
              <div className="km-admin-msg km-admin-msg--error">{authError}</div>
            )}

            <div className="km-admin-field">
              <label className="km-admin-label" htmlFor="admin-email">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                className="km-admin-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="azzamdaniswara1207@gmail.com"
              />
            </div>

            <div className="km-admin-field">
              <label className="km-admin-label" htmlFor="admin-password">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                className="km-admin-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <button type="submit" className="km-admin-btn">
              Sign In
            </button>
          </form>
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
                            {item.services[0]} · {item.services[1]} — /projects/
                            {item.slug}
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
                    {SERVICES.map((svc) => (
                      <option key={svc} value={svc} />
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
          </>
        )}
      </div>
    </div>
  );
};
