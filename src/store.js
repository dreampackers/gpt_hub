import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── Default data ─────────────────────────────────────────────────────────────

const defaultCategories = [
  { id: 'ai',           name: 'AI 도구',   color: '#5856D6', emoji: '🤖', order: 0 },
  { id: 'productivity', name: '생산성',    color: '#30D158', emoji: '⚡', order: 1 },
  { id: 'dev',          name: '개발',      color: '#FF9F0A', emoji: '💻', order: 2 },
  { id: 'design',       name: '디자인',    color: '#FF375F', emoji: '🎨', order: 3 },
  { id: 'data',         name: '데이터',    color: '#5AC8FA', emoji: '📊', order: 4 },
]

const defaultServices = [
  { id: 'chatgpt',    name: 'ChatGPT',    description: 'OpenAI 대화형 AI',          url: 'https://chat.openai.com',      emoji: '💬', color: '#10A37F', categoryId: 'ai',           order: 0 },
  { id: 'claude',     name: 'Claude',     description: 'Anthropic AI 어시스턴트',   url: 'https://claude.ai',            emoji: '✨', color: '#CC785C', categoryId: 'ai',           order: 1 },
  { id: 'gemini',     name: 'Gemini',     description: 'Google AI',                 url: 'https://gemini.google.com',    emoji: '♊', color: '#4285F4', categoryId: 'ai',           order: 2 },
  { id: 'perplexity', name: 'Perplexity', description: 'AI 검색 엔진',              url: 'https://perplexity.ai',        emoji: '🔍', color: '#20B2AA', categoryId: 'ai',           order: 3 },
  { id: 'midjourney', name: 'Midjourney', description: 'AI 이미지 생성',            url: 'https://www.midjourney.com',   emoji: '🖼️', color: '#FF6B6B', categoryId: 'ai',           order: 4 },
  { id: 'notion',     name: 'Notion',     description: '올인원 워크스페이스',        url: 'https://notion.so',            emoji: '📝', color: '#000000', categoryId: 'productivity', order: 0 },
  { id: 'linear',     name: 'Linear',     description: '프로젝트 관리',              url: 'https://linear.app',           emoji: '🎯', color: '#5E6AD2', categoryId: 'productivity', order: 1 },
  { id: 'slack',      name: 'Slack',      description: '팀 커뮤니케이션',            url: 'https://slack.com',            emoji: '💬', color: '#4A154B', categoryId: 'productivity', order: 2 },
  { id: 'github',     name: 'GitHub',     description: '코드 호스팅',               url: 'https://github.com',           emoji: '🐙', color: '#24292E', categoryId: 'dev',          order: 0 },
  { id: 'vercel',     name: 'Vercel',     description: '프론트엔드 배포',            url: 'https://vercel.com',           emoji: '▲', color: '#000000', categoryId: 'dev',          order: 1 },
  { id: 'supabase',   name: 'Supabase',   description: '오픈소스 Firebase 대안',    url: 'https://supabase.com',         emoji: '⚡', color: '#3ECF8E', categoryId: 'dev',          order: 2 },
  { id: 'figma',      name: 'Figma',      description: '협업 디자인 도구',           url: 'https://figma.com',            emoji: '🎨', color: '#F24E1E', categoryId: 'design',       order: 0 },
  { id: 'framer',     name: 'Framer',     description: 'UI 프로토타이핑',            url: 'https://framer.com',           emoji: '🖱️', color: '#0055FF', categoryId: 'design',       order: 1 },
]

// ─── Store ────────────────────────────────────────────────────────────────────

const useStore = create(
  persist(
    (set, get) => ({
      categories: defaultCategories,
      services:   defaultServices,

      // ── Service CRUD ──────────────────────────────────────────────────────
      addService: (data) =>
        set((state) => ({
          services: [
            ...state.services,
            {
              id: `svc-${Date.now()}`,
              order: state.services.filter((s) => s.categoryId === data.categoryId).length,
              emoji: '🔗',
              color: '#636366',
              description: '',
              prompt: '',
              categoryId: null,
              ...data,
            },
          ],
        })),

      updateService: (id, data) =>
        set((state) => ({
          services: state.services.map((s) => (s.id === id ? { ...s, ...data } : s)),
        })),

      deleteService: (id) =>
        set((state) => ({ services: state.services.filter((s) => s.id !== id) })),

      // ── Category CRUD ─────────────────────────────────────────────────────
      addCategory: (data) =>
        set((state) => ({
          categories: [
            ...state.categories,
            {
              id: `cat-${Date.now()}`,
              order: state.categories.length,
              emoji: '📁',
              color: '#636366',
              ...data,
            },
          ],
        })),

      updateCategory: (id, data) =>
        set((state) => ({
          categories: state.categories.map((c) => (c.id === id ? { ...c, ...data } : c)),
        })),

      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
          // Uncategorize services that belonged to this category
          services: state.services.map((s) =>
            s.categoryId === id ? { ...s, categoryId: null } : s
          ),
        })),

      // ── Reorder ───────────────────────────────────────────────────────────
      reorderServices:   (services)   => set({ services }),
      reorderCategories: (categories) => set({ categories }),

      moveService: (serviceId, categoryId) =>
        set((state) => ({
          services: state.services.map((s) =>
            s.id === serviceId ? { ...s, categoryId } : s
          ),
        })),
    }),
    { name: 'gpt-hub-data' }
  )
)

export default useStore
