import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dayjs from 'dayjs'
import { useGratitudeStore } from '../stores/gratitudeStore'
import type { GratitudeEntry } from '../utils/db'
import styles from './HistoryToday.module.css'

function HistoryToday() {
  const [history, setHistory] = useState<GratitudeEntry[]>([])
  const [expanded, setExpanded] = useState(false)
  const getHistoryToday = useGratitudeStore(s => s.getHistoryToday)

  useEffect(() => {
    getHistoryToday().then(setHistory)
  }, [getHistoryToday])

  if (history.length === 0) return null

  const today = dayjs()
  const display = expanded ? history : history.slice(0, 1)

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      data-tour="history"
    >
      <div className={styles.header}>
        <div className={styles.headerIcon}>
          <div className={styles.capsule} />
        </div>
        <div>
          <h3 className={styles.title}>那年今日</h3>
          <p className={styles.subtitle}>
            {today.month() + 1}月{today.date()}日的时光胶囊
          </p>
        </div>
      </div>

      <div className={styles.list}>
        <AnimatePresence>
          {display.map((entry, i) => (
            <motion.div
              key={entry.id}
              className={styles.item}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className={styles.yearBadge}>
                {dayjs(entry.createdAt).format('YYYY')}
              </div>
              <p className={styles.content}>{entry.content}</p>
              {entry.tags.length > 0 && (
                <div className={styles.tags}>
                  {entry.tags.map(tag => (
                    <span key={tag} className={styles.tag}>#{tag}</span>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {history.length > 1 && (
        <button
          className={styles.toggleBtn}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? '收起' : `查看全部 ${history.length} 条`}
        </button>
      )}
    </motion.div>
  )
}

export default HistoryToday
