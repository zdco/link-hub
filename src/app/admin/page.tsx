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
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-800">链接管理</h1>
          <p className="text-sm text-slate-400 mt-1">管理所有导航链接，拖拽调整排序</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null); }}
          className="px-5 py-2.5 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200/50 font-medium"
        >
          + 新建链接
        </button>
      </div>

      {/* 分类筛选 */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setActiveCategory(null)}
          className={`px-4 py-2 text-sm rounded-xl font-medium transition-all duration-200 ${
            !activeCategory
              ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200/50"
              : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-200/60"
          }`}
        >
          全部 ({allLinks.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2 text-sm rounded-xl font-medium transition-all duration-200 ${
              activeCategory === cat.id
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200/50"
                : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-200/60"
            }`}
          >
            {cat.icon} {cat.name} ({cat.links.length})
          </button>
        ))}
      </div>

      {showForm && (
        <div className="mb-5">
          <LinkForm categories={categoryList} onSave={handleCreate} onCancel={() => setShowForm(false)} />
        </div>
      )}

      {editing && (
        <div className="mb-5">
          <LinkForm categories={categoryList} initial={editing} onSave={handleUpdate} onCancel={() => setEditing(null)} />
        </div>
      )}

      <SortableList
        items={filteredLinks}
        onReorder={handleReorder}
        renderItem={(link) => (
          <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200/60 px-5 py-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <span className="font-medium text-slate-800 truncate">{link.name}</span>
                <span className="text-xs text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full font-medium shrink-0">
                  {categories.find((c) => c.id === link.categoryId)?.name}
                </span>
              </div>
              <p className="text-sm text-slate-400 truncate mt-1">{link.url}</p>
            </div>
            <div className="flex items-center gap-3 ml-4 shrink-0">
              <button
                onClick={() => { setEditing(link); setShowForm(false); }}
                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
              >
                编辑
              </button>
              <button
                onClick={() => handleDelete(link.id)}
                className="text-sm text-slate-400 hover:text-red-600 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
              >
                删除
              </button>
            </div>
          </div>
        )}
      />

      {filteredLinks.length === 0 && !showForm && (
        <div className="text-center py-20">
          <div className="text-4xl mb-3">🔗</div>
          <p className="text-slate-400">暂无链接，点击上方按钮创建</p>
        </div>
      )}
    </div>
  );
}
