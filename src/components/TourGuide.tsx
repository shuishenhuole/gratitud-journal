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

interface TooltipSize {
  width: number
  height: number
}

function TourGuide({ tourKey, steps, onComplete }: TourGuideProps) {
  const { t } = useLanguage()
  const [current, setCurrent] = useState(0)
  const [active, setActive] = useState(false)
  const [rect, setRect] = useState<ViewRect | null>(null)
  const [direction, setDirection] = useState(1)
  const [pos, setPos] = useState<TooltipPos>({ top: 0, left: 0, actualPlacement: 'bottom' })
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const done = localStorage.getItem(`tour-${tourKey}`)
    if (!done && steps.length > 0) {
      const timer = setTimeout(() => setActive(true), 600)
      return () => clearTimeout(timer)
    }
  }, [tourKey, steps.length])

  // 获取目标元素的视口坐标（fixed 定位用）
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
      // 确保目标元素在视口中可见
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
    const timer = setTimeout(updateRect, 100)
    return () => clearTimeout(timer)
  }, [current, updateRect])

  // 计算气泡位置
  const calcPosition = useCallback((size: TooltipSize): TooltipPos => {
    if (!rect) return { top: 0, left: 0, actualPlacement: 'bottom' }
    const vw = window.innerWidth
    const vh = window.innerHeight
    const padding = 8
    const offset = 16
    const step = steps[current] || { placement: 'bottom' }

    let top = 0
    let left = 0
    let actualPlacement = step.placement || 'bottom'

    // 理想位置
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

    // 水平边界检测 - 使用实际测量的宽度，为 0 时用默认值
    const tooltipW = size.width > 0 ? size.width : 280
    if (left - tooltipW / 2 < 16) {
      left = 16 + tooltipW / 2
    } else if (left + tooltipW / 2 > vw - 16) {
      left = vw - 16 - tooltipW / 2
    }

    // 最终边界钳制，确保 tooltip 完全在视口内
    left = Math.max(tooltipW / 2 + 16, Math.min(left, vw - tooltipW / 2 - 16))

    // 垂直 - 超出底部则翻到上方
    if ((step.placement || 'bottom') === 'bottom' && top + size.height > vh - 16) {
      top = rect.top - padding - offset
      actualPlacement = 'top'
    }
    // 超出顶部则翻到下方
    else if (step.placement === 'top' && top - size.height < 16) {
      top = rect.top + rect.height + padding + offset
      actualPlacement = 'bottom'
    }

    // 确保不超出视口
    top = Math.max(16, Math.min(top, vh - size.height - 16))

    return { top, left, actualPlacement }
  }, [rect, current, steps])

  // 浏览器绘制完成后测量实际尺寸并修正位置
  useEffect(() => {
    if (!tooltipRef.current || !rect) return
    const w = tooltipRef.current.offsetWidth || 280
    const h = tooltipRef.current.offsetHeight || 180
    setPos(calcPosition({ width: w, height: h }))
  }, [rect, current, calcPosition])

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
          className={`${styles.tooltip} ${getArrowClass(pos.actualPlacement)}`}
          style={{
            top: pos.top,
            left: pos.left,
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
