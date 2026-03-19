"use client";

import { useState, useEffect, useCallback } from "react";

interface LogItem {
  id: number;
  action: string;
  entity: string;
  entityId: number;
  oldData: string | null;
  newData: string | null;
  ip: string;
  createdAt: string;
}

const ACTION_LABELS: Record<string, { text: string; cls: string }> = {
  CREATE: { text: "创建", cls: "bg-green-50 text-green-700" },
  UPDATE: { text: "更新", cls: "bg-blue-50 text-blue-700" },
  DELETE: { text: "删除", cls: "bg-red-50 text-red-700" },
};

const ENTITY_LABELS: Record<string, string> = {
  link: "链接",
  category: "分类",
};

function getEntityName(log: LogItem): string {
  const data = log.newData || log.oldData;
  if (!data) return "-";
  try {
    const parsed = JSON.parse(data);
    return parsed.name || "-";
  } catch {
    return "-";
  }
}

function JsonDiff({ label, data }: { label: string; data: string | null }) {
  if (!data) return null;
  let parsed;
  try {
    parsed = JSON.parse(data);
  } catch {
    return null;
  }
  return (
    <div className="flex-1 min-w-0">
      <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
      <pre className="text-xs bg-gray-50 rounded p-2 overflow-auto max-h-48 whitespace-pre-wrap break-all">
        {JSON.stringify(parsed, null, 2)}
      </pre>
    </div>
  );
}

export default function LogsPage() {
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [restoring, setRestoring] = useState<number | null>(null);
  const pageSize = 20;

  const fetchLogs = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (entity) params.set("entity", entity);
    const res = await fetch(`/api/logs?${params}`);
    const data = await res.json();
    setLogs(data.logs);
    setTotal(data.total);
  }, [page, entity]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const totalPages = Math.ceil(total / pageSize);

  const handleRestore = async (logId: number) => {
    if (!confirm("确定要恢复此条数据吗？")) return;
    setRestoring(logId);
    try {
      const res = await fetch(`/api/logs/${logId}/restore`, { method: "POST" });
      if (res.ok) {
        alert("恢复成功");
        fetchLogs();
      } else {
        const err = await res.json();
        alert(err.error || "恢复失败");
      }
    } finally {
      setRestoring(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">操作日志</h1>
          <p className="text-sm text-gray-400 mt-0.5">查看所有增删改操作记录，支持数据恢复</p>
        </div>
        <select
          value={entity}
          onChange={(e) => { setEntity(e.target.value); setPage(1); }}
          className="border border-gray-200 rounded-md px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">全部类型</option>
          <option value="link">链接</option>
          <option value="category">分类</option>
        </select>
      </div>

      <div className="space-y-2">
        {logs.map((log) => (
          <div key={log.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div
              className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`text-xs px-2 py-0.5 rounded font-medium ${ACTION_LABELS[log.action]?.cls || "bg-gray-50 text-gray-700"}`}>
                  {ACTION_LABELS[log.action]?.text || log.action}
                </span>
                <span className="text-xs text-gray-400">{ENTITY_LABELS[log.entity] || log.entity}</span>
                <span className="text-sm text-gray-900 font-medium truncate">{getEntityName(log)}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0 ml-4">
                {log.ip && <span className="text-xs text-gray-400">{log.ip}</span>}
                <span className="text-xs text-gray-400">{new Date(log.createdAt).toLocaleString("zh-CN")}</span>
                {(log.action === "DELETE" || log.action === "UPDATE") && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleRestore(log.id); }}
                    disabled={restoring === log.id}
                    className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 rounded hover:bg-blue-50 transition-colors disabled:opacity-50"
                  >
                    {restoring === log.id ? "恢复中..." : "恢复"}
                  </button>
                )}
                <span className="text-gray-300 text-xs">{expandedId === log.id ? "▲" : "▼"}</span>
              </div>
            </div>
            {expandedId === log.id && (
              <div className="border-t border-gray-100 px-4 py-3 flex gap-4">
                <JsonDiff label="变更前" data={log.oldData} />
                <JsonDiff label="变更后" data={log.newData} />
                {!log.oldData && !log.newData && (
                  <p className="text-xs text-gray-400">无详细数据</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {logs.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-400 text-sm">暂无操作日志</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="px-3 py-1.5 text-sm border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            上一页
          </button>
          <span className="text-sm text-gray-500">{page} / {totalPages}</span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages}
            className="px-3 py-1.5 text-sm border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  );
}
