import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import styles from './WelcomePage.module.css'

interface Step {
  title: string
  desc: string
  visual: 'glow' | 'write' | 'wall' | 'start'
}

const steps: Step[] = [
  {
    title: '欢迎来到每日一光',
    desc: '每一天都有值得感恩的瞬间。在这里，你将把它们一一收集，让温暖的光照亮日常。',
    visual: 'glow'
  },
  {
    title: '写下你的感恩',
    desc: '每天花一分钟，写下今天让你感到温暖的一件事。不需要多伟大，一杯热茶、一句问候就很好。',
    visual: 'write'
  },
  {
    title: '汇聚成你的光墙',
    desc: '每一条感恩都会成为光墙上的一束光。日子久了，你会拥有一面属于自己的温暖风景。',
    visual: 'wall'
  },
  {
    title: '准备好开始了吗？',
    desc: '数据保存在本地，无需登录。现在就来记录你的第一束光吧。',
    visual: 'start'
  }
]

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir < 0 ? 300 : -300, opacity: 0 })
}

function StepVisual({ visual }: { visual: Step['visual'] }) {
  switch (visual) {
    case 'glow':
      return (
        <div className={styles.visual}>
          <motion.div
            className={styles.glowOrb}
            animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className={styles.glowRingOuter} />
          <div className={styles.glowRingInner} />
        </div>
      )
    case 'write':
      return (
        <div className={styles.visual}>
          <div className={styles.writeCard}>
            <div className={styles.writeLine} style={{ width: '80%' }} />
            <div className={styles.writeLine} style={{ width: '60%' }} />
            <div className={styles.writeLine} style={{ width: '70%' }} />
            <motion.div
              className={styles.writeCursor}
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          </div>
        </div>
      )
    case 'wall':
      return (
        <div className={styles.visual}>
          <div className={styles.wallGrid}>
            {[...Array(9)].map((_, i) => (
              <motion.div
                key={i}
                className={styles.wallCell}
                initial={{ opacity: 0.2 }}
                animate={{ opacity: [0.3, 0.8, 0.3] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.15,
                  ease: 'easeInOut'
                }}
              />
            ))}
          </div>
        </div>
      )
    case 'start':
      return (
        <div className={styles.visual}>
          <motion.div
            className={styles.startOrb}
            animate={{ scale: [0.9, 1.1, 0.9] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className={styles.startCore} />
            <div className={styles.startRay} style={{ transform: 'rotate(0deg) translateY(-40px)' }} />
            <div className={styles.startRay} style={{ transform: 'rotate(60deg) translateY(-40px)' }} />
            <div className={styles.startRay} style={{ transform: 'rotate(120deg) translateY(-40px)' }} />
            <div className={styles.startRay} style={{ transform: 'rotate(180deg) translateY(-40px)' }} />
            <div className={styles.startRay} style={{ transform: 'rotate(240deg) translateY(-40px)' }} />
            <div className={styles.startRay} style={{ transform: 'rotate(300deg) translateY(-40px)' }} />
          </motion.div>
        </div>
      )
  }
}

function WelcomePage() {
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(1)
  const navigate = useNavigate()

  const isLast = current === steps.length - 1

  const goNext = () => {
    if (isLast) {
      localStorage.setItem('gratitude-onboarded', 'true')
      navigate('/today')
    } else {
      setDirection(1)
      setCurrent(c => c + 1)
    }
  }

  const goPrev = () => {
    if (current > 0) {
      setDirection(-1)
      setCurrent(c => c - 1)
    }
  }

  const skip = () => {
    localStorage.setItem('gratitude-onboarded', 'true')
    navigate('/today')
  }

  const step = steps[current]

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        {/* 步骤指示器 */}
        <div className={styles.indicators}>
          {steps.map((_, i) => (
            <div
              key={i}
              className={`${styles.dot} ${i === current ? styles.dotActive : ''} ${i < current ? styles.dotDone : ''}`}
            />
          ))}
        </div>

        {/* 跳过按钮 */}
        {!isLast && (
          <button className={styles.skipBtn} onClick={skip}>
            跳过引导
          </button>
        )}

        {/* 内容区 */}
        <div className={styles.content}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              className={styles.slide}
            >
              <StepVisual visual={step.visual} />
              <h1 className={styles.title}>{step.title}</h1>
              <p className={styles.desc}>{step.desc}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 操作区 */}
        <div className={styles.actions}>
          {current > 0 && (
            <button className={styles.prevBtn} onClick={goPrev}>
              上一步
            </button>
          )}
          <button className={styles.nextBtn} onClick={goNext}>
            {isLast ? '开始记录' : '下一步'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default WelcomePage
