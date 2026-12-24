import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGratitudeStore } from '../stores/gratitudeStore'
import LightCard from '../components/LightCard'
import type { GratitudeEntry } from '../utils/db'
import styles from './LightWallPage.module.css'

function LightWallPage() {
  const [selectedEntry, setSelectedEntry] = useState<GratitudeEntry | null>(null)
  const { entries, loadEntries } = useGratitudeStore()

  useEffect(() => {
    loadEntries()
  }, [loadEntries])

  return (
    <div className={styles.container}>
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className={styles.title}>我的光墙</h1>
        <p className={styles.subtitle}>每一束光都是值得珍藏的瞬间</p>
      </motion.div>

      {entries.length === 0 ? (
        <motion.div
          className={styles.empty}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className={styles.emptyIcon}>🌙</div>
          <p className={styles.emptyText}>还没有光芒，去记录今天的第一束光吧</p>
        </motion.div>
      ) : (
        <motion.div className={styles.grid} layout>
          <AnimatePresence>
            {entries.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <LightCard
                  entry={entry}
                  onClick={() => setSelectedEntry(entry)}
                />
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
                {new Date(selectedEntry.createdAt).toLocaleDateString('zh-CN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  weekday: 'long'
                })}
              </div>
              <p className={styles.modalText}>{selectedEntry.content}</p>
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default LightWallPage
