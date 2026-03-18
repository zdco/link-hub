"use client";

import { useState } from "react";
import CategorySection from "@/components/CategorySection";
import SearchBar from "@/components/SearchBar";
import Link from "next/link";

interface LinkItem {
  id: number;
  name: string;
  url: string;
  description: string;
  screenshotPath: string | null;
}

interface Category {
  id: number;
  name: string;
  icon: string;
  links: LinkItem[];
}

export default function HomeClient({ categories }: { categories: Category[] }) {
  const [query, setQuery] = useState("");

  const filtered = query.trim()
    ? categories
        .map((cat) => ({
          ...cat,
          links: cat.links.filter(
            (link) =>
              link.name.toLowerCase().includes(query.toLowerCase()) ||
              link.description.toLowerCase().includes(query.toLowerCase()) ||
              link.url.toLowerCase().includes(query.toLowerCase())
          ),
        }))
        .filter((cat) => cat.links.length > 0)
    : categories;

  const totalLinks = categories.reduce((sum, cat) => sum + cat.links.length, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">🏠 Link Hub</h1>
              <p className="text-gray-500 text-sm mt-1">
                {categories.length} 个分类 · {totalLinks} 个链接
              </p>
            </div>
            <Link
              href="/admin"
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              管理
            </Link>
          </div>
          <SearchBar onSearch={setQuery} />
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {filtered.length > 0 ? (
          filtered.map((cat) => (
            <CategorySection
              key={cat.id}
              name={cat.name}
              icon={cat.icon}
              links={cat.links}
            />
          ))
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">
              {query ? "没有找到匹配的链接" : "暂无链接"}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
