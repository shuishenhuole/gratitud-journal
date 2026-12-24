import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import dayjs from 'dayjs'
import { useGratitudeStore } from '../stores/gratitudeStore'
import { useLanguage } from '../contexts/LanguageContext'
import TourGuide from '../components/TourGuide'
import ExportPanel from '../components/ExportPanel'
import styles from './StatsPage.module.css'

const tourSteps = [
  {
    target: '[data-tour="header"]',
    title: '我的数据',
    desc: '在这里查看你的感恩记录统计，见证成长的轨迹。',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="stats"]',
    title: '统计卡片',
    desc: '显示连续天数、总记录数、本月和本年的记录数量。',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="heatmap"]',
    title: '热力图',
    desc: '展示最近 12 周每天的记录情况，颜色越深表示记录越多。',
    placement: 'top' as const
  },
  {
    target: '[data-tour="tags"]',
    title: '热门标签',
    desc: '显示你最常使用的标签，看看哪些主题出现得最多。',
    placement: 'top' as const
  }
]

function StatsPage() {
  const { entries, streak, loadEntries, calculateStreak } = useGratitudeStore()
  const { t } = useLanguage()

  useEffect(() => {
    loadEntries()
    calculateStreak()
  }, [loadEntries, calculateStreak])

  // 统计数据
  const stats = useMemo(() => {
    const now = dayjs()
    const thisMonth = entries.filter(e => 
      dayjs(e.createdAt).month() === now.month() && 
      dayjs(e.createdAt).year() === now.year()
    )
    const thisYear = entries.filter(e => 
      dayjs(e.createdAt).year() === now.year()
    )

    // 标签统计
    const tagCount = new Map<string, number>()
    entries.forEach(entry => {
      entry.tags.forEach(tag => {
        tagCount.set(tag, (tagCount.get(tag) || 0) + 1)
      })
    })
    const topTags = Array.from(tagCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)

    return {
      total: entries.length,
      thisMonth: thisMonth.length,
      thisYear: thisYear.length,
      topTags
    }
  }, [entries])

  // 热力图数据（最近 12 周）
  const heatmapData = useMemo(() => {
    const weeks: Array<Array<{ date: string; count: number }>> = []
    const today = dayjs()
    
    for (let week = 11; week >= 0; week--) {
      const weekData: Array<{ date: string; count: number }> = []
      for (let day = 6; day >= 0; day--) {
        const date = today.subtract(week * 7 + day, 'day').format('YYYY-MM-DD')
        const count = entries.filter(e => e.date === date).length
        weekData.push({ date, count })
      }
      weeks.push(weekData)
    }
    
    return weeks
  }, [entries])

  const getHeatmapColor = (count: number) => {
    if (count === 0) return 'var(--color-cream-dark)'
    if (count === 1) return 'rgba(255, 217, 125, 0.4)'
    if (count === 2) return 'rgba(255, 217, 125, 0.7)'
    return 'var(--color-warm-orange)'
  }

  return (
    <div className={styles.container}>
      <TourGuide tourKey="stats" steps={tourSteps} />

      <motion.div
        className={styles.header}
        data-tour="header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className={styles.title}>{t('stats.title')}</h1>
          <p className={styles.subtitle}>{t('stats.subtitle')}</p>
        </div>
        <ExportPanel />
      </motion.div>

      {/* 统计卡片 */}
      <div className={styles.statsGrid} data-tour="stats">
        <motion.div
          className={styles.statCard}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className={styles.statIcon} />
          <div className={styles.statValue}>{streak}</div>
          <div className={styles.statLabel}>{t('stats.currentStreak')}</div>
        </motion.div>

        <motion.div
          className={styles.statCard}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className={styles.statIcon} />
          <div className={styles.statValue}>{stats.total}</div>
          <div className={styles.statLabel}>{t('stats.totalEntries')}</div>
        </motion.div>

        <motion.div
          className={styles.statCard}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className={styles.statIcon} />
          <div className={styles.statValue}>{stats.thisMonth}</div>
          <div className={styles.statLabel}>{t('stats.thisMonth')}</div>
        </motion.div>

        <motion.div
          className={styles.statCard}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className={styles.statIcon} />
          <div className={styles.statValue}>{stats.thisYear}</div>
          <div className={styles.statLabel}>{t('stats.thisYear')}</div>
        </motion.div>
      </div>

      {/* 热力图 */}
      <motion.div
        className={styles.heatmap}
        data-tour="heatmap"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h2 className={styles.sectionTitle}>{t('stats.recent12Weeks')}</h2>
        <div className={styles.heatmapGrid}>
          {heatmapData.map((week, weekIndex) => (
            <div key={weekIndex} className={styles.heatmapWeek}>
              {week.map((day, dayIndex) => (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  className={styles.heatmapCell}
                  style={{ backgroundColor: getHeatmapColor(day.count) }}
                  title={`${day.date}: ${day.count} ${t('stats.entries')}`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className={styles.heatmapLegend}>
          <span>{t('stats.less')}</span>
          <div className={styles.legendCell} style={{ backgroundColor: 'var(--color-cream-dark)' }} />
          <div className={styles.legendCell} style={{ backgroundColor: 'rgba(255, 217, 125, 0.4)' }} />
          <div className={styles.legendCell} style={{ backgroundColor: 'rgba(255, 217, 125, 0.7)' }} />
          <div className={styles.legendCell} style={{ backgroundColor: 'var(--color-warm-orange)' }} />
          <span>{t('stats.more')}</span>
        </div>
      </motion.div>

      {/* 热门标签 */}
      {stats.topTags.length > 0 && (
        <motion.div
          className={styles.tags}
          data-tour="tags"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className={styles.sectionTitle}>{t('stats.hotTags')}</h2>
          <div className={styles.tagList}>
            {stats.topTags.map(([tag, count]) => (
              <div key={tag} className={styles.tagItem}>
                <span className={styles.tagName}>#{tag}</span>
                <span className={styles.tagCount}>{count}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default StatsPage
