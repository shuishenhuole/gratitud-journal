import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import { useGratitudeStore } from '../stores/gratitudeStore'
import TourGuide from '../components/TourGuide'
import styles from './TodayPage.module.css'

dayjs.locale('zh-cn')

const prompts = [
  '今天有什么让你感到温暖的？',
  '今天最让你感恩的一件小事是什么？',
  '今天谁让你感到被关心？',
  '今天有什么值得记住的美好瞬间？',
  '今天生活给了你什么小礼物？'
]

const tourSteps = [
  {
    target: '[data-tour="streak"]',
    title: '连续记录天数',
    desc: '这里显示你连续记录感恩的天数，坚持每天记录，看着数字增长吧！',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="prompt"]',
    title: '每日引导语',
    desc: '每天会给你不同的引导语，帮助你找到今天值得感恩的事。',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="today-list"]',
    title: '今日光芒',
    desc: '这里展示你今天记录的所有感恩，可以随时添加更多。',
    placement: 'bottom' as const
  },
  {
    target: '[data-tour="editor"]',
    title: '记录你的感恩',
    desc: '在这里写下今天让你感到温暖的事，不需要很长，几句话就很好。',
    placement: 'top' as const
  },
  {
    target: '[data-tour="tags"]',
    title: '添加标签',
    desc: '给这条感恩添加标签，方便以后按主题回顾，比如 #家人 #工作 #日常。',
    placement: 'top' as const
  },
  {
    target: '[data-tour="submit"]',
    title: '记录这束光',
    desc: '写好后点击这里，这条感恩就会成为你光墙上的一束光！',
    placement: 'top' as const
  }
]

function TodayPage() {
  const [content, setContent] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [mood, setMood] = useState<string>('')
  const [submitted, setSubmitted] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [dailyPrompt] = useState(() => prompts[Math.floor(Math.random() * prompts.length)])

  const { 
    todayEntries, addEntry, deleteEntry, streak, loadTodayEntries, calculateStreak,
    templates, loadTemplates, addTemplate, deleteTemplate, moodTags
  } = useGratitudeStore()

  useEffect(() => {
    loadTodayEntries()
    calculateStreak()
    loadTemplates()
  }, [loadTodayEntries, calculateStreak, loadTemplates])

  // 自动生成上下文
  const generateContext = () => {
    const now = dayjs()
    const weekday = now.format('dddd')
    const dateStr = now.format('MM月DD日')
    return `${dateStr} ${weekday}`
  }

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
    const context = generateContext()
    await addEntry(content.trim(), tags, mood || undefined, context)
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 2000)
    setContent('')
    setTags([])
    setMood('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleDelete = async (id: number) => {
    await deleteEntry(id)
  }

  const handleUseTemplate = (template: { content: string; tags: string[] }) => {
    setContent(template.content)
    setTags(template.tags)
    setShowTemplates(false)
  }

  const handleSaveTemplate = () => {
    if (!content.trim()) return
    const name = prompt('给模板起个名字：')
    if (name) {
      addTemplate(name, content, tags)
    }
  }

  return (
    <div className={styles.container}>
      {/* 漫游引导 */}
      <TourGuide tourKey="today" steps={tourSteps} />

      {/* 连续天数 */}
      {streak > 0 && (
        <motion.div
          className={styles.streak}
          data-tour="streak"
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
        data-tour="prompt"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <p className={styles.promptText}>{dailyPrompt}</p>
      </motion.div>

      {/* 今日已有记录 */}
      {todayEntries.length > 0 && (
        <motion.div
          className={styles.todayList}
          data-tour="today-list"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <h3 className={styles.todayListTitle}>
            今日光芒
            <span className={styles.todayCount}>{todayEntries.length}</span>
          </h3>
          <AnimatePresence>
            {todayEntries.map((entry, index) => (
              <motion.div
                key={entry.id}
                className={styles.todayEntry}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className={styles.todayEntryDot} />
                <div className={styles.todayEntryContent}>
                  {entry.context && (
                    <div className={styles.todayEntryContext}>{entry.context}</div>
                  )}
                  <p className={styles.todayEntryText}>{entry.content}</p>
                  {entry.mood && (
                    <span className={styles.todayEntryMood}>{entry.mood}</span>
                  )}
                  {entry.tags.length > 0 && (
                    <div className={styles.todayEntryTags}>
                      {entry.tags.map(tag => (
                        <span key={tag} className={styles.tag}>#{tag}</span>
                      ))}
                    </div>
                  )}
                  <span className={styles.todayEntryTime}>
                    {new Date(entry.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <button
                  className={styles.todayEntryDelete}
                  onClick={() => entry.id && handleDelete(entry.id)}
                  title="删除"
                >
                  ×
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* 编辑器 */}
      <motion.div
        className={styles.editor}
        data-tour="editor"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {/* 模板按钮 */}
        <div className={styles.templateBar}>
          <button
            className={styles.templateBtn}
            onClick={() => setShowTemplates(!showTemplates)}
          >
            使用模板
          </button>
          {content.trim() && (
            <button
              className={styles.templateBtn}
              onClick={handleSaveTemplate}
            >
              保存为模板
            </button>
          )}
        </div>

        {/* 模板列表 */}
        <AnimatePresence>
          {showTemplates && templates.length > 0 && (
            <motion.div
              className={styles.templateList}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {templates.map(template => (
                <div key={template.id} className={styles.templateItem}>
                  <div className={styles.templateItemContent}>
                    <strong>{template.name}</strong>
                    <p>{template.content}</p>
                    {template.tags.length > 0 && (
                      <div className={styles.templateItemTags}>
                        {template.tags.map(tag => (
                          <span key={tag} className={styles.tag}>#{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className={styles.templateItemActions}>
                    <button
                      className={styles.templateUseBtn}
                      onClick={() => handleUseTemplate(template)}
                    >
                      使用
                    </button>
                    <button
                      className={styles.templateDeleteBtn}
                      onClick={() => deleteTemplate(template.id)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 情绪标签选择 */}
        <div className={styles.moodSection}>
          <span className={styles.moodLabel}>此刻心情：</span>
          <div className={styles.moodTags}>
            {moodTags.map(moodTag => (
              <button
                key={moodTag}
                className={`${styles.moodTag} ${mood === moodTag ? styles.moodTagActive : ''}`}
                onClick={() => setMood(mood === moodTag ? '' : moodTag)}
              >
                {moodTag}
              </button>
            ))}
            <input
              type="text"
              className={styles.moodCustomInput}
              placeholder="自定义心情..."
              value={mood && !moodTags.includes(mood) ? mood : ''}
              onChange={(e) => setMood(e.target.value)}
            />
          </div>
        </div>

        <textarea
          className={styles.textarea}
          placeholder="写下今天让你感恩的事..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
        />

        {/* 标签输入 */}
        <div className={styles.tagSection} data-tour="tags">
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
          data-tour="submit"
          onClick={handleSubmit}
          disabled={!content.trim()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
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
