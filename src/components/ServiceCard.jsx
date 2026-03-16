import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import useStore from '../store'

function openURL(url) {
  if (window.electronAPI?.isElectron) {
    window.electronAPI.openExternal(url)
  } else {
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}

export default function ServiceCard({ service, categories, categoryLabel, onEdit, isOverlay }) {
  const [menu, setMenu] = useState(null)
  const { deleteService, moveService } = useStore()

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: service.id, disabled: isOverlay })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  function handleClick(e) {
    if (menu) return
    openURL(service.url)
  }

  function handleContextMenu(e) {
    e.preventDefault()
    e.stopPropagation()
    setMenu({ x: e.clientX, y: e.clientY })
  }

  function closeMenu(e) {
    setMenu(null)
  }

  // Lighten hex color for gradient
  const bg = service.color || '#636366'

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={`service-card ${isDragging ? 'dragging' : ''} ${isOverlay ? 'overlay' : ''}`}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        {...attributes}
        {...listeners}
      >
        {/* Icon square */}
        <div className="card-icon" style={{ background: bg }}>
          <span className="card-emoji">{service.emoji || '🔗'}</span>
        </div>

        {/* Label */}
        <span className="card-name">{service.name}</span>

        {/* Hover tooltip */}
        {!isOverlay && service.description && (
          <div className="card-tooltip">{service.description}</div>
        )}
      </div>

      {/* Context menu */}
      {menu && (
        <>
          <div className="context-backdrop" onClick={closeMenu} />
          <div className="context-menu" style={{ left: menu.x, top: menu.y }}>
            <div className="context-service-header">
              <span>{service.emoji}</span>
              <span>{service.name}</span>
            </div>
            <div className="context-divider" />
            <button className="context-item" onClick={() => { openURL(service.url); closeMenu() }}>
              🌐 열기
            </button>
            <button className="context-item" onClick={() => { onEdit(); closeMenu() }}>
              ✏️ 편집
            </button>

            {/* Move to category submenu */}
            {categories.length > 0 && (
              <>
                <div className="context-divider" />
                <div className="context-submenu-label">카테고리로 이동</div>
                {categories
                  .filter((c) => c.id !== service.categoryId)
                  .map((cat) => (
                    <button
                      key={cat.id}
                      className="context-item indent"
                      onClick={() => { moveService(service.id, cat.id); closeMenu() }}
                    >
                      {cat.emoji} {cat.name}
                    </button>
                  ))}
                {service.categoryId && (
                  <button
                    className="context-item indent"
                    onClick={() => { moveService(service.id, null); closeMenu() }}
                  >
                    📋 미분류
                  </button>
                )}
              </>
            )}

            <div className="context-divider" />
            <button
              className="context-item danger"
              onClick={() => { deleteService(service.id); closeMenu() }}
            >
              🗑️ 삭제
            </button>
          </div>
        </>
      )}
    </>
  )
}
