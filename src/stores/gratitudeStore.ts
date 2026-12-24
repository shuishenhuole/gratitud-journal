import { create } from 'zustand'
import { db, type GratitudeEntry } from '../utils/db'

interface GratitudeState {
  entries: GratitudeEntry[]
  todayEntry: GratitudeEntry | null
  loading: boolean
  streak: number

  // Actions
  loadEntries: () => Promise<void>
  loadTodayEntry: () => Promise<void>
  addEntry: (content: string, tags: string[], imageUrl?: string) => Promise<void>
  deleteEntry: (id: number) => Promise<void>
  calculateStreak: () => Promise<void>
}

const getTodayDate = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export const useGratitudeStore = create<GratitudeState>((set, get) => ({
  entries: [],
  todayEntry: null,
  loading: false,
  streak: 0,

  loadEntries: async () => {
    set({ loading: true })
    const entries = await db.entries.orderBy('createdAt').reverse().toArray()
    set({ entries, loading: false })
  },

  loadTodayEntry: async () => {
    const today = getTodayDate()
    const entry = await db.entries.where('date').equals(today).first()
    set({ todayEntry: entry || null })
  },

  addEntry: async (content, tags, imageUrl) => {
    const now = new Date()
    const entry: GratitudeEntry = {
      content,
      tags,
      imageUrl,
      createdAt: now,
      date: getTodayDate()
    }
    const id = await db.entries.add(entry)
    const newEntry = { ...entry, id }
    
    set(state => ({
      entries: [newEntry, ...state.entries],
      todayEntry: newEntry
    }))
    
    await get().calculateStreak()
  },

  deleteEntry: async (id) => {
    await db.entries.delete(id)
    set(state => ({
      entries: state.entries.filter(e => e.id !== id),
      todayEntry: state.todayEntry?.id === id ? null : state.todayEntry
    }))
    await get().calculateStreak()
  },

  calculateStreak: async () => {
    const entries = await db.entries.orderBy('date').reverse().toArray()
    if (entries.length === 0) {
      set({ streak: 0 })
      return
    }

    let streak = 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    for (let i = 0; i < entries.length; i++) {
      const expectedDate = new Date(today)
      expectedDate.setDate(expectedDate.getDate() - i)
      const expectedStr = `${expectedDate.getFullYear()}-${String(expectedDate.getMonth() + 1).padStart(2, '0')}-${String(expectedDate.getDate()).padStart(2, '0')}`
      
      if (entries.some(e => e.date === expectedStr)) {
        streak++
      } else {
        break
      }
    }

    set({ streak })
  }
}))
