interface LinkCardProps {
  name: string;
  url: string;
  description: string;
  screenshotPath?: string | null;
}

export default function LinkCard({ name, url, description, screenshotPath }: LinkCardProps) {
  // 从 URL 提取域名用于显示
  let domain = "";
  try {
    domain = new URL(url).hostname;
  } catch {}

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition-all duration-150"
    >
      {/* 图标区域 */}
      <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
        {screenshotPath ? (
          <img src={screenshotPath} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-lg leading-none">🔗</span>
        )}
      </div>

      {/* 文字区域 */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <h3 className="text-sm font-medium text-gray-900 group-hover:text-blue-600 truncate transition-colors">
            {name}
          </h3>
          <span className="text-[11px] text-gray-400 truncate shrink-0 hidden sm:inline">{domain}</span>
        </div>
        {description && (
          <p className="text-xs text-gray-500 truncate mt-0.5">{description}</p>
        )}
      </div>

      {/* 箭头 */}
      <svg className="w-4 h-4 text-gray-300 group-hover:text-blue-400 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
      </svg>
    </a>
  );
}
