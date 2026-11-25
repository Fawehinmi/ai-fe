"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  type Skill,
  type CreateSkillPayload,
} from "@/lib/api/skills";
import { PopConfirm } from "@/components/PopConfirm";

type FormData = {
  name: string;
  category: string;
  description: string;
};

const EMPTY_FORM: FormData = { name: "", category: "Programming", description: "" };

const POPULAR_CATEGORIES = [
  "Programming",
  "Math & Statistics",
  "Machine Learning",
  "Deep Learning",
  "NLP & LLMs",
  "Data Engineering",
  "Computer Vision",
  "AI Ethics",
];

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchSkills();
  }, []);

  async function fetchSkills() {
    setLoading(true);
    try {
      const data = await getSkills();
      setSkills(data);
    } catch {
      toast.error("Failed to load skills catalog");
    } finally {
      setLoading(false);
    }
  }

  const categories = useMemo(() => {
    const set = new Set(skills.map((s) => s.category).filter(Boolean));
    return Array.from(set).sort();
  }, [skills]);

  const filteredSkills = useMemo(() => {
    return skills.filter((s) => {
      const matchCat = selectedCategory === "all" || s.category === selectedCategory;
      const matchSearch =
        searchQuery === "" ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.description && s.description.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [skills, selectedCategory, searchQuery]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(skill: Skill) {
    setEditing(skill);
    setForm({
      name: skill.name,
      category: skill.category,
      description: skill.description || "",
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.category.trim()) {
      toast.error("Skill name and category are required");
      return;
    }

    setSaving(true);
    try {
      const payload: CreateSkillPayload = {
        name: form.name.trim(),
        category: form.category.trim(),
        description: form.description.trim() || undefined,
      };

      if (editing) {
        const updated = await updateSkill(editing._id, payload);
        setSkills((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
        toast.success(`Skill "${updated.name}" updated successfully`);
      } else {
        const created = await createSkill(payload);
        setSkills((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
        toast.success(`Skill "${created.name}" created successfully`);
      }
      closeModal();
    } catch (err: any) {
      toast.error(err.message || "Failed to save skill");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteSkill(id);
      setSkills((prev) => prev.filter((s) => s._id !== id));
      toast.success("Skill deleted successfully");
    } catch {
      toast.error("Failed to delete skill");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white tracking-tight">Skills Catalog</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-500/10 text-brand-400 border border-brand-500/20">
              {skills.length} Total
            </span>
          </div>
          <p className="text-slate-400 text-sm mt-1">
            Independent skills used for prerequisites, placement quizzes, and course mastery rewards.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/skills/relationships"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold border border-slate-700 transition-all shadow-sm active:scale-95"
          >
            <span>🔗</span>
            Skill Relationships
          </Link>
          <button
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all shadow-lg shadow-brand-500/20 active:scale-95"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add New Skill
          </button>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80">
        <div className="relative flex-1 w-full">
          <svg
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search skills by name, category, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-800/80 border border-slate-700/60 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-500 transition-colors"
          />
        </div>

        {/* Category select */}
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category:</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-800 border border-slate-700/80 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
          >
            <option value="all">All Categories ({skills.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat} ({skills.filter((s) => s.category === cat).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Skills Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
        </div>
      ) : filteredSkills.length === 0 ? (
        <div className="p-12 border border-slate-800/80 bg-slate-900/40 rounded-3xl text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-500 mx-auto mb-4">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
            </svg>
          </div>
          <h3 className="text-white font-bold text-lg mb-1">No skills found</h3>
          <p className="text-slate-500 text-sm max-w-sm mx-auto mb-6">
            {searchQuery || selectedCategory !== "all"
              ? "No skills match your current search and filter criteria."
              : "Get started by adding your first skill to power placement tests and course requirements."}
          </p>
          <button
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors"
          >
            Add First Skill
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSkills.map((skill) => (
            <div
              key={skill._id}
              className="group bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 rounded-2xl p-5 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-slate-800 text-brand-400 border border-slate-700/80">
                    {skill.category}
                  </span>
                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEdit(skill)}
                      className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                      title="Edit Skill"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <PopConfirm
                      title="Delete Skill?"
                      description={`Are you sure you want to delete "${skill.name}"? This may affect courses referencing it.`}
                      onConfirm={() => handleDelete(skill._id)}
                    >
                      <button
                        disabled={deletingId === skill._id}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-colors"
                        title="Delete Skill"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </PopConfirm>
                  </div>
                </div>

                <h3 className="font-bold text-white text-lg leading-snug mb-2">{skill.name}</h3>
                <p className="text-sm text-slate-400 line-clamp-3">
                  {skill.description || "No description provided."}
                </p>

                {(skill.impliesSkills?.length ?? 0) > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-300 border border-brand-500/20">
                      ⚡ Implies {skill.impliesSkills?.length} skill(s)
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
                <span>ID: {skill._id.slice(-6)}</span>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/admin/skills/${skill._id}/questions`}
                    className="text-emerald-400 hover:text-emerald-300 font-semibold"
                  >
                    Pre-Test Questions &rarr;
                  </Link>
                  <Link
                    href="/admin/skills/relationships"
                    className="text-brand-400 hover:text-brand-300 font-semibold"
                  >
                    Configure Hierarchy &rarr;
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-white">
                {editing ? "Edit Skill" : "Create New Skill"}
              </h2>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Skill Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Python Basics, Neural Networks, Linear Algebra"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Category *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Programming, Math, Machine Learning"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-500 mb-2"
                />
                {/* Quick suggestions */}
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_CATEGORIES.map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setForm({ ...form, category: cat })}
                      className="px-2 py-1 rounded-md text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Description (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Briefly explain what this skill encompasses..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700/80 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all shadow-lg shadow-brand-500/20 disabled:opacity-50"
                >
                  {saving ? "Saving..." : editing ? "Save Changes" : "Create Skill"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
