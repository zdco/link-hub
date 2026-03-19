"use client";

import { useState } from "react";

interface Category {
  id: number;
  name: string;
}

interface ParsedLink {
  name: string;
  url: string;
  description: string;
  selected: boolean;
}

interface Props {
  categories: Category[];
  defaultCategoryId: number | null;
  onDone: () => void;
  onClose: () => void;
}

export default function AIImportDialog({ categories, defaultCategoryId, onDone, onClose }: Props) {
  const [text, setText] = useState("");
  const [categoryId, setCategoryId] = useState<number>(defaultCategoryId || categories[0]?.id || 0);
  const [links, setLinks] = useState<ParsedLink[]>([]);
  const [step, setStep] = useState<"input" | "parsing" | "preview" | "importing">("input");
  const [error, setError] = useState("");

  const handleParse = async () => {
    if (!text.trim()) return;
    setError("");
    setStep("parsing");
    try {
      const res = await fetch("/api/parse-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "解析失败");
        setStep("input");
        return;
      }
      if (!data.links?.length) {
        setError("未识别到任何链接");
        setStep("input");
        return;
      }
      setLinks(data.links.map((l: Omit<ParsedLink, "selected">) => ({ ...l, selected: true })));
      setStep("preview");
    } catch {
      setError("请求失败，请检查网络");
      setStep("input");
    }
  };

  const handleImport = async () => {
    const selected = links.filter((l) => l.selected);
    if (!selected.length) return;
    setStep("importing");
    for (const link of selected) {
      await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: link.name,
          url: link.url,
          description: link.description,
          screenshotPath: null,
          categoryId,
        }),
      });
    }
    onDone();
  };

  const toggleAll = (checked: boolean) => {
    setLinks((prev) => prev.map((l) => ({ ...l, selected: checked })));
  };

  const toggleOne = (index: number) => {
    setLinks((prev) => prev.map((l, i) => (i === index ? { ...l, selected: !l.selected } : l)));
  };

  const selectedCount = links.filter((l) => l.selected).length;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">AI 智能导入</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none">&times;</button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {(step === "input" || step === "parsing") && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">目标分类</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  粘贴文本内容（支持书签 HTML、Markdown、纯文本等）
                </label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={10}
                  placeholder={"粘贴书签导出的 HTML、Markdown 链接列表、或任意包含链接的文本..."}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono"
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          )}

          {step === "preview" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  识别到 {links.length} 个链接，已选中 {selectedCount} 个
                </span>
                <label className="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCount === links.length}
                    onChange={(e) => toggleAll(e.target.checked)}
                    className="rounded"
                  />
                  全选
                </label>
              </div>
              <div className="space-y-2">
                {links.map((link, i) => (
                  <label
                    key={i}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      link.selected ? "border-blue-200 bg-blue-50/50" : "border-gray-200 bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={link.selected}
                      onChange={() => toggleOne(i)}
                      className="mt-0.5 rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{link.name}</p>
                      <p className="text-xs text-blue-600 truncate">{link.url}</p>
                      {link.description && (
                        <p className="text-xs text-gray-500 mt-0.5 truncate">{link.description}</p>
                      )}
                    </div>
                  </label>
                ))}
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          )}

          {step === "importing" && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-sm text-gray-500">正在导入...</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-gray-200">
          {step === "input" && (
            <>
              <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">取消</button>
              <button
                onClick={handleParse}
                disabled={!text.trim()}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                识别链接
              </button>
            </>
          )}
          {step === "parsing" && (
            <button disabled className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md opacity-50 cursor-not-allowed font-medium">
              <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2 align-middle" />
              识别中...
            </button>
          )}
          {step === "preview" && (
            <>
              <button onClick={() => { setStep("input"); setLinks([]); }} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">
                重新识别
              </button>
              <button
                onClick={handleImport}
                disabled={!selectedCount}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                导入选中 ({selectedCount})
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
