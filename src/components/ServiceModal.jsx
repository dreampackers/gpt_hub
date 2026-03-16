import { useState, useEffect } from 'react'
import useStore from '../store'

const COLORS = [
  '#FF453A', '#FF9F0A', '#FFD60A', '#30D158', '#5AC8FA',
  '#0A84FF', '#5856D6', '#BF5AF2', '#FF375F', '#636366',
  '#10A37F', '#CC785C', '#4285F4', '#F24E1E', '#24292E',
]

const EMOJIS = [
  '🔗','💬','✨','🤖','🔍','📝','⚡','🎯','💻','🐙',
  '🎨','📊','🌐','🚀','💡','📦','🛡️','⚙️','🔑','📱',
]

export default function ServiceModal({ service, categories, defaultCategoryId, onClose }) {
  const { addService, updateService } = useStore()
  const isEdit = !!service

  const [form, setForm] = useState({
    name:        service?.name        ?? '',
    url:         service?.url         ?? '',
    description: service?.description ?? '',
    emoji:       service?.emoji       ?? '🔗',
    color:       service?.color       ?? '#0A84FF',
    categoryId:  service?.categoryId  ?? defaultCategoryId ?? '',
  })
  const [error, setError] = useState('')

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }))
    setError('')
  }

  function submit(e) {
    e.preventDefault()
    if (!form.name.trim()) return setError('이름을 입력해주세요.')
    if (!form.url.trim())  return setError('URL을 입력해주세요.')

    let url = form.url.trim()
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url

    const data = { ...form, url, categoryId: form.categoryId || null }
    isEdit ? updateService(service.id, data) : addService(data)
    onClose()
  }

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? '서비스 편집' : '서비스 추가'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Preview card */}
        <div className="modal-preview">
          <div className="preview-card" style={{ background: form.color }}>
            <span className="preview-emoji">{form.emoji}</span>
          </div>
          <span className="preview-name">{form.name || '서비스 이름'}</span>
        </div>

        <form onSubmit={submit} className="modal-form">
          {/* Name */}
          <label className="form-label">
            이름 <span className="required">*</span>
            <input
              className="form-input"
              type="text"
              placeholder="ChatGPT"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              autoFocus
            />
          </label>

          {/* URL */}
          <label className="form-label">
            URL <span className="required">*</span>
            <input
              className="form-input"
              type="text"
              placeholder="https://chat.openai.com"
              value={form.url}
              onChange={(e) => set('url', e.target.value)}
            />
          </label>

          {/* Description */}
          <label className="form-label">
            설명
            <input
              className="form-input"
              type="text"
              placeholder="간단한 설명"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </label>

          {/* Category */}
          <label className="form-label">
            카테고리
            <select
              className="form-input"
              value={form.categoryId ?? ''}
              onChange={(e) => set('categoryId', e.target.value)}
            >
              <option value="">미분류</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
              ))}
            </select>
          </label>

          {/* Emoji picker */}
          <div className="form-label">
            아이콘
            <div className="emoji-grid">
              {EMOJIS.map((em) => (
                <button
                  type="button"
                  key={em}
                  className={`emoji-btn ${form.emoji === em ? 'selected' : ''}`}
                  onClick={() => set('emoji', em)}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div className="form-label">
            색상
            <div className="color-grid">
              {COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={`color-btn ${form.color === c ? 'selected' : ''}`}
                  style={{ background: c }}
                  onClick={() => set('color', c)}
                />
              ))}
              {/* Custom color input */}
              <input
                type="color"
                className="color-custom"
                value={form.color}
                onChange={(e) => set('color', e.target.value)}
                title="직접 선택"
              />
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>취소</button>
            <button type="submit" className="btn-submit">{isEdit ? '저장' : '추가'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
