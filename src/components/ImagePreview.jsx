import React from 'react'
import styles from './ImagePreview.module.css'

export default function ImagePreview({ src, scanning, label, onAnalyze, onReset, analyzed }) {
  return (
    <div className={styles.container}>
      <div className={styles.imgWrap}>
        <img src={src} alt="Uploaded face" className={styles.img} />
        <div className={styles.overlay}>
          <div className={styles.overlayLabel}>{label}</div>
          {scanning && <div className={styles.scanLine} />}
        </div>
      </div>

      {scanning && (
        <div className={styles.progressTrack}>
          <div className={styles.progressFill} />
        </div>
      )}

      {!analyzed ? (
        <button
          className={`${styles.btn} ${styles.primary}`}
          onClick={onAnalyze}
          disabled={scanning}
        >
          <span className={scanning ? styles.spinning : ''}>◈</span>
          {scanning ? 'Watson is analyzing…' : 'Run IBM Watson Skin Analysis'}
        </button>
      ) : (
        <button className={`${styles.btn} ${styles.ghost}`} onClick={onReset}>
          ↺ &nbsp;Analyze New Image
        </button>
      )}
    </div>
  )
}
