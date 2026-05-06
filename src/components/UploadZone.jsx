import React, { useRef, useState } from 'react'
import styles from './UploadZone.module.css'

export default function UploadZone({ onFile }) {
  const inputRef = useRef()
  const [dragging, setDragging] = useState(false)

  function handleFile(file) {
    if (!file || !file.type.match('image.*')) return
    const reader = new FileReader()
    reader.onload = e => onFile(file, e.target.result)
    reader.readAsDataURL(file)
  }

  return (
    <div className={styles.section}>
      <div className={styles.label}>Image Input · Watson Visual Recognition</div>
      <div
        className={`${styles.zone} ${dragging ? styles.over : ''}`}
        onClick={() => inputRef.current.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
      >
        <div className={styles.icon}>⬡</div>
        <div className={styles.title}>Drop facial image or click to upload</div>
        <div className={styles.sub}>Supported: JPG · PNG · WEBP · Up to 10 MB</div>
        <div className={styles.powered}>Powered by IBM Watson Visual Recognition</div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={e => handleFile(e.target.files[0])}
      />
    </div>
  )
}
