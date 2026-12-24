import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './TourGuide.module.css'

interface TourStep {
  target: string // CSS selector
  title: string
  desc: string
  placement?: 'top' | 'bottom' | 'left' | 'right'
}

interface TourGuideProps {
  tourKey: string // 用于 localStorage 区分不同页面的引导
  steps: TourStep[]
  onComplete?: () => void
}

interface Rect {
  top: number
  left: number
  width: number
  height: number
}

function TourGuide({ tourKey, steps, onComplete }: TourGuideProps) {
  const [current, setCurrent] = useState(0)
  const [active, setActive] = useState(false)
  const [rect, setRect] = useState<Rect | null>(null)

  useEffect(() => {
    const done = localStorage.getItem(`tour-${tourKey}`)
    if (!done && steps.length > 0) {
      // 延迟启动，等页面渲染完成
      const timer = setTimeout(() => setActive(true), 600)
      return () => clearTimeout(timer)
    }
  }, [tourKey, steps.length])

  const updateRect = useCallback(() => {
    if (!active || current >= steps.length) return
    const el = document.querySelector(steps[current].target)
    if (el) {
      const r = el.getBoundingClientRect()
      setRect({
        top: r.top + window.scrollY,
        left: r.left + window.scrollX,
        width: r.width,
        height: r.height
      })
    }
  }, [active, current, steps])

  useEffect(() => {
    updateRect()
    window.addEventListener('resize', updateRect)
    window.addEventListener('scroll', updateRect)
    return () => {
      window.removeEventListener('resize', updateRect)
      window.removeEventListener('scroll', updateRect)
    }
  }, [updateRect])

  const finish = () => {
    localStorage.setItem(`tour-${tourKey}`, 'true')
    setActive(false)
    onComplete?.()
  }

  const next = () => {
    if (current < steps.length - 1) {
      setCurrent(c => c + 1)
    } else {
      finish()
    }
  }

  const prev = () => {
    if (current > 0) setCurrent(c => c - 1)
  }

  if (!active || !rect) return null

  const step = steps[current]
  const placement = step.placement || 'bottom'
  const padding = 8

  // 计算气泡位置
  const getTooltipStyle = (): React.CSSProperties => {
    const offset = 16
    switch (placement) {
      case 'bottom':
        return {
          top: rect.top + rect.height + padding + offset,
          left: rect.left + rect.width / 2,
          transform: 'translateX(-50%)'
        }
      case 'top':
        return {
          top: rect.top - padding - offset,
          left: rect.left + rect.width / 2,
          transform: 'translate(-50%, -100%)'
        }
      case 'right':
        return {
          top: rect.top + rect.height / 2,
          left: rect.left + rect.width + padding + offset,
          transform: 'translateY(-50%)'
        }
      case 'left':
        return {
          top: rect.top + rect.height / 2,
          left: rect.left - padding - offset,
          transform: 'translate(-100%, -50%)'
        }
    }
  }

  // 箭头方向
  const getArrowClass = () => {
    switch (placement) {
      case 'bottom': return styles.arrowTop
      case 'top': return styles.arrowBottom
      case 'right': return styles.arrowLeft
      case 'left': return styles.arrowRight
    }
  }

  return (
    <motion.div
      className={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* 遮罩层 - 使用 clip-path 挖洞 */}
      <div className={styles.mask}>
        <div
          className={styles.hole}
          style={{
            top: rect.top - padding,
            left: rect.left - padding,
            width: rect.width + padding * 2,
            height: rect.height + padding * 2
          }}
        />
      </div>

      {/* 高亮边框 */}
      <motion.div
        className={styles.highlight}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{
          top: rect.top - padding,
          left: rect.left - padding,
          width: rect.width + padding * 2,
          height: rect.height + padding * 2
        }}
      />

      {/* 气泡 */}
      <motion.div
        className={`${styles.tooltip} ${getArrowClass()}`}
        style={getTooltipStyle()}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        {/* 步骤指示 */}
        <div className={styles.stepIndicator}>
          {steps.map((_, i) => (
            <div
              key={i}
              className={`${styles.stepDot} ${i === current ? styles.stepDotActive : ''} ${i < current ? styles.stepDotDone : ''}`}
            />
          ))}
        </div>

        <h3 className={styles.tooltipTitle}>{step.title}</h3>
        <p className={styles.tooltipDesc}>{step.desc}</p>

        <div className={styles.tooltipActions}>
          <button className={styles.skipBtn} onClick={finish}>
            跳过
          </button>
          <div className={styles.navBtns}>
            {current > 0 && (
              <button className={styles.prevBtn} onClick={prev}>
                上一步
              </button>
            )}
            <button className={styles.nextBtn} onClick={next}>
              {current === steps.length - 1 ? '知道了' : '下一步'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default TourGuide
