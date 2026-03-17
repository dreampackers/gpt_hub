import { useState, useEffect } from 'react'
import useStore from '../store'

const COLORS = [
  // Reds & Pinks
  '#FF453A', '#FF375F', '#FF6B6B', '#E91E63', '#AD1457',
  // Oranges & Yellows
  '#FF9F0A', '#FF8E53', '#FFD60A', '#F39C12', '#FFC300',
  // Greens
  '#30D158', '#2ECC71', '#1ABC9C', '#27AE60', '#10A37F',
  // Blues
  '#5AC8FA', '#0A84FF', '#4285F4', '#3498DB', '#00B4D8', '#023E8A',
  // Purples
  '#5856D6', '#BF5AF2', '#9B59B6', '#8E44AD', '#533483',
  // Browns & Neutrals
  '#CC785C', '#A0522D', '#636366', '#3A3A3C', '#24292E',
  // Specials
  '#F24E1E', '#4A154B', '#3ECF8E', '#5E6AD2', '#20B2AA',
]

const EMOJIS = [
  // AI & Tech
  '🤖','💬','✨','🧠','🔍','💡','🔬','🤯','👁️','🎙️',
  // Productivity
  '📝','⚡','🎯','📅','✅','🗂️','📋','📌','⏰','🗒️',
  // Dev & Code
  '💻','🐙','🔧','⚙️','🛠️','🖥️','💾','📟','🔌','🐛',
  // Design
  '🎨','🖌️','✏️','🖼️','🎭','🎬','📸','🎵','🎪','🖊️',
  // Data & Analytics
  '📊','📈','📉','🗄️','💽','🔢','📐','🧮','📡','🔭',
  // Communication
  '📧','📱','📞','🔔','💌','🗣️','👥','🤝','📢','🌐',
  // Finance & Business
  '💰','💳','💹','🏦','💼','🏢','🏆','🎁','🎖️','📄',
  // Other
  '🚀','🌟','⭐','🔑','🛡️','📦','🔗','🌈','🔮','🧩',
]

export default function ServiceModal({ service, categories, defaultCategoryId, onClose }) {
  const { addService, updateService } = useStore()
  const isEdit = !!service

  const [form, setForm] = useState({
    name:        service?.name        ?? '',
    url:         service?.url         ?? '',
    description: service?.description ?? '',
    prompt:      service?.prompt      ?? '',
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

          {/* Prompt */}
          <label className="form-label">
            프롬프트
            <div className="textarea-wrapper">
              <textarea
                className="form-input form-textarea"
                placeholder={"이 서비스를 열 때 사용할 기본 프롬프트를 입력하세요.\n예) 너는 시니어 개발자야. 항상 한국어로 대답해줘."}
                value={form.prompt}
                onChange={(e) => set('prompt', e.target.value)}
              />
              {form.prompt && (
                <span className="textarea-count">{form.prompt.length}자</span>
              )}
            </div>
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
