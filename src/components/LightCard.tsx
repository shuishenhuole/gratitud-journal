import { motion } from 'framer-motion'
import dayjs from 'dayjs'
import type { GratitudeEntry } from '../utils/db'
import styles from './LightCard.module.css'

interface LightCardProps {
  entry: GratitudeEntry
  onClick?: () => void
  showDate?: boolean
}

function LightCard({ entry, onClick, showDate = true }: LightCardProps) {
  return (
    <motion.div
      className={styles.card}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ 
        opacity: 1, 
        scale: 1,
      }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ 
        scale: 1.02,
        boxShadow: '0 0 30px rgba(255, 217, 125, 0.4)'
      }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
    >
      <div className={styles.glow} />
      
      {showDate && (
        <div className={styles.date}>
          {dayjs(entry.createdAt).format('MM月DD日')}
        </div>
      )}
      
      <p className={styles.content}>{entry.content}</p>
      
      {entry.tags.length > 0 && (
        <div className={styles.tags}>
          {entry.tags.map(tag => (
            <span key={tag} className={styles.tag}>#{tag}</span>
          ))}
        </div>
      )}
      
      {entry.imageUrl && (
        <div className={styles.imageWrapper}>
          <img src={entry.imageUrl} alt="感恩瞬间" />
        </div>
      )}
    </motion.div>
  )
}

export default LightCard
