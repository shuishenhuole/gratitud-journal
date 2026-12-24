import { create } from 'zustand'
import { db, type GratitudeEntry } from '../utils/db'
import dayjs from 'dayjs'

interface ReminderSettings {
  enabled: boolean
  time: string // HH:mm
  message: string
}

interface Template {
  id: string
  name: string
  content: string
  tags: string[]
}

interface GratitudeState {
  entries: GratitudeEntry[]
  todayEntries: GratitudeEntry[]
  loading: boolean
  streak: number
  totalDays: number
  reminder: ReminderSettings
  templates: Template[]
  moodTags: string[] // 情绪标签列表

  // Actions
  loadEntries: () => Promise<void>
  loadTodayEntries: () => Promise<void>
  addEntry: (content: string, tags: string[], mood?: string, context?: string, imageUrl?: string) => Promise<void>
  deleteEntry: (id: number) => Promise<void>
  calculateStreak: () => Promise<void>

  // 那年今日
  getHistoryToday: () => Promise<GratitudeEntry[]>
  // 标签筛选
  getEntriesByTag: (tag: string) => GratitudeEntry[]
  getAllTags: () => Array<{ tag: string; count: number }>
  // 月度/年度回顾
  getMonthSummary: (year: number, month: number) => MonthSummary
  getYearSummary: (year: number) => YearSummary
  // 弹性连击
  getMonthlyCompletion: (year: number, month: number) => number
  // 提醒设置
  setReminder: (settings: ReminderSettings) => void
  loadReminder: () => void
  // 模板管理
  addTemplate: (name: string, content: string, tags: string[]) => void
  deleteTemplate: (id: string) => void
  loadTemplates: () => void
  // 情绪标签
  getEntriesByMood: (mood: string) => GratitudeEntry[]
  getRandomHighlight: () => GratitudeEntry | null
  // 搜索
  searchEntries: (keyword: string, dateRange?: { start: string; end: string }) => GratitudeEntry[]
}

export interface MonthSummary {
  totalEntries: number
  totalDays: number
  topTags: Array<{ tag: string; count: number }>
  topKeywords: Array<{ word: string; count: number }>
  entries: GratitudeEntry[]
}

export interface YearSummary {
  totalEntries: number
  totalDays: number
  totalMonths: number
  topTags: Array<{ tag: string; count: number }>
  topKeywords: Array<{ word: string; count: number }>
  longestStreak: number
  monthlyCounts: Array<{ month: number; count: number }>
}

const getTodayDate = () => dayjs().format('YYYY-MM-DD')

// 简单的中文分词：按标点和空格切分，过滤短词
const extractKeywords = (texts: string[]): Array<{ word: string; count: number }> => {
  const stopWords = new Set(['的', '了', '是', '在', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这', '他', '她', '它', '们', '那', '些', '什么', '让', '把', '被', '从', '以', '对', '但', '又', '还', '可以', '已', '这个', '那个', '因为', '所以', '如果', '虽然', '但是', '而且', '或者', '以及', '等等'])
  const wordCount = new Map<string, number>()

  texts.forEach(text => {
    // 按标点、空格、换行分词
    const words = text.split(/[\s,，。！？；：、…—\-\(\)（）\[\]【】""''·~！@#￥%&*+=<>/?\\|{}]+/)
      .filter(w => w.length >= 2 && !stopWords.has(w))
    
    words.forEach(word => {
      wordCount.set(word, (wordCount.get(word) || 0) + 1)
    })
  })

  return Array.from(wordCount.entries())
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
}

const DEFAULT_MESSAGES = [
  '今晚有没有一件让你嘴角上扬的小事？',
  '今天有什么温暖的瞬间值得记住吗？',
  '忙碌了一天，有没有什么让你感到感恩的？',
  '睡前想一想，今天最让你开心的是什么？',
  '今天也有值得感恩的小确幸吗？'
]

export const useGratitudeStore = create<GratitudeState>((set, get) => ({
  entries: [],
  todayEntries: [],
  loading: false,
  streak: 0,
  totalDays: 0,
  reminder: {
    enabled: false,
    time: '21:00',
    message: DEFAULT_MESSAGES[0]
  },
  templates: [],
  moodTags: ['治愈', '小确幸', '有人帮我', '感恩', '温暖', '放松', '成就'],

  loadEntries: async () => {
    set({ loading: true })
    const entries = await db.entries.orderBy('createdAt').reverse().toArray()
    const uniqueDates = new Set(entries.map(e => e.date))
    set({ entries, loading: false, totalDays: uniqueDates.size })
  },

  loadTodayEntries: async () => {
    const today = getTodayDate()
    const entries = await db.entries.where('date').equals(today).toArray()
    set({ todayEntries: entries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) })
  },

  addEntry: async (content, tags, mood, context, imageUrl) => {
    const now = new Date()
    const entry: GratitudeEntry = {
      content,
      tags,
      mood,
      context,
      imageUrl,
      createdAt: now,
      date: getTodayDate()
    }
    const id = await db.entries.add(entry)
    const newEntry = { ...entry, id }
    
    set(state => ({
      entries: [newEntry, ...state.entries],
      todayEntries: [newEntry, ...state.todayEntries]
    }))
    
    await get().calculateStreak()
  },

  deleteEntry: async (id) => {
    await db.entries.delete(id)
    set(state => ({
      entries: state.entries.filter(e => e.id !== id),
      todayEntries: state.todayEntries.filter(e => e.id !== id)
    }))
    await get().calculateStreak()
  },

  // 弹性连击：累计天数 + 最长连续
  calculateStreak: async () => {
    const entries = await db.entries.orderBy('date').toArray()
    if (entries.length === 0) {
      set({ streak: 0, totalDays: 0 })
      return
    }

    const uniqueDates = [...new Set(entries.map(e => e.date))].sort()
    let currentStreak = 0
    let longestStreak = 0
    let tempStreak = 1

    // 计算当前连续（从今天往前数）
    const today = dayjs()
    for (let i = 0; i < uniqueDates.length; i++) {
      const expected = today.subtract(i, 'day').format('YYYY-MM-DD')
      if (uniqueDates.includes(expected)) {
        currentStreak++
      } else {
        // 允许一天缓冲（昨天没写但前天写了，不算断）
        const yesterday = today.subtract(1, 'day').format('YYYY-MM-DD')
        if (i === 0 && uniqueDates.includes(yesterday)) {
          continue
        }
        break
      }
    }

    // 计算最长连续
    for (let i = 1; i < uniqueDates.length; i++) {
      const prev = dayjs(uniqueDates[i - 1])
      const curr = dayjs(uniqueDates[i])
      if (curr.diff(prev, 'day') === 1) {
        tempStreak++
      } else {
        longestStreak = Math.max(longestStreak, tempStreak)
        tempStreak = 1
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak)

    set({ streak: currentStreak, totalDays: uniqueDates.length })
  },

  // 那年今日：查找历史上同月同日的记录
  getHistoryToday: async () => {
    const today = dayjs()
    const month = today.month() + 1
    const day = today.date()
    const currentYear = today.year()

    const allEntries = await db.entries.toArray()
    return allEntries.filter(e => {
      const d = dayjs(e.createdAt)
      return d.month() + 1 === month && d.date() === day && d.year() !== currentYear
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  },

  // 标签筛选
  getEntriesByTag: (tag) => {
    return get().entries.filter(e => e.tags.includes(tag))
  },

  getAllTags: () => {
    const tagCount = new Map<string, number>()
    get().entries.forEach(entry => {
      entry.tags.forEach(tag => {
        tagCount.set(tag, (tagCount.get(tag) || 0) + 1)
      })
    })
    return Array.from(tagCount.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
  },

  // 月度回顾
  getMonthSummary: (year, month) => {
    const monthEntries = get().entries.filter(e => {
      const d = dayjs(e.createdAt)
      return d.year() === year && d.month() + 1 === month
    })
    const uniqueDates = new Set(monthEntries.map(e => e.date))
    const topTags = Array.from(
      monthEntries.reduce((map, e) => {
        e.tags.forEach(t => map.set(t, (map.get(t) || 0) + 1))
        return map
      }, new Map<string, number>())
    ).map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count).slice(0, 5)

    return {
      totalEntries: monthEntries.length,
      totalDays: uniqueDates.size,
      topTags,
      topKeywords: extractKeywords(monthEntries.map(e => e.content)),
      entries: monthEntries
    }
  },

  // 年度回顾
  getYearSummary: (year) => {
    const yearEntries = get().entries.filter(e => dayjs(e.createdAt).year() === year)
    const uniqueDates = new Set(yearEntries.map(e => e.date))
    const monthlyCounts = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      count: yearEntries.filter(e => dayjs(e.createdAt).month() === i).length
    }))

    // 计算该年最长连续
    const sortedDates = [...uniqueDates].sort()
    let longestStreak = 0
    let temp = 1
    for (let i = 1; i < sortedDates.length; i++) {
      if (dayjs(sortedDates[i]).diff(dayjs(sortedDates[i - 1]), 'day') === 1) {
        temp++
      } else {
        longestStreak = Math.max(longestStreak, temp)
        temp = 1
      }
    }
    longestStreak = Math.max(longestStreak, temp)

    const activeMonths = new Set(yearEntries.map(e => dayjs(e.createdAt).month())).size

    return {
      totalEntries: yearEntries.length,
      totalDays: uniqueDates.size,
      totalMonths: activeMonths,
      topTags: Array.from(
        yearEntries.reduce((map, e) => {
          e.tags.forEach(t => map.set(t, (map.get(t) || 0) + 1))
          return map
        }, new Map<string, number>())
      ).map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count).slice(0, 5),
      topKeywords: extractKeywords(yearEntries.map(e => e.content)),
      longestStreak,
      monthlyCounts
    }
  },

  // 月度完成度
  getMonthlyCompletion: (year, month) => {
    const daysInMonth = dayjs(`${year}-${String(month).padStart(2, '0')}-01`).daysInMonth()
    const today = dayjs()
    const maxDay = (year === today.year() && month === today.month() + 1) ? today.date() : daysInMonth
    const monthDates = new Set(
      get().entries
        .filter(e => {
          const d = dayjs(e.createdAt)
          return d.year() === year && d.month() + 1 === month
        })
        .map(e => e.date)
    )
    return Math.round((monthDates.size / maxDay) * 100)
  },

  // 提醒设置
  setReminder: (settings) => {
    set({ reminder: settings })
    localStorage.setItem('gratitude-reminder', JSON.stringify(settings))
  },

  loadReminder: () => {
    const saved = localStorage.getItem('gratitude-reminder')
    if (saved) {
      try {
        set({ reminder: JSON.parse(saved) })
      } catch {
        // ignore
      }
    }
  },

  // 模板管理
  addTemplate: (name, content, tags) => {
    const template: Template = {
      id: Date.now().toString(),
      name,
      content,
      tags
    }
    set(state => ({
      templates: [...state.templates, template]
    }))
    localStorage.setItem('gratitude-templates', JSON.stringify(get().templates))
  },

  deleteTemplate: (id) => {
    set(state => ({
      templates: state.templates.filter(t => t.id !== id)
    }))
    localStorage.setItem('gratitude-templates', JSON.stringify(get().templates))
  },

  loadTemplates: () => {
    const saved = localStorage.getItem('gratitude-templates')
    if (saved) {
      try {
        set({ templates: JSON.parse(saved) })
      } catch {
        // ignore
      }
    }
  },

  // 情绪标签
  getEntriesByMood: (mood) => {
    return get().entries.filter(e => e.mood === mood)
  },

  getRandomHighlight: () => {
    const entries = get().entries
    if (entries.length === 0) return null
    const index = Math.floor(Math.random() * entries.length)
    return entries[index]
  },

  // 搜索
  searchEntries: (keyword, dateRange) => {
    let results = get().entries
    
    // 关键词搜索
    if (keyword.trim()) {
      const lowerKeyword = keyword.toLowerCase()
      results = results.filter(e => 
        e.content.toLowerCase().includes(lowerKeyword) ||
        e.tags.some(tag => tag.toLowerCase().includes(lowerKeyword)) ||
        e.context?.toLowerCase().includes(lowerKeyword)
      )
    }
    
    // 日期范围筛选
    if (dateRange) {
      results = results.filter(e => {
        const entryDate = e.date
        return entryDate >= dateRange.start && entryDate <= dateRange.end
      })
    }
    
    return results
  }
}))
