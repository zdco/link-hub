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
      className="group block rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 overflow-hidden"
    >
      <div className="h-32 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden">
        {screenshotPath ? (
          <img
            src={screenshotPath}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <span className="text-4xl opacity-60">🔗</span>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors truncate">
          {name}
        </h3>
        {description && (
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{description}</p>
        )}
      </div>
    </a>
  );
}
