import React, { useState } from 'react'
import Header        from './components/Header'
import UploadZone    from './components/UploadZone'
import ImagePreview  from './components/ImagePreview'
import AnalysisResults from './components/AnalysisResults'
import ChatPanel     from './components/ChatPanel'
import { analyzeSkin } from './api/watson'
import styles from './App.module.css'

export default function App() {
  const [imageSrc,    setImageSrc]    = useState(null)
  const [imageB64,    setImageB64]    = useState(null)
  const [scanning,    setScanning]    = useState(false)
  const [analysisData,setAnalysisData]= useState(null)
  const [overlayLabel,setOverlayLabel]= useState('IMAGE LOADED · READY')
  const [chatInput,   setChatInput]   = useState('')
  const [error,       setError]       = useState(null)

  function handleFile(file, dataUrl) {
    setImageSrc(dataUrl)
    setImageB64(dataUrl.split(',')[1])
    setAnalysisData(null)
    setError(null)
    setOverlayLabel('IMAGE LOADED · READY')
  }

  async function runAnalysis() {
    setScanning(true)
    setError(null)
    setOverlayLabel('WATSON · ANALYZING')
    try {
      const result = await analyzeSkin(imageB64)
      setAnalysisData(result)
      setOverlayLabel('WATSON · ANALYSIS COMPLETE')
    } catch (err) {
      console.error('Analysis error:', err)
      setOverlayLabel('ANALYSIS FAILED')
      setError(err.message || 'Analysis failed. Please check your API key and try again.')
    } finally {
      setScanning(false)
    }
  }

  function resetAnalysis() {
    setImageSrc(null)
    setImageB64(null)
    setAnalysisData(null)
    setScanning(false)
    setError(null)
  }

  function handleIssueClick(issueName) {
    setChatInput(`Tell me more about ${issueName} and the best products to treat it at different price points.`)
  }

  return (
    <div className={styles.appRoot}>
      <Header />
      <div className={styles.layout}>
        {/* LEFT: Analysis Panel */}
        <div className={styles.analysisPanel}>
          {!imageSrc && (
            <>
              <UploadZone onFile={handleFile} />
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>◈</div>
                <div className={styles.emptyTitle}>DermIQ Skin Intelligence</div>
                <div className={styles.emptySub}>
                  Upload a facial photo to receive<br />
                  AI-powered skin analysis and<br />
                  personalised product recommendations
                </div>
              </div>
            </>
          )}

          {imageSrc && (
            <ImagePreview
              src={imageSrc}
              scanning={scanning}
              label={overlayLabel}
              analyzed={!!analysisData}
              onAnalyze={runAnalysis}
              onReset={resetAnalysis}
            />
          )}

          {/* Visible error banner */}
          {error && (
            <div className={styles.errorBanner} role="alert">
              <span className={styles.errorIcon}>⚠</span>
              <span>{error}</span>
              <button className={styles.errorDismiss} onClick={() => setError(null)}>✕</button>
            </div>
          )}

          {analysisData && (
            <AnalysisResults
              data={analysisData}
              onIssueClick={handleIssueClick}
            />
          )}
        </div>

        {/* RIGHT: Chatbot */}
        <div className={styles.chatColumn}>
          <ChatPanel
            analysisData={analysisData}
            externalInput={chatInput}
            onExternalHandled={() => setChatInput('')}
          />
        </div>
      </div>
    </div>
  )
}
