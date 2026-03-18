"use client";

import { useState, useEffect, useCallback } from "react";
import CategoryForm from "@/components/CategoryForm";
import SortableList from "@/components/SortableList";

interface Category {
  id: number;
  name: string;
  icon: string;
  sortOrder: number;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const fetchCategories = useCallback(async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data);
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleCreate = async (data: { name: string; icon: string }) => {
    await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setShowForm(false);
    fetchCategories();
  };

  const handleUpdate = async (data: { name: string; icon: string }) => {
    if (!editing) return;
    await fetch(`/api/categories/${editing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setEditing(null);
    fetchCategories();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("确定删除该分类？分类下的所有链接也会被删除。")) return;
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
    fetchCategories();
  };

  const handleReorder = async (reordered: Category[]) => {
    setCategories(reordered);
    await fetch("/api/categories/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: reordered.map((item, index) => ({ id: item.id, sortOrder: index })),
      }),
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-800">分类管理</h1>
          <p className="text-sm text-slate-400 mt-1">管理导航分类，拖拽调整排序</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null); }}
          className="px-5 py-2.5 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200/50 font-medium"
        >
          + 新建分类
        </button>
      </div>

      {showForm && (
        <div className="mb-5">
          <CategoryForm onSave={handleCreate} onCancel={() => setShowForm(false)} />
        </div>
      )}

      {editing && (
        <div className="mb-5">
          <CategoryForm initial={editing} onSave={handleUpdate} onCancel={() => setEditing(null)} />
        </div>
      )}

      <SortableList
        items={categories}
        onReorder={handleReorder}
        renderItem={(cat) => (
          <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200/60 px-5 py-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <span className="text-2xl w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center">{cat.icon}</span>
              <span className="font-medium text-slate-800">{cat.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setEditing(cat); setShowForm(false); }}
                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
              >
                编辑
              </button>
              <button
                onClick={() => handleDelete(cat.id)}
                className="text-sm text-slate-400 hover:text-red-600 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
              >
                删除
              </button>
            </div>
          </div>
        )}
      />

      {categories.length === 0 && !showForm && (
        <div className="text-center py-20">
          <div className="text-4xl mb-3">📂</div>
          <p className="text-slate-400">暂无分类，点击上方按钮创建</p>
        </div>
      )}
    </div>
  );
}
