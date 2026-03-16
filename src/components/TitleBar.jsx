export default function TitleBar({ searchQuery, onSearchChange, onAddService, onAddCategory }) {
  return (
    <div className="titlebar">
      {/* macOS traffic light spacer */}
      <div className="titlebar-spacer" />

      <div className="titlebar-center">
        <span className="app-title">GPT Hub</span>
      </div>

      <div className="titlebar-right">
        {/* Search */}
        <div className="search-wrap">
          <svg className="search-icon" viewBox="0 0 20 20" fill="none">
            <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M13 13L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            className="search-input"
            type="text"
            placeholder="검색..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => onSearchChange('')}>✕</button>
          )}
        </div>

        {/* Add category */}
        <button className="btn-icon" title="카테고리 추가" onClick={onAddCategory}>
          <svg viewBox="0 0 20 20" fill="none">
            <rect x="2" y="2" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <rect x="11" y="2" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <rect x="2" y="11" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M14.5 11v6M11.5 14h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {/* Add service */}
        <button className="btn-primary" onClick={onAddService}>
          <span>+ 서비스 추가</span>
        </button>
      </div>
    </div>
  )
}
