interface LinkCardProps {
  name: string;
  url: string;
  description: string;
  screenshotPath?: string | null;
}

export default function LinkCard({ name, url, description, screenshotPath }: LinkCardProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="link-card group block rounded-2xl border border-slate-200/60 bg-white overflow-hidden"
    >
      <div className="h-36 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center overflow-hidden relative">
        {screenshotPath ? (
          <img
            src={screenshotPath}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center gap-1">
            <span className="text-3xl">🔗</span>
          </div>
        )}
        {/* 悬浮遮罩 */}
        <div className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/5 transition-colors duration-300" />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors duration-200 truncate text-[15px]">
          {name}
        </h3>
        {description && (
          <p className="text-[13px] text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">{description}</p>
        )}
      </div>
    </a>
  );
}
