"use client";

import { useState } from "react";

interface CategoryFormProps {
  initial?: { id?: number; name: string; icon: string };
  onSave: (data: { name: string; icon: string }) => Promise<void>;
  onCancel: () => void;
}

export default function CategoryForm({ initial, onSave, onCancel }: CategoryFormProps) {
  const [name, setName] = useState(initial?.name || "");
  const [icon, setIcon] = useState(initial?.icon || "📁");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    await onSave({ name: name.trim(), icon });
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
      <div className="flex gap-4">
        <div className="w-20">
          <label className="block text-xs font-medium text-slate-500 mb-1.5">图标</label>
          <input
            type="text"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-center text-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-500 mb-1.5">分类名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="输入分类名称"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
            autoFocus
          />
        </div>
      </div>
      <div className="flex gap-2 justify-end mt-4">
        <button type="button" onClick={onCancel} className="px-5 py-2.5 text-sm text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">
          取消
        </button>
        <button type="submit" disabled={saving || !name.trim()} className="px-5 py-2.5 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 transition-all shadow-sm">
          {saving ? "保存中..." : "保存"}
        </button>
      </div>
    </form>
  );
}
