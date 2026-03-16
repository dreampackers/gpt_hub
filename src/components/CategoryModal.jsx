import { useState, useEffect } from 'react'
import useStore from '../store'

const COLORS = [
  '#0A84FF', '#5856D6', '#BF5AF2', '#FF375F', '#FF453A',
  '#FF9F0A', '#FFD60A', '#30D158', '#5AC8FA', '#636366',
]

const EMOJIS = [
  '📁','🤖','⚡','💻','🎨','📊','🌐','🚀','💡','📦',
  '🛡️','⚙️','🔑','📱','🎯','✏️','🔬','🎵','📸','🗂️',
]

export default function CategoryModal({ category, onClose }) {
  const { addCategory, updateCategory } = useStore()
  const isEdit = !!category

  const [form, setForm] = useState({
    name:  category?.name  ?? '',
    emoji: category?.emoji ?? '📁',
    color: category?.color ?? '#0A84FF',
  })
  const [error, setError] = useState('')

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }))
    setError('')
  }

  function submit(e) {
    e.preventDefault()
    if (!form.name.trim()) return setError('이름을 입력해주세요.')
    isEdit ? updateCategory(category.id, form) : addCategory(form)
    onClose()
  }

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? '카테고리 편집' : '카테고리 추가'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Preview */}
        <div className="modal-preview">
          <div className="preview-card" style={{ background: form.color }}>
            <span className="preview-emoji">{form.emoji}</span>
          </div>
          <span className="preview-name">{form.name || '카테고리 이름'}</span>
        </div>

        <form onSubmit={submit} className="modal-form">
          <label className="form-label">
            이름 <span className="required">*</span>
            <input
              className="form-input"
              type="text"
              placeholder="AI 도구"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              autoFocus
            />
          </label>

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
