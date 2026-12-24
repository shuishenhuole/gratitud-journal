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

// 导出为 PDF（通过浏览器打印功能）
export const exportToPDF = async () => {
  const entries = await db.entries.orderBy('createdAt').toArray()
  
  // 按日期分组
  const grouped = new Map<string, GratitudeEntry[]>()
  entries.forEach(entry => {
    const existing = grouped.get(entry.date) || []
    grouped.set(entry.date, [...existing, entry])
  })

  const sortedDates = Array.from(grouped.keys()).sort()

  // HTML 转义函数
  const escapeHtml = (text: string) => {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
  }

  // 生成 HTML 内容
  let html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>我的感恩日记</title>
  <style>
    @page {
      margin: 2cm;
      size: A4;
    }
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Noto Serif SC', 'Georgia', serif;
      color: #3D3226;
      line-height: 1.8;
      background: #FFF8F0;
    }
    .header {
      text-align: center;
      margin-bottom: 3rem;
      padding-bottom: 2rem;
      border-bottom: 2px solid #FFD97D;
    }
    .header h1 {
      font-size: 2rem;
      color: #8B6914;
      margin-bottom: 0.5rem;
      font-weight: 600;
    }
    .header .meta {
      font-size: 0.9rem;
      color: #7A6B5D;
    }
    .date-section {
      margin-bottom: 2.5rem;
      page-break-inside: avoid;
    }
    .date-title {
      font-size: 1.3rem;
      color: #8B6914;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid rgba(139, 105, 20, 0.2);
      font-weight: 600;
    }
    .entry {
      background: white;
      padding: 1.25rem;
      margin-bottom: 1rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(139, 105, 20, 0.08);
    }
    .entry-time {
      font-size: 0.85rem;
      color: #A89888;
      margin-bottom: 0.5rem;
    }
    .entry-content {
      font-size: 1rem;
      line-height: 1.8;
      color: #3D3226;
      margin-bottom: 0.5rem;
    }
    .entry-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .tag {
      font-size: 0.8rem;
      color: #8B6914;
      background: rgba(255, 217, 125, 0.3);
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
    }
    .footer {
      margin-top: 3rem;
      text-align: center;
      font-size: 0.85rem;
      color: #A89888;
      padding-top: 2rem;
      border-top: 1px solid rgba(139, 105, 20, 0.1);
    }
    @media print {
      body {
        background: white;
      }
      .entry {
        box-shadow: none;
        border: 1px solid rgba(139, 105, 20, 0.1);
      }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>我的感恩日记</h1>
    <div class="meta">
      <div>导出时间：${dayjs().format('YYYY年MM月DD日 HH:mm')}</div>
      <div>总记录数：${entries.length} 条</div>
    </div>
  </div>
`

  sortedDates.forEach(date => {
    const dateEntries = grouped.get(date)!
    const displayDate = dayjs(date).format('YYYY年MM月DD日')
    
    html += `
  <div class="date-section">
    <h2 class="date-title">${displayDate}</h2>
`
    
    dateEntries.forEach(entry => {
      html += `
    <div class="entry">
      <div class="entry-time">${dayjs(entry.createdAt).format('HH:mm')}</div>
      <div class="entry-content">${escapeHtml(entry.content).replace(/\n/g, '<br>')}</div>
`
      if (entry.tags.length > 0) {
        html += `      <div class="entry-tags">
        ${entry.tags.map(t => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}
      </div>
`
      }
      html += `    </div>
`
    })
    
    html += `  </div>
`
  })

  html += `
  <div class="footer">
    每一束光都是值得珍藏的瞬间
  </div>
</body>
</html>
`

  // 创建打印窗口
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    alert('请允许弹出窗口以导出 PDF')
    return
  }

  // 先设置 onload，再写入内容
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.focus()
      printWindow.print()
      printWindow.close()
    }, 250)
  }

  printWindow.document.write(html)
  printWindow.document.close()
}

// 导出 PDF 文件
export const exportPDFFile = async () => {
  await exportToPDF()
}
