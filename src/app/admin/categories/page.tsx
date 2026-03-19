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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">分类管理</h1>
          <p className="text-sm text-gray-400 mt-0.5">管理导航分类，拖拽调整排序</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null); }}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors font-medium"
        >
          + 新建分类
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
          <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 px-4 py-3 hover:border-gray-300 transition-colors">
            <div className="flex items-center gap-3">
              <span className="text-xl w-8 h-8 bg-gray-50 rounded-md flex items-center justify-center">{cat.icon}</span>
              <span className="text-sm font-medium text-gray-900">{cat.name}</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => { setEditing(cat); setShowForm(false); }}
                className="text-sm text-gray-500 hover:text-blue-600 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
              >
                编辑
              </button>
              <button
                onClick={() => handleDelete(cat.id)}
                className="text-sm text-gray-400 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors"
              >
                删除
              </button>
            </div>
          </div>
        )}
      />

      {categories.length === 0 && !showForm && (
        <div className="text-center py-16">
          <p className="text-gray-400 text-sm">暂无分类，点击上方按钮创建</p>
        </div>
      )}
    </div>
  );
}
