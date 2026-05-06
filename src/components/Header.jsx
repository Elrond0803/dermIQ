import React from 'react'
import styles from './Header.module.css'

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <span className={styles.ibm}>DERM</span>
        <span className={styles.sep}>|</span>
        <span className={styles.name}>IQ Analytics</span>
      </div>

      <nav className={styles.nav}>
        <span className={`${styles.tab} ${styles.active}`}>Analysis</span>
        <span className={`${styles.tab} ${styles.tabDisabled}`} title="Coming soon">History</span>
        <span className={`${styles.tab} ${styles.tabDisabled}`} title="Coming soon">Settings</span>
      </nav>

      <div className={styles.status}>
        <span className={styles.dot} />
        <span className={styles.statusLabel}>Watson AI · Online</span>
      </div>
    </header>
  )
}
