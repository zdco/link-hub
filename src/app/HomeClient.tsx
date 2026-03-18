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
    <div className="min-h-screen flex flex-col">
      {/* Hero 区域 */}
      <header className="hero-gradient text-white">
        <div className="max-w-6xl mx-auto px-6 pt-12 pb-14">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
              <p className="text-white/70 text-sm mt-2">
                {subtitle} · {categories.length} 个分类 · {totalLinks} 个链接
              </p>
            </div>
            <Link
              href="/admin"
              className="text-sm text-white/50 hover:text-white/80 transition-colors px-4 py-2 rounded-xl hover:bg-white/10"
            >
              管理后台
            </Link>
          </div>
          <SearchBar onSearch={setQuery} />
        </div>
      </header>

      {/* 内容区域 */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-10">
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
      <footer className="border-t border-slate-200/60 py-6">
        <p className="text-center text-sm text-slate-400">{footer}</p>
      </footer>
    </div>
  );
}
