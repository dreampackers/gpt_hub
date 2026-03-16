import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import ServiceCard from './ServiceCard'
import useStore from '../store'

export default function ServiceGrid({ services, categories, onEditService }) {
  const [activeId, setActiveId] = useState(null)
  const { reorderServices, services: allServices } = useStore()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function handleDragStart({ active }) {
    setActiveId(active.id)
  }

  function handleDragEnd({ active, over }) {
    setActiveId(null)
    if (!over || active.id === over.id) return

    const ids        = services.map((s) => s.id)
    const oldIndex   = ids.indexOf(active.id)
    const newIndex   = ids.indexOf(over.id)
    if (oldIndex < 0 || newIndex < 0) return

    const reordered  = arrayMove(services, oldIndex, newIndex)
    const visibleIds = new Set(services.map((s) => s.id))

    // Merge back with services not currently visible (different category / search)
    const others     = allServices.filter((s) => !visibleIds.has(s.id))
    reorderServices([...others, ...reordered.map((s, i) => ({ ...s, order: i }))])
  }

  const activeService = services.find((s) => s.id === activeId)
  const categoryMap   = Object.fromEntries(categories.map((c) => [c.id, c]))

  return (
    <main className="grid-main">
      {services.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <p className="empty-title">서비스가 없습니다</p>
          <p className="empty-sub">상단의 + 버튼으로 새 서비스를 추가해보세요</p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={services.map((s) => s.id)} strategy={rectSortingStrategy}>
            <div className="card-grid">
              {services.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  categories={categories}
                  categoryLabel={categoryMap[service.categoryId]?.name}
                  onEdit={() => onEditService(service)}
                />
              ))}
            </div>
          </SortableContext>

          <DragOverlay dropAnimation={{ duration: 180, easing: 'ease' }}>
            {activeService && (
              <ServiceCard
                service={activeService}
                categories={categories}
                isOverlay
              />
            )}
          </DragOverlay>
        </DndContext>
      )}
    </main>
  )
}
