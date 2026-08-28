"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  getSkills,
  getSkillRelationships,
  updateSkillRelationships,
  type Skill,
} from "@/lib/api/skills";

export default function SkillRelationshipsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkillId, setSelectedSkillId] = useState<string>("");
  const [selectedImpliedIds, setSelectedImpliedIds] = useState<string[]>([]);
  const [availableSkills, setAvailableSkills] = useState<Skill[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Load all skills on mount
  useEffect(() => {
    loadSkills();
  }, []);

  async function loadSkills() {
    setLoadingList(true);
    try {
      const data = await getSkills();
      setSkills(data);
      if (data.length > 0 && !selectedSkillId) {
        setSelectedSkillId(data[0]._id);
      }
    } catch {
      toast.error("Failed to load skills catalog");
    } finally {
      setLoadingList(false);
    }
  }

  // Load selected skill relationships whenever selectedSkillId changes
  useEffect(() => {
    if (selectedSkillId) {
      loadRelationships(selectedSkillId);
    }
  }, [selectedSkillId]);

  async function loadRelationships(id: string) {
    setLoadingDetail(true);
    try {
      const data = await getSkillRelationships(id);
      const impliedIds = (data.skill.impliesSkills ?? []).map((s) =>
        typeof s === "object" && s !== null ? (s as any)._id : s
      );
      setSelectedImpliedIds(impliedIds);
      setAvailableSkills(data.availableSkills);
    } catch {
      toast.error("Failed to load skill relationships");
    } finally {
      setLoadingDetail(false);
    }
  }

  const selectedSkill = useMemo(() => {
    return skills.find((s) => s._id === selectedSkillId);
  }, [skills, selectedSkillId]);

  const categories = useMemo(() => {
    const set = new Set(availableSkills.map((s) => s.category).filter(Boolean));
    return Array.from(set).sort();
  }, [availableSkills]);

  const filteredAvailableSkills = useMemo(() => {
    return availableSkills.filter((s) => {
      const matchCat = categoryFilter === "all" || s.category === categoryFilter;
      const matchSearch =
        searchQuery === "" ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [availableSkills, categoryFilter, searchQuery]);

  function toggleImplied(id: string) {
    setSelectedImpliedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }

  async function handleSave() {
    if (!selectedSkillId) return;
    setSaving(true);
    try {
      const updated = await updateSkillRelationships(selectedSkillId, selectedImpliedIds);
      setSkills((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      toast.success(
        `Implication hierarchy updated: "${selectedSkill?.name}" now implies ${selectedImpliedIds.length} skill(s).`
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to update skill relationships");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/skills"
              className="text-xs font-semibold text-slate-500 hover:text-white transition-colors"
            >
              &larr; Back to Skills Catalog
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Skill Implication Hierarchy</h1>
          <p className="text-slate-400 text-sm mt-1">
            Define transitive mastery implications. Mastering a higher-level skill automatically implies mastery of fundamental skills.
          </p>
        </div>

        {selectedSkill && (
          <button
            onClick={handleSave}
            disabled={saving || loadingDetail}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold shadow-lg shadow-brand-500/25 active:scale-95 disabled:opacity-50 transition-all"
          >
            {saving ? "Saving Hierarchy..." : "Save Relationships"}
          </button>
        )}
      </div>

      {loadingList ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
        </div>
      ) : skills.length === 0 ? (
        <div className="p-12 border border-slate-800 bg-slate-900/40 rounded-3xl text-center">
          <h3 className="text-white font-bold text-lg mb-2">No skills in catalog</h3>
          <p className="text-slate-500 text-sm mb-6">Create skills first before configuring relationships.</p>
          <Link
            href="/admin/skills"
            className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold text-sm"
          >
            Go to Skills
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Source Skill Selector */}
          <div className="lg:col-span-1 space-y-4">
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                1. Select Source Skill
              </h3>
              <p className="text-xs text-slate-500">
                Choose the higher-level skill for which you want to define implied foundational skills.
              </p>

              <select
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white font-semibold focus:outline-none focus:border-brand-500"
              >
                {skills.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.category})
                  </option>
                ))}
              </select>

              {selectedSkill && (
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-400 uppercase">{selectedSkill.category}</span>
                    <span className="text-[10px] text-slate-500 font-mono">ID: {selectedSkill._id.slice(-6)}</span>
                  </div>
                  <h4 className="font-bold text-white text-base">{selectedSkill.name}</h4>
                  {selectedSkill.description && (
                    <p className="text-xs text-slate-400 line-clamp-3">{selectedSkill.description}</p>
                  )}
                </div>
              )}
            </div>

            {/* Implication Summary */}
            {selectedSkill && (
              <div className="p-5 rounded-2xl bg-brand-500/5 border border-brand-500/20 space-y-3">
                <h4 className="text-xs font-bold text-brand-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span>⚡</span> Live Implication Cascade
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  When a learner masters <strong className="text-white">{selectedSkill.name}</strong>, they will automatically be granted effective eligibility for:
                </p>
                {selectedImpliedIds.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No implied skills configured.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedImpliedIds.map((id) => {
                      const s = skills.find((x) => x._id === id);
                      return (
                        <span
                          key={id}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-500/15 text-brand-300 border border-brand-500/30 flex items-center gap-1"
                        >
                          <span>✓</span> {s?.name ?? id}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Multi-select Implied Skills */}
          <div className="lg:col-span-2 space-y-4">
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-white">
                    2. Select Implied Foundational Skills
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Check all skills that are automatically considered mastered when{" "}
                    <span className="text-brand-300 font-semibold">{selectedSkill?.name}</span> is mastered.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-800 text-brand-400 border border-slate-700">
                    {selectedImpliedIds.length} Selected
                  </span>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <input
                  type="text"
                  placeholder="Search skills to imply..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full sm:flex-1 px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-xs focus:outline-none focus:border-brand-500"
                />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full sm:w-auto bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Implied Skills List */}
              {loadingDetail ? (
                <div className="flex items-center justify-center py-16">
                  <div className="w-6 h-6 rounded-full border-2 border-slate-600 border-t-brand-500 animate-spin" />
                </div>
              ) : filteredAvailableSkills.length === 0 ? (
                <div className="p-8 text-center border border-slate-800 rounded-xl bg-slate-800/30">
                  <p className="text-xs text-slate-400">No available skills found.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[480px] overflow-y-auto pr-1">
                  {filteredAvailableSkills.map((skill) => {
                    const isSelected = selectedImpliedIds.includes(skill._id);
                    return (
                      <button
                        type="button"
                        key={skill._id}
                        onClick={() => toggleImplied(skill._id)}
                        className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 group ${
                          isSelected
                            ? "bg-brand-500/15 border-brand-500/50 text-white shadow-md shadow-brand-500/10"
                            : "bg-slate-800/40 border-slate-700/60 hover:border-slate-600 text-slate-300"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isSelected
                              ? "bg-brand-500 border-brand-500 text-white"
                              : "border-slate-600 bg-slate-800 group-hover:border-slate-500"
                          }`}
                        >
                          {isSelected && (
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold leading-snug">{skill.name}</p>
                            <span className="text-[10px] uppercase font-bold text-slate-500">
                              {skill.category}
                            </span>
                          </div>
                          {skill.description && (
                            <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                              {skill.description}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
