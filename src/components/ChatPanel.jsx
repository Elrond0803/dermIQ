import React, { useState, useRef, useEffect, useCallback } from 'react'
import DOMPurify from 'dompurify'
import { chatWithWatson } from '../api/watson'
import styles from './ChatPanel.module.css'

const INITIAL_MSG = {
  role: 'bot',
  html: false,
  text: "Hello! I'm Watson, your personal skincare AI. Upload and analyze your facial photo, then ask me about product recommendations at any budget. How can I help?",
}

export default function ChatPanel({ analysisData, externalInput, onExternalHandled }) {
  const [messages, setMessages]   = useState([INITIAL_MSG])
  const [history, setHistory]     = useState([])
  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const messagesEndRef             = useRef()
  const textareaRef                = useRef()

  // Stable addBotMsg so it can safely be listed in useEffect deps
  const addBotMsg = useCallback((text, isHtml = false) => {
    setMessages(m => [...m, { role: 'bot', text, html: isHtml }])
  }, [])

  // When analysis completes, post a summary message
  useEffect(() => {
    if (!analysisData) return
    const summary = `I just analyzed your skin. You scored **${analysisData.beautyScore}/100** (Grade: ${analysisData.grade}). Main concerns: ${(analysisData.issues || []).slice(0, 3).map(i => i.name).join(', ')}. Your skin type is **${analysisData.skinType}**. Would you like product recommendations?`
    addBotMsg(summary.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'), true)
    setHistory(h => [...h, { role: 'assistant', content: summary }])
  }, [analysisData, addBotMsg])

  // Handle issue tag clicks from AnalysisResults
  useEffect(() => {
    if (!externalInput) return
    setInput(externalInput)
    textareaRef.current?.focus()
    onExternalHandled()
  }, [externalInput, onExternalHandled])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(text) {
    if (!text.trim() || loading) return
    setMessages(m => [...m, { role: 'user', text }])
    setInput('')
    setLoading(true)

    // Pass the current history BEFORE appending userMsg —
    // watson.js appends the user message to avoid duplication.
    const prevHistory = history

    try {
      const reply = await chatWithWatson(prevHistory, text, analysisData)
      addBotMsg(reply, true)
      // Now update history with both the user turn and the assistant reply
      setHistory(h => [
        ...h,
        { role: 'user',      content: text  },
        { role: 'assistant', content: reply },
      ])
    } catch (err) {
      addBotMsg(getFallback(text), true)
    } finally {
      setLoading(false)
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) }
  }

  const chips = analysisData
    ? [
        { label: `Budget fix for ${(analysisData.issues||[])[0]?.name || 'issues'}`, q: `Give me budget products for ${(analysisData.issues||[])[0]?.name || 'my skin concerns'}` },
        { label: 'Luxury picks',    q: `What luxury products treat ${(analysisData.issues||[])[1]?.name || 'my main concern'}?` },
        { label: 'Full routine',    q: 'Give me a complete AM/PM skincare routine for my skin type' },
        { label: 'Key ingredients', q: 'What active ingredients should I look for?' },
      ]
    : [
        { label: 'Budget skincare', q: 'What budget products do you recommend?' },
        { label: 'Luxury skincare', q: 'What luxury skincare do you suggest?' },
        { label: 'Skin types',      q: 'Explain the different skin types' },
        { label: 'AM/PM routine',   q: 'What should a morning vs night routine look like?' },
      ]

  return (
    <div className={styles.panel}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.avatar}>W</div>
        <div>
          <div className={styles.botName}>Watson Skincare Advisor</div>
          <div className={styles.botSub}>Gemini AI · Beauty Intelligence</div>
        </div>
      </div>

      {/* Messages */}
      <div className={styles.messages}>
        {messages.map((msg, i) => (
          <div key={i} className={`${styles.msg} ${msg.role === 'bot' ? styles.bot : styles.user}`}>
            <div className={styles.msgMeta}>{msg.role === 'bot' ? 'Watson AI · now' : 'You · now'}</div>
            {msg.html
              ? <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(msg.text) }} />
              : <div>{msg.text}</div>
            }
          </div>
        ))}
        {loading && (
          <div className={`${styles.msg} ${styles.bot}`}>
            <div className={styles.msgMeta}>Watson AI</div>
            <div className={styles.typing}>
              <span className={styles.dot} /><span className={styles.dot} /><span className={styles.dot} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick chips */}
      <div className={styles.chips}>
        {chips.map((c, i) => (
          <button key={i} className={styles.chip} onClick={() => send(c.q)}>{c.label}</button>
        ))}
      </div>

      {/* Input */}
      <div className={styles.inputArea}>
        <textarea
          ref={textareaRef}
          className={styles.input}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask Watson about your skin analysis…"
          rows={1}
        />
        <button className={styles.sendBtn} onClick={() => send(input)} disabled={loading || !input.trim()}>
          ➤
        </button>
      </div>
    </div>
  )
}

function getFallback(q) {
  if (q.toLowerCase().includes('budget')) {
    return `Here are some great budget-friendly picks:<br><br>
<div class="product-card"><div class="product-name">CeraVe Foaming Cleanser</div><div class="product-brand">CeraVe</div><div class="product-price">$14 <span class="price-tier budget">Budget</span></div></div>
<div class="product-card"><div class="product-name">The Ordinary Niacinamide 10%</div><div class="product-brand">The Ordinary</div><div class="product-price">$8 <span class="price-tier budget">Budget</span></div></div>
<div class="product-card"><div class="product-name">Neutrogena Hydro Boost Serum</div><div class="product-brand">Neutrogena</div><div class="product-price">$22 <span class="price-tier budget">Budget</span></div></div>`
  }
  return 'Based on your skin analysis, I recommend a consistent routine targeting your primary concerns. Try asking me about budget, mid-range, or luxury options!'
}
