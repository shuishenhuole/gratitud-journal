import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import styles from './GratitudePet.module.css'

const petMessages = [
  '今天也要感恩哦~',
  '你做得很棒！',
  '记录美好瞬间吧',
  '感恩让生活更温暖',
  '继续加油呀~',
  '发现生活中的小确幸',
  '每一天都值得感恩',
  '你是最棒的！'
]

function GratitudePet() {
  const [position, setPosition] = useState({ x: 100, y: 100 })
  const [message, setMessage] = useState('')
  const [showMessage, setShowMessage] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  // 随机移动
  useEffect(() => {
    if (isDragging) return

    const moveInterval = setInterval(() => {
      const newX = Math.random() * (window.innerWidth - 100)
      const newY = Math.random() * (window.innerHeight - 150) + 50
      setPosition({ x: newX, y: newY })
    }, 8000) // 每8秒移动一次

    return () => clearInterval(moveInterval)
  }, [isDragging])

  // 随机显示鼓励消息
  useEffect(() => {
    const messageInterval = setInterval(() => {
      const randomMessage = petMessages[Math.floor(Math.random() * petMessages.length)]
      setMessage(randomMessage)
      setShowMessage(true)
      
      setTimeout(() => {
        setShowMessage(false)
      }, 3000)
    }, 12000) // 每12秒显示一次

    return () => clearInterval(messageInterval)
  }, [])

  const handleClick = () => {
    const randomMessage = petMessages[Math.floor(Math.random() * petMessages.length)]
    setMessage(randomMessage)
    setShowMessage(true)
    setTimeout(() => setShowMessage(false), 3000)
  }

  return (
    <motion.div
      className={styles.petContainer}
      animate={{
        x: position.x,
        y: position.y
      }}
      transition={{
        type: 'spring',
        stiffness: 50,
        damping: 20,
        duration: 2
      }}
      drag
      dragConstraints={{
        top: 0,
        left: 0,
        right: window.innerWidth - 80,
        bottom: window.innerHeight - 120
      }}
      dragElastic={0.1}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={() => setIsDragging(false)}
      onClick={handleClick}
    >
      {/* 消息气泡 */}
      {showMessage && (
        <motion.div
          className={styles.messageBubble}
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 10 }}
        >
          {message}
        </motion.div>
      )}

      {/* 宠物身体 - 纯CSS绘制的光球小宠物 */}
      <div className={styles.pet}>
        <div className={styles.petGlow} />
        <div className={styles.petBody}>
          {/* 头顶小光角 */}
          <div className={`${styles.petEar} ${styles.petEarLeft}`} />
          <div className={`${styles.petEar} ${styles.petEarRight}`} />
          {/* 眼睛 */}
          <div className={`${styles.petEye} ${styles.petEyeLeft}`} />
          <div className={`${styles.petEye} ${styles.petEyeRight}`} />
          {/* 腮红 */}
          <div className={`${styles.petBlush} ${styles.petBlushLeft}`} />
          <div className={`${styles.petBlush} ${styles.petBlushRight}`} />
          {/* 嘴巴 */}
          <div className={styles.petMouth} />
          {/* 小尾巴光点 */}
          <div className={styles.petTail} />
        </div>
      </div>
    </motion.div>
  )
}

export default GratitudePet
