import { useState } from 'react'
import TitleBar from './components/TitleBar'
import CategoryTabs from './components/CategoryTabs'
import ServiceGrid from './components/ServiceGrid'
import ServiceModal from './components/ServiceModal'
import CategoryModal from './components/CategoryModal'
import useStore from './store'

export default function App() {
  const [selectedCategory, setSelectedCategory]     = useState('all')
  const [searchQuery, setSearchQuery]               = useState('')
  const [showServiceModal, setShowServiceModal]     = useState(false)
  const [showCategoryModal, setShowCategoryModal]   = useState(false)
  const [editingService, setEditingService]         = useState(null)
  const [editingCategory, setEditingCategory]       = useState(null)

  const { services, categories } = useStore()

  const visibleServices = services
    .filter((s) => {
      const matchCat    = selectedCategory === 'all' || s.categoryId === selectedCategory
      const matchSearch = !searchQuery ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(searchQuery.toLowerCase())
      return matchCat && matchSearch
    })
    .sort((a, b) => a.order - b.order)

  function openAddService() {
    setEditingService(null)
    setShowServiceModal(true)
  }

  function openEditService(svc) {
    setEditingService(svc)
    setShowServiceModal(true)
  }

  function openAddCategory() {
    setEditingCategory(null)
    setShowCategoryModal(true)
  }

  function openEditCategory(cat) {
    setEditingCategory(cat)
    setShowCategoryModal(true)
  }

  function closeServiceModal() {
    setShowServiceModal(false)
    setEditingService(null)
  }

  function closeCategoryModal() {
    setShowCategoryModal(false)
    setEditingCategory(null)
  }

  return (
    <div className="app-root">
      <TitleBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onAddService={openAddService}
        onAddCategory={openAddCategory}
      />

      <CategoryTabs
        categories={categories}
        selected={selectedCategory}
        onSelect={setSelectedCategory}
        onEditCategory={openEditCategory}
      />

      <ServiceGrid
        services={visibleServices}
        categories={categories}
        onEditService={openEditService}
      />

      {showServiceModal && (
        <ServiceModal
          service={editingService}
          categories={categories}
          defaultCategoryId={selectedCategory !== 'all' ? selectedCategory : null}
          onClose={closeServiceModal}
        />
      )}

      {showCategoryModal && (
        <CategoryModal
          category={editingCategory}
          onClose={closeCategoryModal}
        />
      )}
    </div>
  )
}
