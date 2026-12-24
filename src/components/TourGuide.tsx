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
  const [direction, setDirection] = useState(1)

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
  const tooltipWidth = 280
  const tooltipHeight = 180 // 估算高度

  // 智能计算气泡位置，避免溢出
  const getTooltipStyle = (): React.CSSProperties => {
    const offset = 16
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const scrollX = window.scrollX
    const scrollY = window.scrollY

    let top = 0
    let left = 0
    let transform = ''
    let actualPlacement = step.placement || 'bottom'

    // 计算理想位置
    switch (step.placement || 'bottom') {
      case 'bottom':
        top = rect.top + rect.height + padding + offset
        left = rect.left + rect.width / 2
        transform = 'translateX(-50%)'
        break
      case 'top':
        top = rect.top - padding - offset
        left = rect.left + rect.width / 2
        transform = 'translate(-50%, -100%)'
        break
      case 'right':
        top = rect.top + rect.height / 2
        left = rect.left + rect.width + padding + offset
        transform = 'translateY(-50%)'
        break
      case 'left':
        top = rect.top + rect.height / 2
        left = rect.left - padding - offset
        transform = 'translate(-100%, -50%)'
        break
    }

    // 边界检测和调整
    const tooltipLeft = left - (transform.includes('-50%') ? tooltipWidth / 2 : transform.includes('-100%') ? tooltipWidth : 0)
    const tooltipTop = top - (transform.includes('-100%') ? tooltipHeight : transform.includes('-50%') ? tooltipHeight / 2 : 0)

    // 水平边界
    if (tooltipLeft < scrollX + 16) {
      left = scrollX + 16 + (transform.includes('-50%') ? tooltipWidth / 2 : transform.includes('-100%') ? tooltipWidth : 0)
    } else if (tooltipLeft + tooltipWidth > scrollX + viewportWidth - 16) {
      left = scrollX + viewportWidth - 16 - (transform.includes('-50%') ? tooltipWidth / 2 : 0)
      if (transform.includes('-100%')) {
        left = scrollX + viewportWidth - 16 + tooltipWidth
      }
    }

    // 垂直边界 - 如果超出底部，改为上方显示
    if ((step.placement || 'bottom') === 'bottom' && top + tooltipHeight > scrollY + viewportHeight - 16) {
      top = rect.top - padding - offset
      transform = 'translate(-50%, -100%)'
      actualPlacement = 'top'
    }
    // 如果超出顶部，改为下方显示
    else if (step.placement === 'top' && top - tooltipHeight < scrollY + 16) {
      top = rect.top + rect.height + padding + offset
      transform = 'translateX(-50%)'
      actualPlacement = 'bottom'
    }

    return { top, left, transform, '--actual-placement': actualPlacement } as React.CSSProperties
  }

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

  const tooltipStyle = getTooltipStyle()
  const actualPlacement = tooltipStyle['--actual-placement'] as string

  return (
    <motion.div
      className={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* 遮罩层 - 使用 clip-path 挖洞 */}
      <div className={styles.mask}>
        <motion.div
          className={styles.hole}
          animate={{
            top: rect.top - padding,
            left: rect.left - padding,
            width: rect.width + padding * 2,
            height: rect.height + padding * 2
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      </div>

      {/* 高亮边框 */}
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

      {/* 气泡 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          className={`${styles.tooltip} ${getArrowClass(actualPlacement)}`}
          style={{
            top: tooltipStyle.top,
            left: tooltipStyle.left,
          }}
          initial={{ 
            opacity: 0, 
            scale: 0.85,
            x: direction * 30
          }}
          animate={{ 
            opacity: 1, 
            scale: 1,
            x: 0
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
          {/* 步骤指示器 */}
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
              跳过
            </button>
            <div className={styles.navBtns}>
              {current > 0 && (
                <button
                  className={styles.prevBtn}
                  onClick={prev}
                >
                  上一步
                </button>
              )}
              <button className={styles.nextBtn} onClick={next}>
                {current === steps.length - 1 ? '知道了' : '下一步'}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

export default TourGuide
