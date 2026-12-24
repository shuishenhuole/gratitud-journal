import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGratitudeStore } from '../stores/gratitudeStore'
import styles from './TodayPage.module.css'

const prompts = [
  '今天有什么让你感到温暖的？',
  '今天最让你感恩的一件小事是什么？',
  '今天谁让你感到被关心？',
  '今天有什么值得记住的美好瞬间？',
  '今天生活给了你什么小礼物？'
]

function TodayPage() {
  const [content, setContent] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [prompt] = useState(() => prompts[Math.floor(Math.random() * prompts.length)])

  const { todayEntry, addEntry, streak, loadTodayEntry, calculateStreak } = useGratitudeStore()

  useEffect(() => {
    loadTodayEntry()
    calculateStreak()
  }, [loadTodayEntry, calculateStreak])

  const handleAddTag = () => {
    const tag = tagInput.trim()
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag])
      setTagInput('')
    }
  }

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag))
  }

  const handleSubmit = async () => {
    if (!content.trim()) return
    await addEntry(content.trim(), tags)
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
    setContent('')
    setTags([])
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleAddTag()
    }
  }

  if (todayEntry && !submitted) {
    return (
      <div className={styles.container}>
        <motion.div
          className={styles.doneCard}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className={styles.doneIcon}>🌟</div>
          <h2 className={styles.doneTitle}>今天的光已经记录</h2>
          <p className={styles.doneContent}>{todayEntry.content}</p>
          {todayEntry.tags.length > 0 && (
            <div className={styles.doneTags}>
              {todayEntry.tags.map(tag => (
                <span key={tag} className={styles.tag}>#{tag}</span>
              ))}
            </div>
          )}
          <p className={styles.doneHint}>明天再来收集新的光芒吧</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      {/* 连续天数 */}
      {streak > 0 && (
        <motion.div
          className={styles.streak}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <span className={styles.streakNumber}>{streak}</span>
          <span className={styles.streakLabel}>天连续记录</span>
        </motion.div>
      )}

      {/* 引导语 */}
      <motion.div
        className={styles.prompt}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <p className={styles.promptText}>{prompt}</p>
      </motion.div>

      {/* 编辑器 */}
      <motion.div
        className={styles.editor}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <textarea
          className={styles.textarea}
          placeholder="写下今天让你感恩的事..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
        />

        {/* 标签输入 */}
        <div className={styles.tagSection}>
          <div className={styles.tagInputWrapper}>
            <input
              type="text"
              className={styles.tagInput}
              placeholder="添加标签（回车确认）"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          {tags.length > 0 && (
            <div className={styles.tagList}>
              {tags.map(tag => (
                <span
                  key={tag}
                  className={styles.tag}
                  onClick={() => handleRemoveTag(tag)}
                >
                  #{tag} ×
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 提交按钮 */}
        <motion.button
          className={styles.submitBtn}
          onClick={handleSubmit}
          disabled={!content.trim()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className={styles.submitIcon}>☀️</span>
          记录这束光
        </motion.button>
      </motion.div>

      {/* 提交成功动画 */}
      <AnimatePresence>
        {submitted && (
          <motion.div
            className={styles.successOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className={styles.successGlow}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default TodayPage
