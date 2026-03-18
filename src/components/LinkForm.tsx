"use client";

import { useState, useEffect } from "react";

interface Category {
  id: number;
  name: string;
}

interface LinkFormProps {
  categories: Category[];
  initial?: {
    id?: number;
    name: string;
    url: string;
    description: string;
    screenshotPath?: string | null;
    categoryId: number;
  };
  onSave: (data: {
    name: string;
    url: string;
    description: string;
    screenshotPath: string | null;
    categoryId: number;
  }) => Promise<void>;
  onCancel: () => void;
}

export default function LinkForm({ categories, initial, onSave, onCancel }: LinkFormProps) {
  const [name, setName] = useState(initial?.name || "");
  const [url, setUrl] = useState(initial?.url || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [screenshotPath, setScreenshotPath] = useState(initial?.screenshotPath || "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId || categories[0]?.id || 0);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!categoryId && categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok) {
        setScreenshotPath(data.path);
      } else {
        alert(data.error || "上传失败");
      }
    } catch {
      alert("上传失败");
    }
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    setSaving(true);
    await onSave({
      name: name.trim(),
      url: url.trim(),
      description: description.trim(),
      screenshotPath: screenshotPath || null,
      categoryId,
    });
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">链接名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：GitLab"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
            autoFocus
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">URL</label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
          />
        </div>
      </div>
      <div className="mt-4">
        <label className="block text-xs font-medium text-slate-500 mb-1.5">描述</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="简短描述（可选）"
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">所属分类</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(parseInt(e.target.value))}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all bg-white"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">截图</label>
          <div className="flex items-center gap-3">
            <label className="px-4 py-2.5 text-sm border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors text-slate-600">
              {uploading ? "上传中..." : "选择图片"}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload} className="hidden" />
            </label>
            {screenshotPath && (
              <div className="flex items-center gap-1.5 text-sm text-emerald-600">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                已上传
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex gap-2 justify-end mt-5">
        <button type="button" onClick={onCancel} className="px-5 py-2.5 text-sm text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">
          取消
        </button>
        <button type="submit" disabled={saving || !name.trim() || !url.trim()} className="px-5 py-2.5 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 transition-all shadow-sm">
          {saving ? "保存中..." : "保存"}
        </button>
      </div>
    </form>
  );
}
