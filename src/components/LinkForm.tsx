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
    <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">链接名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：GitLab"
            className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all text-sm"
            autoFocus
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">URL</label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all text-sm"
          />
        </div>
      </div>
      <div className="mt-3">
        <label className="block text-xs text-gray-500 mb-1">描述</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="简短描述（可选）"
          className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all text-sm"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">所属分类</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white text-sm"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">截图</label>
          <div className="flex items-center gap-2">
            <label className="px-3 py-2 text-sm border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50 transition-colors text-gray-600">
              {uploading ? "上传中..." : "选择图片"}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload} className="hidden" />
            </label>
            {screenshotPath && (
              <span className="text-xs text-green-600">已上传</span>
            )}
          </div>
        </div>
      </div>
      <div className="flex gap-2 justify-end mt-4">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-50 rounded-md transition-colors">
          取消
        </button>
        <button type="submit" disabled={saving || !name.trim() || !url.trim()} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-40 transition-colors">
          {saving ? "保存中..." : "保存"}
        </button>
      </div>
    </form>
  );
}
