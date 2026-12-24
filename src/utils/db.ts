import Dexie, { type Table } from 'dexie'

export interface GratitudeEntry {
  id?: number
  content: string
  tags: string[]
  mood?: string // 情绪标签
  context?: string // 上下文（日期抬头）
  imageUrl?: string
  createdAt: Date
  date: string // YYYY-MM-DD format for easy querying
}

export class GratitudeDatabase extends Dexie {
  entries!: Table<GratitudeEntry, number>

  constructor() {
    super('gratitude-journal')
    this.version(1).stores({
      entries: '++id, date, *tags, createdAt'
    })
  }
}

export const db = new GratitudeDatabase()
