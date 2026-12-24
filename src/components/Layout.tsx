import { Outlet, NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import styles from './Layout.module.css'

const navItems = [
  { path: '/', label: '今日感恩', icon: '☀️' },
  { path: '/light-wall', label: '光墙', icon: '✨' },
  { path: '/timeline', label: '时光回溯', icon: '📅' },
  { path: '/stats', label: '我的数据', icon: '📊' }
]

function Layout() {
  return (
    <div className={styles.layout}>
      <nav className={styles.nav}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🌅</span>
          <span className={styles.logoText}>每日一光</span>
        </div>
        <div className={styles.navLinks}>
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => 
                `${styles.navLink} ${isActive ? styles.active : ''}`
              }
            >
              <span className={styles.navIcon}>{item.icon}</span>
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
