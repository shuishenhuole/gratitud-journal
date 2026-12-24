import { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import dayjs from 'dayjs'
import { useGratitudeStore } from '../stores/gratitudeStore'
import TourGuide from '../components/TourGuide'
import styles from './TimelinePage.module.css'

const tourSteps = [
  {
    target: '[data-tour="header"]',
    title: '时光回溯',
    desc: '通过日历视图查看每天的感恩记录，找回那些温暖的瞬间。',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="calendar"]',
    title: '日历视图',
    desc: '每个月以日历形式展示，有记录的日期会显示光点标记。',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="nav"]',
    title: '月份切换',
    desc: '点击左右箭头可以切换月份，查看不同时期的感恩记录。',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="day"]',
    title: '点击日期',
    desc: '点击任意日期查看当天的感恩内容，有光点的日期表示当天有记录。',
    placement: 'right' as const
  }
]

function TimelinePage() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [currentMonth, setCurrentMonth] = useState(dayjs())
  const { entries, loadEntries } = useGratitudeStore()

  useEffect(() => {
    loadEntries()
  }, [loadEntries])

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
    const endOfMonth = currentMonth.endOf('month')
    const startDay = startOfMonth.day()
    const daysInMonth = currentMonth.daysInMonth()

    const days: Array<{ date: string; day: number; hasEntry: boolean; isCurrentMonth: boolean }> = []

    // 填充上月空白
    for (let i = 0; i < startDay; i++) {
      days.push({ date: '', day: 0, hasEntry: false, isCurrentMonth: false })
    }

    // 本月日期
    for (let day = 1; day <= daysInMonth; day++) {
      const date = currentMonth.date(day).format('YYYY-MM-DD')
      days.push({
        date,
        day,
        hasEntry: entriesByDate.has(date),
        isCurrentMonth: true
      })
    }

    return days
  }, [currentMonth, entriesByDate])

  const selectedEntries = selectedDate ? entriesByDate.get(selectedDate) || [] : []

  const goToPrevMonth = () => setCurrentMonth(currentMonth.subtract(1, 'month'))
  const goToNextMonth = () => setCurrentMonth(currentMonth.add(1, 'month'))

  return (
    <div className={styles.container}>
      <TourGuide tourKey="timeline" steps={tourSteps} />

      <motion.div
        className={styles.header}
        data-tour="header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className={styles.title}>时光回溯</h1>
        <p className={styles.subtitle}>在时间的长河中找回那些温暖</p>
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
          <button className={styles.navBtn} onClick={goToPrevMonth}>←</button>
          <h2 className={styles.monthTitle}>
            {currentMonth.format('YYYY年MM月')}
          </h2>
          <button className={styles.navBtn} onClick={goToNextMonth}>→</button>
        </div>

        <div className={styles.weekdays}>
          {['日', '一', '二', '三', '四', '五', '六'].map(day => (
            <div key={day} className={styles.weekday}>{day}</div>
          ))}
        </div>

        <div className={styles.days}>
          {calendarDays.map((item, index) => {
            const isFirstEntry = item.hasEntry && !calendarDays.slice(0, index).some(d => d.hasEntry)
            return (
            <div
              key={index}
              className={`${styles.day} ${!item.isCurrentMonth ? styles.empty : ''} ${item.hasEntry ? styles.hasEntry : ''} ${selectedDate === item.date ? styles.selected : ''}`}
              data-tour={isFirstEntry ? 'day' : undefined}
              onClick={() => item.isCurrentMonth && setSelectedDate(item.date)}
            >
              {item.isCurrentMonth && (
                <>
                  <span className={styles.dayNumber}>{item.day}</span>
                  {item.hasEntry && <span className={styles.dot} />}
                </>
              )}
            </div>
            )
          })}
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
            {dayjs(selectedDate).format('MM月DD日')} 的光
          </h3>
          {selectedEntries.length === 0 ? (
            <p className={styles.noEntry}>这一天没有记录</p>
          ) : (
            <div className={styles.entryList}>
              {selectedEntries.map(entry => (
                <div key={entry.id} className={styles.entryItem}>
                  <p className={styles.entryContent}>{entry.content}</p>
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
    </div>
  )
}

export default TimelinePage
