import dayjs from 'dayjs'
import { db, type GratitudeEntry } from './db'

// 导出为 Markdown
export const exportToMarkdown = async (): Promise<string> => {
  const entries = await db.entries.orderBy('createdAt').toArray()
  
  let md = `# 我的感恩日记\n\n`
  md += `> 导出时间：${dayjs().format('YYYY-MM-DD HH:mm')}\n`
  md += `> 总记录数：${entries.length} 条\n\n`
  md += `---\n\n`

  // 按日期分组
  const grouped = new Map<string, GratitudeEntry[]>()
  entries.forEach(entry => {
    const existing = grouped.get(entry.date) || []
    grouped.set(entry.date, [...existing, entry])
  })

  // 按日期排序输出
  const sortedDates = Array.from(grouped.keys()).sort()
  
  sortedDates.forEach(date => {
    const dateEntries = grouped.get(date)!
    const displayDate = dayjs(date).format('YYYY年MM月DD日')
    
    md += `## ${displayDate}\n\n`
    
    dateEntries.forEach((entry, index) => {
      md += `### ${index + 1}. ${dayjs(entry.createdAt).format('HH:mm')}\n\n`
      md += `${entry.content}\n\n`
      
      if (entry.tags.length > 0) {
        md += `标签：${entry.tags.map(t => `#${t}`).join(' ')}\n\n`
      }
      
      md += `---\n\n`
    })
  })

  return md
}

// 导出为 JSON
export const exportToJSON = async (): Promise<string> => {
  const entries = await db.entries.orderBy('createdAt').toArray()
  
  const data = {
    version: '1.0',
    exportTime: dayjs().toISOString(),
    totalEntries: entries.length,
    entries: entries.map(entry => ({
      id: entry.id,
      content: entry.content,
      tags: entry.tags,
      imageUrl: entry.imageUrl,
      date: entry.date,
      createdAt: entry.createdAt.toISOString()
    }))
  }
  
  return JSON.stringify(data, null, 2)
}

// 下载文件
export const downloadFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// 导出 Markdown 文件
export const exportMarkdownFile = async () => {
  const content = await exportToMarkdown()
  const filename = `感恩日记_${dayjs().format('YYYYMMDD_HHmm')}.md`
  downloadFile(content, filename, 'text/markdown;charset=utf-8')
}

// 导出 JSON 文件
export const exportJSONFile = async () => {
  const content = await exportToJSON()
  const filename = `感恩日记_${dayjs().format('YYYYMMDD_HHmm')}.json`
  downloadFile(content, filename, 'application/json;charset=utf-8')
}
