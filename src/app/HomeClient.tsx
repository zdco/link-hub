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
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      {/* 紧凑顶栏 */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center gap-6">
          {/* 左侧标题 */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 rounded-lg hero-gradient flex items-center justify-center">
              <span className="text-white text-sm font-bold">L</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold text-slate-800 leading-tight">{title}</h1>
              <p className="text-[11px] text-slate-400 leading-tight">
                {categories.length} 个分类 · {totalLinks} 个链接
              </p>
            </div>
          </div>

          {/* 中间搜索框 */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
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
                onChange={(e) => { setQuery(e.target.value); }}
                className="w-full h-9 pl-9 pr-8 rounded-xl border border-slate-200 bg-slate-50/80 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 transition-all"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* 右侧管理入口 */}
          <Link
            href="/admin"
            className="shrink-0 text-xs text-slate-400 hover:text-indigo-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-indigo-50"
          >
            管理
          </Link>
        </div>
      </header>

      {/* 内容区域 - 全屏利用 */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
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
          <div className="text-center py-24">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-slate-400 text-lg">
              {query ? `没有找到与"${query}"匹配的链接` : "暂无链接"}
            </p>
          </div>
        )}
      </main>

      {/* 页脚 */}
      <footer className="border-t border-slate-200/60 py-5">
        <p className="text-center text-xs text-slate-400">{footer}</p>
      </footer>
    </div>
  );
}
