import { Outlet, NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import styles from './Layout.module.css'

const navItems = [
  { path: '/today', label: '今日感恩', marker: 'sun' },
  { path: '/light-wall', label: '光墙', marker: 'wall' },
  { path: '/timeline', label: '时光回溯', marker: 'cal' },
  { path: '/stats', label: '我的数据', marker: 'chart' }
]

function Layout() {
  return (
    <div className={styles.layout}>
      <nav className={styles.nav}>
        <NavLink to="/today" className={styles.logo}>
          <span className={styles.logoDot} />
          <span className={styles.logoText}>每日一光</span>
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
    </div>
  )
}

export default Layout
