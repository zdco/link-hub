"use client";

import { useState, useEffect, useCallback } from "react";
import CategoryForm from "@/components/CategoryForm";
import SortableList from "@/components/SortableList";

interface Category {
  id: number;
  name: string;
  icon: string;
  sortOrder: number;
  _count?: { links: number };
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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">分类管理</h1>
        <button
          onClick={() => { setShowForm(true); setEditing(null); }}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
        >
          新建分类
        </button>
      </div>

      {showForm && (
        <div className="mb-4">
          <CategoryForm onSave={handleCreate} onCancel={() => setShowForm(false)} />
        </div>
      )}

      {editing && (
        <div className="mb-4">
          <CategoryForm initial={editing} onSave={handleUpdate} onCancel={() => setEditing(null)} />
        </div>
      )}

      <SortableList
        items={categories}
        onReorder={handleReorder}
        renderItem={(cat) => (
          <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="text-xl">{cat.icon}</span>
              <span className="font-medium text-gray-800">{cat.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setEditing(cat); setShowForm(false); }}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                编辑
              </button>
              <button
                onClick={() => handleDelete(cat.id)}
                className="text-sm text-red-500 hover:text-red-700"
              >
                删除
              </button>
            </div>
          </div>
        )}
      />

      {categories.length === 0 && !showForm && (
        <p className="text-center text-gray-400 py-12">暂无分类，点击上方按钮创建</p>
      )}
    </div>
  );
}
