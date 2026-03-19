"use client";

import { useState, useEffect, useCallback } from "react";
import LinkForm from "@/components/LinkForm";
import SortableList from "@/components/SortableList";
import AIImportDialog from "@/components/AIImportDialog";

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
  const [showAIImport, setShowAIImport] = useState(false);
  const [search, setSearch] = useState("");

  const fetchData = useCallback(async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const allLinks = categories.flatMap((c) => c.links);
  const filteredByCategory = activeCategory
    ? categories.find((c) => c.id === activeCategory)?.links || []
    : allLinks;
  const filteredLinks = search.trim()
    ? filteredByCategory.filter((l) => {
        const q = search.toLowerCase();
        return l.name.toLowerCase().includes(q) || l.url.toLowerCase().includes(q) || l.description.toLowerCase().includes(q);
      })
    : filteredByCategory;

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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">链接管理</h1>
          <p className="text-sm text-gray-400 mt-0.5">管理所有导航链接，拖拽调整排序</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAIImport(true)}
            className="px-4 py-2 bg-emerald-600 text-white text-sm rounded-md hover:bg-emerald-700 transition-colors font-medium"
          >
            AI 导入
          </button>
          <button
            onClick={() => { setShowForm(true); setEditing(null); }}
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            + 新建链接
          </button>
        </div>
      </div>

      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索链接名称、URL 或描述..."
          className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all text-sm"
        />
      </div>

      {/* 分类筛选 */}
      <div className="flex gap-1.5 mb-5 flex-wrap">
        <button
          onClick={() => setActiveCategory(null)}
          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
            !activeCategory
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-500 hover:bg-gray-50 border border-gray-200"
          }`}
        >
          全部 ({allLinks.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
              activeCategory === cat.id
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-500 hover:bg-gray-50 border border-gray-200"
            }`}
          >
            {cat.icon} {cat.name} ({cat.links.length})
          </button>
        ))}
      </div>

      {showForm && (
        <div className="mb-4">
          <LinkForm categories={categoryList} initial={activeCategory ? { name: "", url: "", description: "", categoryId: activeCategory } : undefined} onSave={handleCreate} onCancel={() => setShowForm(false)} />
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
          <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 px-4 py-3 hover:border-gray-300 transition-colors">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-900 truncate">{link.name}</span>
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded font-medium shrink-0">
                  {categories.find((c) => c.id === link.categoryId)?.name}
                </span>
              </div>
              <p className="text-xs text-gray-400 truncate mt-0.5">{link.url}</p>
            </div>
            <div className="flex items-center gap-1 ml-4 shrink-0">
              <button
                onClick={() => { setEditing(link); setShowForm(false); }}
                className="text-sm text-gray-500 hover:text-blue-600 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
              >
                编辑
              </button>
              <button
                onClick={() => handleDelete(link.id)}
                className="text-sm text-gray-400 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors"
              >
                删除
              </button>
            </div>
          </div>
        )}
      />

      {showAIImport && (
        <AIImportDialog
          categories={categoryList}
          defaultCategoryId={activeCategory}
          onDone={() => { setShowAIImport(false); fetchData(); }}
          onClose={() => setShowAIImport(false)}
        />
      )}

      {filteredLinks.length === 0 && !showForm && (
        <div className="text-center py-16">
          <p className="text-gray-400 text-sm">暂无链接，点击上方按钮创建</p>
        </div>
      )}
    </div>
  );
}
