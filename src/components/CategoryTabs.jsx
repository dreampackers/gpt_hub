import { useState, useRef } from 'react'
import useStore from '../store'

export default function CategoryTabs({ categories, selected, onSelect, onEditCategory }) {
  const [contextMenu, setContextMenu] = useState(null)
  const { deleteCategory } = useStore()

  const sorted = [...categories].sort((a, b) => a.order - b.order)

  function handleContextMenu(e, cat) {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY, cat })
  }

  function closeContext() {
    setContextMenu(null)
  }

  return (
    <>
      <div className="category-tabs" onClick={closeContext}>
        {/* All tab */}
        <button
          className={`category-tab ${selected === 'all' ? 'active' : ''}`}
          onClick={() => onSelect('all')}
        >
          <span>🌐</span>
          <span>전체</span>
        </button>

        {sorted.map((cat) => (
          <button
            key={cat.id}
            className={`category-tab ${selected === cat.id ? 'active' : ''}`}
            style={selected === cat.id ? { '--tab-color': cat.color } : {}}
            onClick={() => onSelect(cat.id)}
            onContextMenu={(e) => handleContextMenu(e, cat)}
          >
            <span>{cat.emoji}</span>
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {contextMenu && (
        <>
          <div className="context-backdrop" onClick={closeContext} />
          <div className="context-menu" style={{ left: contextMenu.x, top: contextMenu.y }}>
            <button
              className="context-item"
              onClick={() => { onEditCategory(contextMenu.cat); closeContext() }}
            >
              ✏️ 편집
            </button>
            <div className="context-divider" />
            <button
              className="context-item danger"
              onClick={() => {
                deleteCategory(contextMenu.cat.id)
                if (selected === contextMenu.cat.id) onSelect('all')
                closeContext()
              }}
            >
              🗑️ 삭제
            </button>
          </div>
        </>
      )}
    </>
  )
}
