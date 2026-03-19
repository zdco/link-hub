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
    <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex gap-3">
        <div className="w-16">
          <label className="block text-xs text-gray-500 mb-1">图标</label>
          <input
            type="text"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-full px-2 py-2 border border-gray-200 rounded-md text-center text-lg focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs text-gray-500 mb-1">分类名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="输入分类名称"
            className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all text-sm"
            autoFocus
          />
        </div>
      </div>
      <div className="flex gap-2 justify-end mt-3">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-50 rounded-md transition-colors">
          取消
        </button>
        <button type="submit" disabled={saving || !name.trim()} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-40 transition-colors">
          {saving ? "保存中..." : "保存"}
        </button>
      </div>
    </form>
  );
}
