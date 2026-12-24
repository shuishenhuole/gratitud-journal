import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { exportMarkdownFile, exportJSONFile, exportPDFFile } from '../utils/export'
import styles from './ExportPanel.module.css'

function ExportPanel() {
  const [expanded, setExpanded] = useState(false)
  const [exporting, setExporting] = useState<string | null>(null)

  const handleExport = async (type: 'markdown' | 'json' | 'pdf') => {
    setExporting(type)
    try {
      if (type === 'markdown') {
        await exportMarkdownFile()
      } else if (type === 'json') {
        await exportJSONFile()
      } else {
        await exportPDFFile()
      }
    } catch (error) {
      console.error('导出失败:', error)
    } finally {
      setExporting(null)
      setExpanded(false)
    }
  }

  return (
    <div className={styles.container}>
      <motion.button
        className={styles.triggerBtn}
        onClick={() => setExpanded(!expanded)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <div className={styles.icon}>
          <div className={styles.downloadIcon} />
        </div>
        <span>导出数据</span>
      </motion.button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            className={styles.panel}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <button
              className={styles.option}
              onClick={() => handleExport('markdown')}
              disabled={exporting !== null}
            >
              <div className={styles.optionIcon}>
                <div className={styles.mdIcon} />
              </div>
              <div className={styles.optionContent}>
                <span className={styles.optionTitle}>Markdown 格式</span>
                <span className={styles.optionDesc}>适合阅读和打印</span>
              </div>
              {exporting === 'markdown' && (
                <div className={styles.loading} />
              )}
            </button>

            <button
              className={styles.option}
              onClick={() => handleExport('pdf')}
              disabled={exporting !== null}
            >
              <div className={styles.optionIcon}>
                <div className={styles.pdfIcon} />
              </div>
              <div className={styles.optionContent}>
                <span className={styles.optionTitle}>PDF 格式</span>
                <span className={styles.optionDesc}>适合存档和分享</span>
              </div>
              {exporting === 'pdf' && (
                <div className={styles.loading} />
              )}
            </button>

            <button
              className={styles.option}
              onClick={() => handleExport('json')}
              disabled={exporting !== null}
            >
              <div className={styles.optionIcon}>
                <div className={styles.jsonIcon} />
              </div>
              <div className={styles.optionContent}>
                <span className={styles.optionTitle}>JSON 格式</span>
                <span className={styles.optionDesc}>适合备份和迁移</span>
              </div>
              {exporting === 'json' && (
                <div className={styles.loading} />
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ExportPanel
