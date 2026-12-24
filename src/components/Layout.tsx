import { Outlet, NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import GratitudePet from './GratitudePet'
import { useTheme } from '../contexts/ThemeContext'
import { useLanguage } from '../contexts/LanguageContext'
import styles from './Layout.module.css'

function Layout() {
  const { theme, toggleTheme } = useTheme()
  const { language, toggleLanguage, t } = useLanguage()

  const navItems = [
    { path: '/today', label: t('nav.today'), marker: 'sun' },
    { path: '/light-wall', label: t('nav.lightWall'), marker: 'wall' },
    { path: '/timeline', label: t('nav.timeline'), marker: 'cal' },
    { path: '/stats', label: t('nav.stats'), marker: 'chart' }
  ]

  return (
    <div className={styles.layout}>
      <nav className={styles.nav}>
        <NavLink to="/today" className={styles.logo}>
          <span className={styles.logoDot} />
          <span className={styles.logoText}>{language === 'zh' ? '每日一光' : 'Daily Light'}</span>
        </NavLink>
        <div className={styles.navLinks}>
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/today'}
              className={({ isActive }) => 
                `${styles.navLink} ${isActive ? styles.active : ''}`
              }
            >
              <span className={`${styles.navMarker} ${styles[item.marker]}`} />
              <span className={styles.navLabel}>{item.label}</span>
            </NavLink>
          ))}
        </div>
        <div className={styles.controls}>
          <button 
            className={styles.controlBtn}
            onClick={toggleTheme}
            title={language === 'zh' ? '切换主题' : 'Toggle theme'}
          >
            <span className={`${styles.themeIcon} ${theme === 'dark' ? styles.moon : styles.sun}`} />
          </button>
          <button 
            className={styles.controlBtn}
            onClick={toggleLanguage}
            title="Switch language"
          >
            <span className={styles.langIcon}>{language === 'zh' ? 'EN' : '中'}</span>
          </button>
        </div>
      </nav>
      
      <main className={styles.main}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Outlet />
        </motion.div>
      </main>

      {/* 感恩小宠物 */}
      <GratitudePet />
    </div>
  )
}

export default Layout
