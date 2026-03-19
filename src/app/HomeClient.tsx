"use client";

import { useState } from "react";
import CategorySection from "@/components/CategorySection";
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

interface HomeClientProps {
  categories: Category[];
  title: string;
  subtitle: string;
  footer: string;
}

export default function HomeClient({ categories, title, subtitle, footer }: HomeClientProps) {
  const [query, setQuery] = useState("");

  const filtered = query.trim()
    ? categories
        .map((cat) => {
          const q = query.toLowerCase();
          const categoryMatch = cat.name.toLowerCase().includes(q);
          return {
            ...cat,
            links: categoryMatch
              ? cat.links
              : cat.links.filter(
                  (link) =>
                    link.name.toLowerCase().includes(q) ||
                    link.description.toLowerCase().includes(q) ||
                    link.url.toLowerCase().includes(q)
                ),
          };
        })
        .filter((cat) => cat.links.length > 0)
    : categories;

  const totalLinks = categories.reduce((sum, cat) => sum + cat.links.length, 0);

  return (
    <div className="min-h-screen flex flex-col">
      {/* 顶栏 */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
          {/* 标题 */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">L</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-semibold text-gray-900 leading-tight">{title}</h1>
              <p className="text-[11px] text-gray-400 leading-tight">{subtitle}</p>
            </div>
          </div>

          {/* 搜索框 */}
          <div className="flex-1 max-w-md mx-auto">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="搜索链接..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-8 pl-9 pr-8 rounded-md border border-gray-200 bg-gray-50 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white focus:ring-1 focus:ring-blue-100 transition-all"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* 统计 + 管理入口 */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-gray-400 hidden sm:inline">
              {categories.length} 分类 · {totalLinks} 链接
            </span>
            <Link
              href="/admin"
              className="text-xs text-gray-400 hover:text-blue-600 transition-colors px-2 py-1 rounded hover:bg-blue-50"
            >
              管理
            </Link>
          </div>
        </div>
      </header>

      {/* 内容 */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6">
        {filtered.length > 0 ? (
          filtered.map((cat) => (
            <CategorySection key={cat.id} name={cat.name} icon={cat.icon} links={cat.links} />
          ))
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-400">
              {query ? `没有找到与"${query}"匹配的链接` : "暂无链接"}
            </p>
          </div>
        )}
      </main>

      {/* 页脚 */}
      <footer className="border-t border-gray-100 py-4">
        <p className="text-center text-xs text-gray-400">{footer}</p>
      </footer>
    </div>
  );
}
