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
  enter: (dir: number) => ({ 
    x: dir > 0 ? 200 : -200, 
    opacity: 0,
    scale: 0.95
  }),
  center: { 
    x: 0, 
    opacity: 1,
    scale: 1
  },
  exit: (dir: number) => ({ 
    x: dir < 0 ? 200 : -200, 
    opacity: 0,
    scale: 0.95
  })
}

// 背景浮动光斑
function FloatingOrbs() {
  return (
    <div className={styles.orbs}>
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className={styles.orb}
          initial={{ 
            x: Math.random() * 400 - 200,
            y: Math.random() * 400 - 200,
            scale: 0.5 + Math.random() * 0.5
          }}
          animate={{
            x: [null, Math.random() * 200 - 100],
            y: [null, Math.random() * 200 - 100],
            scale: [null, 0.8 + Math.random() * 0.4]
          }}
          transition={{
            duration: 8 + Math.random() * 4,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut'
          }}
          style={{
            animationDelay: `${i * 0.5}s`
          }}
        />
      ))}
    </div>
  )
}

function StepVisual({ visual, isActive }: { visual: Step['visual']; isActive: boolean }) {
  switch (visual) {
    case 'glow':
      return (
        <div className={styles.visual}>
          {/* 多层光环 */}
          <motion.div
            className={styles.glowLayer3}
            animate={{ scale: isActive ? [1, 1.15, 1] : 1, opacity: isActive ? [0.2, 0.4, 0.2] : 0.2 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className={styles.glowLayer2}
            animate={{ scale: isActive ? [1, 1.1, 1] : 1, opacity: isActive ? [0.3, 0.5, 0.3] : 0.3 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          />
          <motion.div
            className={styles.glowLayer1}
            animate={{ scale: isActive ? [1, 1.05, 1] : 1 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className={styles.glowCore}
            animate={{ 
              scale: isActive ? [1, 1.1, 1] : 1,
              boxShadow: isActive 
                ? ['0 0 30px rgba(255,217,125,0.4)', '0 0 60px rgba(255,217,125,0.7)', '0 0 30px rgba(255,217,125,0.4)']
                : '0 0 30px rgba(255,217,125,0.4)'
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* 环绕光点 */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className={styles.orbitDot}
              style={{ 
                '--angle': `${i * 45}deg`,
                '--delay': `${i * 0.1}s`
              } as React.CSSProperties}
              animate={{ 
                rotate: 360,
                opacity: isActive ? [0.3, 1, 0.3] : 0.3
              }}
              transition={{ 
                rotate: { duration: 12, repeat: Infinity, ease: 'linear' },
                opacity: { duration: 2, repeat: Infinity, delay: i * 0.15 }
              }}
            />
          ))}
        </div>
      )
    case 'write':
      return (
        <div className={styles.visual}>
          <motion.div
            className={styles.writeCard}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            {/* 装饰线 */}
            <div className={styles.writeDeco} />
            {/* 书写线条 */}
            <div className={styles.writeLines}>
              <motion.div
                className={styles.writeLine}
                initial={{ width: 0 }}
                animate={{ width: '85%' }}
                transition={{ duration: 0.8, delay: 0.3 }}
              />
              <motion.div
                className={styles.writeLineShort}
                initial={{ width: 0 }}
                animate={{ width: '60%' }}
                transition={{ duration: 0.6, delay: 0.6 }}
              />
              <motion.div
                className={styles.writeLine}
                initial={{ width: 0 }}
                animate={{ width: '75%' }}
                transition={{ duration: 0.7, delay: 0.9 }}
              />
            </div>
            {/* 光标 */}
            <motion.div
              className={styles.writeCursor}
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
            {/* 漂浮标签 */}
            <motion.div
              className={styles.writeTag}
              initial={{ scale: 0, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ delay: 1.2, type: 'spring' }}
            >
              <span>#温暖</span>
            </motion.div>
          </motion.div>
        </div>
      )
    case 'wall':
      return (
        <div className={styles.visual}>
          <div className={styles.wallContainer}>
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className={styles.wallCard}
                initial={{ scale: 0, opacity: 0, y: 20 }}
                animate={{ 
                  scale: 1, 
                  opacity: 1, 
                  y: 0,
                  boxShadow: isActive 
                    ? ['0 2px 8px rgba(244,162,97,0.1)', '0 4px 20px rgba(255,217,125,0.4)', '0 2px 8px rgba(244,162,97,0.1)']
                    : '0 2px 8px rgba(244,162,97,0.1)'
                }}
                transition={{ 
                  scale: { delay: i * 0.08, type: 'spring', stiffness: 200 },
                  opacity: { delay: i * 0.08 },
                  y: { delay: i * 0.08 },
                  boxShadow: { duration: 2, repeat: Infinity, delay: i * 0.15 }
                }}
                style={{
                  '--row': Math.floor(i / 4),
                  '--col': i % 4
                } as React.CSSProperties}
              />
            ))}
          </div>
        </div>
      )
    case 'start':
      return (
        <div className={styles.visual}>
          {/* 放射光芒 */}
          <div className={styles.startRays}>
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className={styles.startRay}
                style={{ transform: `rotate(${i * 30}deg)` }}
                animate={{ 
                  scaleY: isActive ? [0.6, 1, 0.6] : 0.6,
                  opacity: isActive ? [0.4, 0.8, 0.4] : 0.4
                }}
                transition={{ 
                  duration: 1.5, 
                  repeat: Infinity, 
                  delay: i * 0.1,
                  ease: 'easeInOut'
                }}
              />
            ))}
          </div>
          {/* 核心圆 */}
          <motion.div
            className={styles.startCore}
            animate={{ 
              scale: isActive ? [1, 1.15, 1] : 1
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <motion.div
              className={styles.startInner}
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            />
          </motion.div>
          {/* 外环 */}
          <motion.div
            className={styles.startRing}
            animate={{ 
              scale: isActive ? [1, 1.1, 1] : 1,
              opacity: isActive ? [0.3, 0.6, 0.3] : 0.3
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
          />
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
      {/* 背景光斑 */}
      <FloatingOrbs />

      <motion.div 
        className={styles.card}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* 顶部装饰 */}
        <div className={styles.cardDeco}>
          <motion.div 
            className={styles.decoLine}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          />
        </div>

        {/* 步骤指示器 */}
        <div className={styles.indicators}>
          {steps.map((_, i) => (
            <motion.div
              key={i}
              className={`${styles.dot} ${i === current ? styles.dotActive : ''} ${i < current ? styles.dotDone : ''}`}
              layout
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            />
          ))}
        </div>

        {/* 跳过按钮 */}
        {!isLast && (
          <motion.button 
            className={styles.skipBtn} 
            onClick={skip}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            跳过
          </motion.button>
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
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              className={styles.slide}
            >
              <StepVisual visual={step.visual} isActive={true} />
              
              <motion.h1 
                className={styles.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {step.title}
              </motion.h1>
              
              <motion.p 
                className={styles.desc}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                {step.desc}
              </motion.p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 操作区 */}
        <motion.div 
          className={styles.actions}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <AnimatePresence mode="wait">
            {current > 0 && (
              <motion.button
                key="prev"
                className={styles.prevBtn}
                onClick={goPrev}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <span className={styles.btnArrow}>←</span>
                上一步
              </motion.button>
            )}
          </AnimatePresence>
          
          <motion.button
            className={styles.nextBtn}
            onClick={goNext}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {isLast ? '开始记录' : '下一步'}
            {!isLast && <span className={styles.btnArrow}>→</span>}
            {isLast && <span className={styles.btnSpark}>✨</span>}
          </motion.button>
        </motion.div>

        {/* 底部页码 */}
        <motion.div 
          className={styles.pageNum}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <span className={styles.pageCurrent}>{current + 1}</span>
          <span className={styles.pageDivider}>/</span>
          <span className={styles.pageTotal}>{steps.length}</span>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default WelcomePage
