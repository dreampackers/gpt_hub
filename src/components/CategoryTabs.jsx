import { useState } from 'react'
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  DragOverlay,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import useStore from '../store'

function SortableTab({ cat, selected, onSelect, onContextMenu }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: cat.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  }

  return (
    <button
      ref={setNodeRef}
      style={{
        ...style,
        ...(selected === cat.id ? { '--tab-color': cat.color } : {}),
      }}
      className={`category-tab ${selected === cat.id ? 'active' : ''}`}
      onClick={() => !isDragging && onSelect(cat.id)}
      onContextMenu={(e) => onContextMenu(e, cat)}
      {...attributes}
      {...listeners}
    >
      <span>{cat.emoji}</span>
      <span>{cat.name}</span>
    </button>
  )
}

export default function CategoryTabs({ categories, selected, onSelect, onEditCategory }) {
  const [contextMenu, setContextMenu] = useState(null)
  const [activeId, setActiveId] = useState(null)
  const { deleteCategory, reorderCategories } = useStore()

  const sorted = [...categories].sort((a, b) => a.order - b.order)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  function handleDragStart({ active }) {
    setActiveId(active.id)
  }

  function handleDragEnd({ active, over }) {
    setActiveId(null)
    if (!over || active.id === over.id) return

    const oldIndex = sorted.findIndex((c) => c.id === active.id)
    const newIndex = sorted.findIndex((c) => c.id === over.id)
    const reordered = arrayMove(sorted, oldIndex, newIndex).map((c, i) => ({
      ...c,
      order: i,
    }))
    reorderCategories(reordered)
  }

  function handleContextMenu(e, cat) {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY, cat })
  }

  function closeContext() {
    setContextMenu(null)
  }

  const activeTab = activeId ? sorted.find((c) => c.id === activeId) : null

  return (
    <>
      <div className="category-tabs" onClick={closeContext}>
        {/* All tab (고정) */}
        <button
          className={`category-tab ${selected === 'all' ? 'active' : ''}`}
          onClick={() => onSelect('all')}
        >
          <span>🌐</span>
          <span>전체</span>
        </button>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sorted.map((c) => c.id)}
            strategy={horizontalListSortingStrategy}
          >
            {sorted.map((cat) => (
              <SortableTab
                key={cat.id}
                cat={cat}
                selected={selected}
                onSelect={onSelect}
                onContextMenu={handleContextMenu}
              />
            ))}
          </SortableContext>

          <DragOverlay>
            {activeTab && (
              <button
                className={`category-tab ${selected === activeTab.id ? 'active' : ''} tab-drag-overlay`}
                style={selected === activeTab.id ? { '--tab-color': activeTab.color } : {}}
              >
                <span>{activeTab.emoji}</span>
                <span>{activeTab.name}</span>
              </button>
            )}
          </DragOverlay>
        </DndContext>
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
