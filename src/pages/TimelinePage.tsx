import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dayjs from 'dayjs'
import { useGratitudeStore } from '../stores/gratitudeStore'
import { useLanguage } from '../contexts/LanguageContext'
import TourGuide from '../components/TourGuide'
import type { GratitudeEntry } from '../utils/db'
import styles from './TimelinePage.module.css'

const tourSteps = [
  {
    target: '[data-tour="header"]',
    title: '时光回溯',
    desc: '通过日历查看每天的感恩记录，或抽取高光卡重温温暖瞬间。',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="calendar"]',
    title: '日历视图',
    desc: '每个月以日历形式展示，有记录的日期会显示光点标记。',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="highlight"]',
    title: '抽取高光卡',
    desc: '点击按钮随机抽取一条过往的感恩记录，让温暖重现。',
    placement: 'bottom' as const
  }
]

function TimelinePage() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [currentMonth, setCurrentMonth] = useState(dayjs())
  const [highlightEntry, setHighlightEntry] = useState<GratitudeEntry | null>(null)

  const { entries, getRandomHighlight } = useGratitudeStore()
  const { t, language } = useLanguage()

  // 按日期分组
  const entriesByDate = useMemo(() => {
    const map = new Map<string, typeof entries>()
    entries.forEach(entry => {
      const existing = map.get(entry.date) || []
      map.set(entry.date, [...existing, entry])
    })
    return map
  }, [entries])

  // 生成日历
  const calendarDays = useMemo(() => {
    const startOfMonth = currentMonth.startOf('month')
    const startDay = startOfMonth.day()
    const daysInMonth = currentMonth.daysInMonth()

    const days: Array<{ date: string; day: number; hasEntry: boolean }> = []

    for (let i = 0; i < startDay; i++) {
      days.push({ date: '', day: 0, hasEntry: false })
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = currentMonth.date(day).format('YYYY-MM-DD')
      days.push({
        date,
        day,
        hasEntry: entriesByDate.has(date)
      })
    }

    return days
  }, [currentMonth, entriesByDate])

  const selectedEntries = selectedDate ? entriesByDate.get(selectedDate) || [] : []

  const goToPrevMonth = () => setCurrentMonth(currentMonth.subtract(1, 'month'))
  const goToNextMonth = () => setCurrentMonth(currentMonth.add(1, 'month'))

  const handleRandomHighlight = () => {
    setHighlightEntry(getRandomHighlight())
  }

  return (
    <div className={styles.container}>
      <TourGuide tourKey="timeline" steps={tourSteps} />

      <motion.div
        className={styles.header}
        data-tour="header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className={styles.title}>{t('timeline.title')}</h1>
        <p className={styles.subtitle}>{t('timeline.subtitle')}</p>
      </motion.div>

      {/* 日历 */}
      <motion.div
        className={styles.calendar}
        data-tour="calendar"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className={styles.calendarHeader} data-tour="nav">
          <button className={styles.navBtn} onClick={goToPrevMonth}>&larr;</button>
          <h2 className={styles.monthTitle}>
            {currentMonth.format(language === 'zh' ? 'YYYY年MM月' : 'MMMM YYYY')}
          </h2>
          <button className={styles.navBtn} onClick={goToNextMonth}>&rarr;</button>
        </div>

        <div className={styles.weekdays}>
          {(language === 'zh' ? ['日', '一', '二', '三', '四', '五', '六'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']).map(day => (
            <div key={day} className={styles.weekday}>{day}</div>
          ))}
        </div>

        <div className={styles.days}>
          {calendarDays.map((item, index) => (
            <div
              key={index}
              className={`${styles.day} ${!item.date ? styles.empty : ''} ${item.hasEntry ? styles.hasEntry : ''} ${selectedDate === item.date ? styles.selected : ''}`}
              onClick={() => item.date && setSelectedDate(item.date)}
            >
              {item.date && (
                <>
                  <span className={styles.dayNumber}>{item.day}</span>
                  {item.hasEntry && <span className={styles.dot} />}
                </>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* 选中日期的内容 */}
      {selectedDate && (
        <motion.div
          className={styles.selectedDay}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h3 className={styles.selectedDate}>
            {dayjs(selectedDate).format(language === 'zh' ? 'MM月DD日' : 'MMMM D')} {language === 'zh' ? '的光' : ''}
          </h3>
          {selectedEntries.length === 0 ? (
            <p className={styles.noEntry}>{language === 'zh' ? '这一天没有记录' : 'No records for this day'}</p>
          ) : (
            <div className={styles.entryList}>
              {selectedEntries.map(entry => (
                <div key={entry.id} className={styles.entryItem}>
                  {entry.context && (
                    <div className={styles.entryContext}>{entry.context}</div>
                  )}
                  <p className={styles.entryContent}>{entry.content}</p>
                  {entry.mood && (
                    <span className={styles.entryMood}>{entry.mood}</span>
                  )}
                  {entry.tags.length > 0 && (
                    <div className={styles.entryTags}>
                      {entry.tags.map(tag => (
                        <span key={tag} className={styles.tag}>#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* 抽取高光卡 */}
      <motion.div
        className={styles.highlightSection}
        data-tour="highlight"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <button className={styles.highlightBtn} onClick={handleRandomHighlight}>
          {t('timeline.highlight')}
        </button>

        <AnimatePresence>
          {highlightEntry && (
            <motion.div
              className={styles.highlightCard}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <div className={styles.highlightGlow} />
              <div className={styles.highlightContent}>
                {highlightEntry.context && (
                  <div className={styles.highlightContext}>{highlightEntry.context}</div>
                )}
                <p className={styles.highlightText}>{highlightEntry.content}</p>
                {highlightEntry.mood && (
                  <span className={styles.highlightMood}>{highlightEntry.mood}</span>
                )}
                {highlightEntry.tags.length > 0 && (
                  <div className={styles.highlightTags}>
                    {highlightEntry.tags.map(tag => (
                      <span key={tag} className={styles.tag}>#{tag}</span>
                    ))}
                  </div>
                )}
                <div className={styles.highlightDate}>
                  {dayjs(highlightEntry.createdAt).format(language === 'zh' ? 'YYYY年MM月DD日' : 'MMMM D, YYYY')}
                </div>
              </div>
              <button className={styles.highlightClose} onClick={() => setHighlightEntry(null)}>&times;</button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

export default TimelinePage
