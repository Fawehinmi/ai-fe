"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import {
  getLevels,
  createLevel,
  updateLevel,
  deleteLevel,
  type LearnerLevel,
  type CreateLevelPayload,
} from "@/lib/api/learner-levels";
import { PopConfirm } from "@/components/PopConfirm";

// ─── Types ────────────────────────────────────────────────────────────────────
type FormData = {
  name: string;
  description: string;
  order: string;
  isActive: boolean;
};

const EMPTY_FORM: FormData = { name: "", description: "", order: "1", isActive: true };

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function LevelsPage() {
  const [levels, setLevels] = useState<LearnerLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LearnerLevel | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Fetch levels on mount
  useEffect(() => {
    fetchLevels();
  }, []);

  async function fetchLevels() {
    setLoading(true);
    try {
      const data = await getLevels();
      setLevels(data);
    } catch {
      toast.error("Failed to load learner levels");
    } finally {
      setLoading(false);
    }
  }

  // Open modal for create or edit
  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, order: String((levels.length || 0) + 1) });
    setModalOpen(true);
  }

  function openEdit(level: LearnerLevel) {
    setEditing(level);
    setForm({
      name: level.name,
      description: level.description,
      order: String(level.order),
      isActive: level.isActive,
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
    setSaving(true);
    const payload: CreateLevelPayload = {
      name: form.name.trim(),
      description: form.description.trim(),
      order: parseInt(form.order, 10) || 1,
      isActive: form.isActive,
    };
    try {
      if (editing) {
        const updated = await updateLevel(editing._id, payload);
        setLevels((prev) =>
          prev.map((l) => (l._id === updated._id ? updated : l)).sort((a, b) => a.order - b.order)
        );
        toast.success("Level updated");
      } else {
        const created = await createLevel(payload);
        setLevels((prev) => [...prev, created].sort((a, b) => a.order - b.order));
        toast.success("Level created");
      }
      closeModal();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteLevel(id);
      setLevels((prev) => prev.filter((l) => l._id !== id));
      toast.success("Level deleted");
    } catch {
      toast.error("Failed to delete level");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleToggleActive(level: LearnerLevel) {
    try {
      const updated = await updateLevel(level._id, { isActive: !level.isActive });
      setLevels((prev) => prev.map((l) => (l._id === updated._id ? updated : l)));
      toast.success(updated.isActive ? "Level activated" : "Level deactivated");
    } catch {
      toast.error("Failed to update level");
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Learner Levels</h1>
          <p className="text-slate-400 text-sm mt-1">
            Define the progression tiers for learners on AIWIZ
          </p>
        </div>
        <button
          id="create-level-btn"
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all duration-200 shadow-[0_4px_16px_rgba(37,99,235,0.35)] hover:scale-[1.02] active:scale-[0.98]"
        >
          <PlusIcon />
          New Level
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-800/60 overflow-hidden bg-slate-900/40 backdrop-blur-sm">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Spinner />
          </div>
        ) : levels.length === 0 ? (
          <EmptyState onAdd={openCreate} />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800/60 bg-slate-900/60">
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider w-12">
                  Order
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden md:table-cell">
                  Description
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {levels.map((level) => (
                <tr
                  key={level._id}
                  className="group hover:bg-slate-800/30 transition-colors duration-150"
                >
                  <td className="px-6 py-4">
                    <span className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 font-bold text-sm flex items-center justify-center">
                      {level.order}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-white">{level.name}</p>
                    <p className="text-slate-500 text-xs mt-0.5 md:hidden line-clamp-1">
                      {level.description}
                    </p>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell">
                    <p className="text-slate-400 line-clamp-2 max-w-xs">{level.description}</p>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleActive(level)}
                      title={level.isActive ? "Click to deactivate" : "Click to activate"}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 ${
                        level.isActive
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 hover:bg-red-500/15 hover:text-red-400 hover:border-red-500/25"
                          : "bg-slate-700/50 text-slate-400 border border-slate-700 hover:bg-emerald-500/15 hover:text-emerald-400 hover:border-emerald-500/25"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${level.isActive ? "bg-emerald-400" : "bg-slate-500"}`} />
                      {level.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/levels/${level._id}/questions`}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-brand-400 hover:text-white hover:bg-brand-600/20 transition-all duration-150 border border-brand-500/20"
                      >
                        Questions
                      </Link>
                      <button
                        onClick={() => openEdit(level)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition-all duration-150"
                        title="Edit"
                      >
                        <EditIcon />
                      </button>
                      <PopConfirm title="Delete Level?" description="This cannot be undone." onConfirm={() => handleDelete(level._id)}>
                        <button
                          disabled={deletingId === level._id}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150 disabled:opacity-40"
                          title="Delete"
                        >
                          {deletingId === level._id ? <Spinner size="sm" /> : <TrashIcon />}
                        </button>
                      </PopConfirm>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <Modal title={editing ? "Edit Level" : "New Learner Level"} onClose={closeModal}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Field label="Level Name" required>
              <input
                id="level-name"
                type="text"
                placeholder="e.g. Beginner"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="admin-input"
                required
              />
            </Field>
            <Field label="Description" required>
              <textarea
                id="level-description"
                rows={3}
                placeholder="Describe what learners at this level know..."
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="admin-input resize-none"
                required
              />
            </Field>
            <Field label="Order">
              <input
                id="level-order"
                type="number"
                min={1}
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
                className="admin-input w-24"
              />
              <p className="text-xs text-slate-500 mt-1">
                Lower = displayed first (1 = Beginner)
              </p>
            </Field>
            <div className="flex items-center gap-3">
              <Toggle
                checked={form.isActive}
                onChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
                id="level-active"
              />
              <label htmlFor="level-active" className="text-sm text-slate-300 cursor-pointer">
                Active
              </label>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-400 text-sm font-medium hover:bg-slate-800/50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="level-submit-btn"
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {saving && <Spinner size="sm" />}
                {editing ? "Save Changes" : "Create Level"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800/60 rounded-2xl p-6 shadow-2xl animate-scale-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <CloseIcon />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
        {label} {required && <span className="text-brand-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  id: string;
}) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
        checked ? "bg-brand-600" : "bg-slate-700"
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
        </svg>
      </div>
      <p className="text-slate-400 font-medium">No learner levels yet</p>
      <button
        onClick={onAdd}
        className="text-sm text-brand-400 hover:text-brand-300 font-medium transition-colors"
      >
        + Create your first level
      </button>
    </div>
  );
}

function Spinner({ size = "md" }: { size?: "sm" | "md" }) {
  const s = size === "sm" ? "w-4 h-4 border-2" : "w-8 h-8 border-2";
  return (
    <div
      className={`${s} rounded-full border-slate-600 border-t-brand-500 animate-spin`}
    />
  );
}

function PlusIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}
function EditIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
