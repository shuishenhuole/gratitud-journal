import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './TourGuide.module.css'
import { useLanguage } from '../contexts/LanguageContext'

interface TourStep {
  target: string // CSS selector
  title: string
  desc: string
  placement?: 'top' | 'bottom' | 'left' | 'right'
}

interface TourGuideProps {
  tourKey: string
  steps: TourStep[]
  onComplete?: () => void
}

interface ViewRect {
  top: number
  left: number
  width: number
  height: number
}

interface TooltipPos {
  top: number
  left: number
  actualPlacement: string
}

function TourGuide({ tourKey, steps, onComplete }: TourGuideProps) {
  const { t } = useLanguage()
  const [current, setCurrent] = useState(0)
  const [active, setActive] = useState(false)
  const [rect, setRect] = useState<ViewRect | null>(null)
  const [direction, setDirection] = useState(1)
  const [pos, setPos] = useState<TooltipPos | null>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const done = localStorage.getItem(`tour-${tourKey}`)
    if (!done && steps.length > 0) {
      const timer = setTimeout(() => setActive(true), 600)
      return () => clearTimeout(timer)
    }
  }, [tourKey, steps.length])

  // 获取目标元素的视口坐标
  const updateRect = useCallback(() => {
    if (!active || current >= steps.length) return
    const el = document.querySelector(steps[current].target)
    if (el) {
      const r = el.getBoundingClientRect()
      setRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height
      })
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [active, current, steps])

  useEffect(() => {
    updateRect()
    window.addEventListener('resize', updateRect)
    window.addEventListener('scroll', updateRect, { passive: true })
    return () => {
      window.removeEventListener('resize', updateRect)
      window.removeEventListener('scroll', updateRect)
    }
  }, [updateRect])

  // 步骤切换时重新定位
  useEffect(() => {
    // 切换步骤时先重置 pos，等测量完再显示
    setPos(null)
    const timer = setTimeout(updateRect, 100)
    return () => clearTimeout(timer)
  }, [current, updateRect])

  // 测量 tooltip 实际尺寸并计算位置
  useEffect(() => {
    if (!tooltipRef.current || !rect) return

    // 使用 requestAnimationFrame 确保元素已完全渲染
    const raf = requestAnimationFrame(() => {
      if (!tooltipRef.current) return

      const el = tooltipRef.current
      const rect_box = el.getBoundingClientRect()
      const w = rect_box.width || 280
      const h = rect_box.height || 180

      const vw = window.innerWidth
      const vh = window.innerHeight
      const padding = 8
      const offset = 16
      const step = steps[current] || { placement: 'bottom' }
      
      // 小屏幕（宽度 <= 480px）时，tooltip 居中显示
      const isSmallScreen = vw <= 480
      
      let top = 0
      let left = 0
      let actualPlacement = step.placement || 'bottom'

      if (isSmallScreen) {
        // 小屏幕：居中显示
        left = vw / 2
        top = (vh - h) / 2
        actualPlacement = 'bottom'
      } else {
        // 大屏幕：根据目标位置计算
        switch (step.placement || 'bottom') {
          case 'bottom':
            top = rect.top + rect.height + padding + offset
            left = rect.left + rect.width / 2
            break
          case 'top':
            top = rect.top - padding - offset
            left = rect.left + rect.width / 2
            break
          case 'right':
            top = rect.top + rect.height / 2
            left = rect.left + rect.width + padding + offset
            break
          case 'left':
            top = rect.top + rect.height / 2
            left = rect.left - padding - offset
            break
        }

        // 水平边界钳制
        const halfW = w / 2
        if (left - halfW < 16) {
          left = 16 + halfW
        } else if (left + halfW > vw - 16) {
          left = vw - 16 - halfW
        }

        // 垂直 - 超出底部则翻到上方
        if ((step.placement || 'bottom') === 'bottom' && top + h > vh - 16) {
          top = rect.top - padding - offset
          actualPlacement = 'top'
        }
        // 超出顶部则翻到下方
        else if (step.placement === 'top' && top - h < 16) {
          top = rect.top + rect.height + padding + offset
          actualPlacement = 'bottom'
        }

        // 垂直边界钳制
        top = Math.max(16, Math.min(top, vh - h - 16))
      }

      setPos({ top, left, actualPlacement })
    })

    return () => cancelAnimationFrame(raf)
  }, [rect, current, steps])

  const finish = () => {
    localStorage.setItem(`tour-${tourKey}`, 'true')
    setActive(false)
    onComplete?.()
  }

  const skipAll = () => {
    // 跳过所有导航
    const tourKeys = ['today', 'light-wall', 'timeline', 'stats']
    tourKeys.forEach(key => localStorage.setItem(`tour-${key}`, 'true'))
    setActive(false)
    onComplete?.()
  }

  const next = () => {
    if (current < steps.length - 1) {
      setDirection(1)
      setCurrent(c => c + 1)
    } else {
      finish()
    }
  }

  const prev = () => {
    if (current > 0) {
      setDirection(-1)
      setCurrent(c => c - 1)
    }
  }

  if (!active || !rect) return null

  const step = steps[current]
  const padding = 8

  // 箭头方向
  const getArrowClass = (placement: string) => {
    switch (placement) {
      case 'bottom': return styles.arrowTop
      case 'top': return styles.arrowBottom
      case 'right': return styles.arrowLeft
      case 'left': return styles.arrowRight
      default: return styles.arrowTop
    }
  }

  // clip-path 挖洞
  const clipPath = `polygon(
    0% 0%, 0% 100%,
    ${rect.left - padding}px 100%,
    ${rect.left - padding}px ${rect.top - padding}px,
    ${rect.left + rect.width + padding}px ${rect.top - padding}px,
    ${rect.left + rect.width + padding}px ${rect.top + rect.height + padding}px,
    ${rect.left - padding}px ${rect.top + rect.height + padding}px,
    ${rect.left - padding}px 100%,
    100% 100%, 100% 0%
  )`

  return (
    <motion.div
      className={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className={styles.mask}
        animate={{ clipPath }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        style={{ clipPath }}
      />

      <motion.div
        className={styles.highlight}
        animate={{
          top: rect.top - padding,
          left: rect.left - padding,
          width: rect.width + padding * 2,
          height: rect.height + padding * 2
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          ref={tooltipRef}
          className={`${styles.tooltip} ${pos ? getArrowClass(pos.actualPlacement) : ''}`}
          style={{
            top: pos?.top ?? -9999,
            left: pos?.left ?? -9999,
            opacity: pos ? 1 : 0,
          }}
          initial={{ 
            opacity: 0, 
            scale: 0.85,
            x: direction * 30
          }}
          animate={{ 
            opacity: pos ? 1 : 0, 
            scale: pos ? 1 : 0.85,
            x: pos ? 0 : direction * 30
          }}
          exit={{ 
            opacity: 0, 
            scale: 0.85,
            x: -direction * 30
          }}
          transition={{ 
            type: 'spring', 
            stiffness: 400, 
            damping: 30
          }}
        >
          <div className={styles.stepIndicator}>
            {steps.map((_, i) => (
              <motion.div
                key={i}
                className={`${styles.stepDot} ${i === current ? styles.stepDotActive : ''} ${i < current ? styles.stepDotDone : ''}`}
                layout
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              />
            ))}
          </div>

          <h3 className={styles.tooltipTitle}>
            {step.title}
          </h3>
          
          <p className={styles.tooltipDesc}>
            {step.desc}
          </p>

          <div className={styles.tooltipActions}>
            <button className={styles.skipBtn} onClick={finish}>
              {t('common.skip')}
            </button>
            <button className={styles.skipAllBtn} onClick={skipAll}>
              {t('common.skipAll')}
            </button>
            <div className={styles.navBtns}>
              {current > 0 && (
                <button
                  className={styles.prevBtn}
                  onClick={prev}
                >
                  {t('common.prev')}
                </button>
              )}
              <button className={styles.nextBtn} onClick={next}>
                {current === steps.length - 1 ? t('common.done') : t('common.next')}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

export default TourGuide
