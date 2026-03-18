"use client";

import { useState, useEffect, useCallback } from "react";
import LinkForm from "@/components/LinkForm";
import SortableList from "@/components/SortableList";

interface Category {
  id: number;
  name: string;
  icon: string;
  links: LinkItem[];
}

interface LinkItem {
  id: number;
  name: string;
  url: string;
  description: string;
  screenshotPath: string | null;
  sortOrder: number;
  categoryId: number;
}

export default function AdminLinksPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<LinkItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const allLinks = categories.flatMap((c) => c.links);
  const filteredLinks = activeCategory
    ? categories.find((c) => c.id === activeCategory)?.links || []
    : allLinks;

  const handleCreate = async (data: { name: string; url: string; description: string; screenshotPath: string | null; categoryId: number }) => {
    await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setShowForm(false);
    fetchData();
  };

  const handleUpdate = async (data: { name: string; url: string; description: string; screenshotPath: string | null; categoryId: number }) => {
    if (!editing) return;
    await fetch(`/api/links/${editing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setEditing(null);
    fetchData();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("确定删除该链接？")) return;
    await fetch(`/api/links/${id}`, { method: "DELETE" });
    fetchData();
  };

  const handleReorder = async (reordered: LinkItem[]) => {
    // Update local state optimistically
    setCategories((prev) =>
      prev.map((cat) => {
        if (activeCategory && cat.id !== activeCategory) return cat;
        return {
          ...cat,
          links: activeCategory
            ? reordered
            : reordered.filter((l) => l.categoryId === cat.id),
        };
      })
    );
    await fetch("/api/links/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: reordered.map((item, index) => ({ id: item.id, sortOrder: index })),
      }),
    });
  };

  const categoryList = categories.map((c) => ({ id: c.id, name: c.name }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">链接管理</h1>
        <button
          onClick={() => { setShowForm(true); setEditing(null); }}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
        >
          新建链接
        </button>
      </div>

      {/* Category filter tabs */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <button
          onClick={() => setActiveCategory(null)}
          className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
            !activeCategory ? "bg-blue-100 text-blue-700" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
          }`}
        >
          全部 ({allLinks.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
              activeCategory === cat.id ? "bg-blue-100 text-blue-700" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            {cat.icon} {cat.name} ({cat.links.length})
          </button>
        ))}
      </div>

      {showForm && (
        <div className="mb-4">
          <LinkForm categories={categoryList} onSave={handleCreate} onCancel={() => setShowForm(false)} />
        </div>
      )}

      {editing && (
        <div className="mb-4">
          <LinkForm categories={categoryList} initial={editing} onSave={handleUpdate} onCancel={() => setEditing(null)} />
        </div>
      )}

      <SortableList
        items={filteredLinks}
        onReorder={handleReorder}
        renderItem={(link) => (
          <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 px-4 py-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-800 truncate">{link.name}</span>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                  {categories.find((c) => c.id === link.categoryId)?.name}
                </span>
              </div>
              <p className="text-sm text-gray-500 truncate">{link.url}</p>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <button
                onClick={() => { setEditing(link); setShowForm(false); }}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                编辑
              </button>
              <button
                onClick={() => handleDelete(link.id)}
                className="text-sm text-red-500 hover:text-red-700"
              >
                删除
              </button>
            </div>
          </div>
        )}
      />

      {filteredLinks.length === 0 && !showForm && (
        <p className="text-center text-gray-400 py-12">暂无链接，点击上方按钮创建</p>
      )}
    </div>
  );
}
