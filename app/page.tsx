'use client'

import { useState } from 'react'

export default function Home() {
  const [inputType, setInputType] = useState<'text' | 'url' | 'file'>('text')
  const [inputValue, setInputValue] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleProcess = async () => {
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: inputType, content: inputValue })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Errore durante l\'elaborazione')
      }

      setResult(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>🤖 Agente Lettore</h1>
        <p>Un agente intelligente che legge e analizza contenuti</p>
      </header>

      <div className="card">
        <div className="input-group">
          <label>Tipo di Input</label>
          <select
            value={inputType}
            onChange={(e) => setInputType(e.target.value as any)}
          >
            <option value="text">Testo</option>
            <option value="url">URL</option>
            <option value="file">File (JSON/CSV)</option>
          </select>
        </div>

        <div className="input-group">
          <label>
            {inputType === 'text' && 'Inserisci il testo da analizzare'}
            {inputType === 'url' && 'Inserisci l\'URL da leggere'}
            {inputType === 'file' && 'Incolla il contenuto del file'}
          </label>
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={
              inputType === 'text'
                ? 'Scrivi o incolla il testo qui...'
                : inputType === 'url'
                ? 'https://esempio.com/documento'
                : 'Incolla il contenuto JSON o CSV...'
            }
          />
        </div>

        <button
          className="button"
          onClick={handleProcess}
          disabled={!inputValue.trim() || loading}
        >
          {loading ? 'Elaborazione in corso...' : 'Analizza Contenuto'}
        </button>

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <span>Analizzando il contenuto...</span>
          </div>
        )}

        {error && (
          <div className="result-box error">
            <h3>⚠️ Errore</h3>
            <p>{error}</p>
          </div>
        )}

        {result && (
          <div className="result-box">
            <h3>✅ Risultati dell'Analisi</h3>

            <div className="stats">
              <div className="stat-item">
                <div className="stat-value">{result.stats.wordCount}</div>
                <div className="stat-label">Parole</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{result.stats.charCount}</div>
                <div className="stat-label">Caratteri</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{result.stats.lineCount}</div>
                <div className="stat-label">Righe</div>
              </div>
              {result.stats.sentiment && (
                <div className="stat-item">
                  <div className="stat-value">{result.stats.sentiment}</div>
                  <div className="stat-label">Sentiment</div>
                </div>
              )}
            </div>

            {result.summary && (
              <div style={{ marginTop: '1.5rem' }}>
                <h4>Riepilogo:</h4>
                <p style={{ marginTop: '0.5rem', lineHeight: '1.6' }}>{result.summary}</p>
              </div>
            )}

            {result.keywords && result.keywords.length > 0 && (
              <div style={{ marginTop: '1.5rem' }}>
                <h4>Parole Chiave:</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                  {result.keywords.map((keyword: string, i: number) => (
                    <span
                      key={i}
                      style={{
                        background: '#667eea',
                        color: 'white',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '1rem',
                        fontSize: '0.9rem'
                      }}
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {result.entities && result.entities.length > 0 && (
              <div style={{ marginTop: '1.5rem' }}>
                <h4>Entità Rilevate:</h4>
                <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
                  {result.entities.map((entity: any, i: number) => (
                    <li key={i}>{entity.text} ({entity.type})</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="features">
        <div className="feature-card">
          <h3>📝 Analisi Testo</h3>
          <p>Analizza testi per estrarre informazioni chiave, statistiche e sentiment</p>
        </div>
        <div className="feature-card">
          <h3>🌐 Lettura URL</h3>
          <p>Legge contenuti da pagine web e documenti online</p>
        </div>
        <div className="feature-card">
          <h3>📄 Parsing File</h3>
          <p>Elabora file JSON, CSV e altri formati strutturati</p>
        </div>
        <div className="feature-card">
          <h3>🔍 Estrazione Entità</h3>
          <p>Identifica persone, luoghi, organizzazioni e concetti</p>
        </div>
      </div>
    </div>
  )
}
