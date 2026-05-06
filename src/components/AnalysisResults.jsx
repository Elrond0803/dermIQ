import React, { useEffect, useRef } from 'react'
import styles from './AnalysisResults.module.css'

const METRIC_LABELS = {
  hydration:      'Hydration',
  evenness:       'Tone Evenness',
  texture:        'Texture',
  radiance:       'Radiance',
  clarity:        'Clarity',
  poreVisibility: 'Pore Score',
}

function scoreClass(val) {
  if (val >= 75) return styles.good
  if (val >= 55) return styles.warn
  return styles.bad
}

export default function AnalysisResults({ data, onIssueClick }) {
  const barRefs = useRef({})

  useEffect(() => {
    // Animate bars after mount
    const t = setTimeout(() => {
      Object.entries(barRefs.current).forEach(([key, el]) => {
        if (el) el.style.width = el.dataset.w
      })
    }, 150)
    return () => clearTimeout(t)
  }, [data])

  const score = data.beautyScore

  return (
    <div className={styles.root}>
      {/* BEAUTY SCORE */}
      <div className={styles.scoreCard}>
        <div className={styles.scoreHeader}>
          <div>
            <div className={styles.scoreTitle}>Overall Beauty Score</div>
            <div className={styles.scoreNumber}>
              {score}<span>/100</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className={styles.scoreGrade}>Grade: {data.grade} · {data.skinType}</div>
            {data.age && <div className={styles.scoreAge}>Est. age: {data.age}</div>}
            <div className={styles.watsonLabel}>Computed by Watson</div>
          </div>
        </div>
        <div className={styles.barTrack}>
          <div
            className={styles.barFill}
            ref={el => { if (el) { el.style.width = '0'; setTimeout(() => { el.style.width = score + '%' }, 150) } }}
          />
        </div>
      </div>

      {/* SUB METRICS */}
      <div className={styles.metricsGrid}>
        {Object.entries(data.metrics).map(([key, raw]) => {
          const val = key === 'poreVisibility' ? 100 - raw : raw
          const cls = scoreClass(val)
          return (
            <div key={key} className={styles.metricCell}>
              <div className={styles.metricName}>{METRIC_LABELS[key] || key}</div>
              <div className={`${styles.metricScore} ${cls}`}>{val}</div>
              <div className={styles.metricBarTrack}>
                <div
                  className={`${styles.metricBarFill} ${cls}`}
                  data-w={val + '%'}
                  style={{ width: 0 }}
                  ref={el => { barRefs.current[key] = el }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* DETECTED ISSUES */}
      <div className={styles.issuesSection}>
        <div className={styles.issuesTitle}>Detected Conditions</div>
        <div className={styles.tagGrid}>
          {(data.issues || []).map((iss, i) => (
            <span
              key={i}
              className={`${styles.issueTag} ${styles['sev_' + iss.severity]}`}
              onClick={() => onIssueClick && onIssueClick(iss.name)}
              title={`Click to ask Watson about ${iss.name}`}
            >
              <span className={styles.issueDot} />
              {iss.name} · {iss.area}
            </span>
          ))}
        </div>
      </div>

      {/* ANALYSIS REPORT */}
      <div className={styles.reportCard}>
        <div className={styles.reportLabel}>Watson Analysis Report</div>
        <div className={styles.reportText}>
          <span className={styles.reportComment}>// WATSON REPORT</span>
          <br /><br />
          {data.analysisReport}
          <br /><br />
          {data.skinProfile}
        </div>
      </div>
    </div>
  )
}
