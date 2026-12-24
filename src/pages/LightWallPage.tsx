import { useEffect, useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dayjs from 'dayjs'
import { useGratitudeStore } from '../stores/gratitudeStore'
import { useLanguage } from '../contexts/LanguageContext'
import LightCard from '../components/LightCard'
import TourGuide from '../components/TourGuide'
import type { GratitudeEntry } from '../utils/db'
import styles from './LightWallPage.module.css'

const tourSteps = [
  {
    target: '[data-tour="header"]',
    title: '我的光墙',
    desc: '这里展示你记录的所有感恩瞬间，每一条都是一束温暖的光。',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="search"]',
    title: '搜索与筛选',
    desc: '按关键词、情绪标签或日期范围快速定位过往记录。',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="grid"]',
    title: '光墙卡片',
    desc: '每条感恩以卡片形式展示，点击卡片可以查看详情或删除。',
    placement: 'top' as const
  }
]

function LightWallPage() {
  const [selectedEntry, setSelectedEntry] = useState<GratitudeEntry | null>(null)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedMood, setSelectedMood] = useState('')
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' })
  const { entries, loadEntries, moodTags, searchEntries, deleteEntry } = useGratitudeStore()
  const { t, language } = useLanguage()

  useEffect(() => {
    loadEntries()
  }, [loadEntries])

  // 搜索结果
  const filteredEntries = useMemo(() => {
    if (!searchKeyword.trim() && !selectedMood && !dateRange.start && !dateRange.end) return entries

    let results = entries

    if (searchKeyword.trim()) {
      results = searchEntries(searchKeyword, dateRange.start && dateRange.end ? dateRange : undefined)
    } else if (dateRange.start || dateRange.end) {
      results = searchEntries('', dateRange.start && dateRange.end ? dateRange : undefined)
    }

    if (selectedMood) {
      results = results.filter(e => e.mood === selectedMood)
    }

    return results
  }, [searchKeyword, selectedMood, dateRange, entries, searchEntries])

  const handleDelete = async (entry: GratitudeEntry) => {
    if (entry.id) {
      await deleteEntry(entry.id)
      setSelectedEntry(null)
    }
  }

  const hasActiveFilter = searchKeyword.trim() || selectedMood || dateRange.start || dateRange.end

  return (
    <div className={styles.container}>
      <TourGuide tourKey="light-wall" steps={tourSteps} />

      <motion.div
        className={styles.header}
        data-tour="header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className={styles.title}>{t('lightWall.title')}</h1>
        <p className={styles.subtitle}>{t('lightWall.subtitle')}</p>
      </motion.div>

      {/* 搜索与筛选 */}
      <motion.div
        className={styles.searchSection}
        data-tour="search"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {/* 搜索框 */}
        <div className={styles.searchBox}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder={t('lightWall.searchPlaceholder')}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
          {searchKeyword && (
            <button className={styles.searchClear} onClick={() => setSearchKeyword('')}>&times;</button>
          )}
        </div>

        {/* 日期范围 */}
        <div className={styles.dateRange}>
          <input
            type="date"
            className={styles.dateInput}
            value={dateRange.start}
            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
          />
          <span className={styles.dateSeparator}>{t('lightWall.dateTo')}</span>
          <input
            type="date"
            className={styles.dateInput}
            value={dateRange.end}
            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
          />
          {(dateRange.start || dateRange.end) && (
            <button
              className={styles.dateClear}
              onClick={() => setDateRange({ start: '', end: '' })}
            >
              {t('lightWall.clear')}
            </button>
          )}
        </div>

        {/* 情绪标签筛选 */}
        <div className={styles.moodFilter}>
          <span className={styles.moodLabel}>{t('lightWall.moodFilter')}</span>
          <div className={styles.moodTags}>
            <button
              className={`${styles.moodTag} ${selectedMood === '' ? styles.moodTagActive : ''}`}
              onClick={() => setSelectedMood('')}
            >
              {t('lightWall.all')}
            </button>
            {moodTags.map(moodTag => (
              <button
                key={moodTag}
                className={`${styles.moodTag} ${selectedMood === moodTag ? styles.moodTagActive : ''}`}
                onClick={() => setSelectedMood(selectedMood === moodTag ? '' : moodTag)}
              >
                {moodTag}
              </button>
            ))}
          </div>
        </div>

        {hasActiveFilter && (
          <div className={styles.filterResult}>
            {t('lightWall.foundRecords')} <span className={styles.resultCount}>{filteredEntries.length}</span> {t('lightWall.records')}
          </div>
        )}
      </motion.div>

      {filteredEntries.length === 0 ? (
        <motion.div
          className={styles.empty}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className={styles.emptyIcon} />
          <p className={styles.emptyText}>
            {hasActiveFilter ? t('lightWall.noMatch') : t('lightWall.goRecord')}
          </p>
        </motion.div>
      ) : (
        <motion.div className={styles.grid} data-tour="grid" layout>
          <AnimatePresence>
            {filteredEntries.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div data-tour={index === 0 ? 'card' : undefined}>
                  <LightCard
                    entry={entry}
                    onClick={() => setSelectedEntry(entry)}
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* 详情弹窗 */}
      <AnimatePresence>
        {selectedEntry && (
          <motion.div
            className={styles.modal}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedEntry(null)}
          >
            <motion.div
              className={styles.modalContent}
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className={styles.closeButton}
                onClick={() => setSelectedEntry(null)}
              >
                ×
              </button>
              <div className={styles.modalDate}>
                {dayjs(selectedEntry.createdAt).format(language === 'zh' ? 'YYYY年MM月DD日 dddd' : 'MMMM D, YYYY dddd')}
              </div>
              {selectedEntry.context && (
                <div className={styles.modalContext}>{selectedEntry.context}</div>
              )}
              <p className={styles.modalText}>{selectedEntry.content}</p>
              {selectedEntry.mood && (
                <span className={styles.modalMood}>{selectedEntry.mood}</span>
              )}
              {selectedEntry.tags.length > 0 && (
                <div className={styles.modalTags}>
                  {selectedEntry.tags.map(tag => (
                    <span key={tag} className={styles.tag}>#{tag}</span>
                  ))}
                </div>
              )}
              {selectedEntry.imageUrl && (
                <div className={styles.modalImage}>
                  <img src={selectedEntry.imageUrl} alt="感恩瞬间" />
                </div>
              )}
              <button
                className={styles.deleteButton}
                onClick={() => handleDelete(selectedEntry)}
              >
                {t('lightWall.deleteRecord')}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default LightWallPage
