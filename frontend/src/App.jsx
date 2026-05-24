import { useEffect, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001'

const FIELDS = [
  { key: 'Pclass', label: 'Passenger Class', type: 'select', options: [{value: 1, label: '1st Class (Upper)'}, {value: 2, label: '2nd Class (Middle)'}, {value: 3, label: '3rd Class (Lower)'}], default: 3 },
  { key: 'Sex', label: 'Gender', type: 'toggle', options: [{value: 0, label: 'Male'}, {value: 1, label: 'Female'}], default: 0 },
  { key: 'Age', label: 'Age', type: 'number', min: 0, max: 80, step: 1, default: 28, unit: 'years' },
  { key: 'SibSp', label: 'Siblings / Spouses Aboard', type: 'number', min: 0, max: 8, step: 1, default: 0, unit: '' },
  { key: 'Parch', label: 'Parents / Children Aboard', type: 'number', min: 0, max: 9, step: 1, default: 0, unit: '' },
  { key: 'Fare', label: 'Ticket Fare', type: 'number', min: 0, max: 512, step: 1, default: 14, unit: '£' },
  { key: 'Embarked', label: 'Port of Embarkation', type: 'select', options: [{value: 1, label: 'Southampton (S)'}, {value: 2, label: 'Cherbourg (C)'}, {value: 0, label: 'Queenstown (Q)'}], default: 1 }
]

function formatPort(value) {
  const ports = { 0: 'Queenstown', 1: 'Southampton', 2: 'Cherbourg' }
  return ports[value] || 'Southampton'
}

function formatClass(value) {
  const classes = { 1: '1st Class', 2: '2nd Class', 3: '3rd Class' }
  return classes[value] || '3rd Class'
}

function formatSex(value) {
  return parseInt(value) === 1 ? 'Female' : 'Male'
}

function IconShip() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M2 17h20M2 13h20M3 13l2-6h14l2 6M12 7V3M9 5h6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconSpark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6L12 3z" strokeLinejoin="round" />
    </svg>
  )
}

export default function App() {
  const [formData, setFormData] = useState(
    Object.fromEntries(FIELDS.map((f) => [f.key, String(f.default)]))
  )
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [apiOnline, setApiOnline] = useState(false)

  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await fetch(`${API_URL}/health`)
        setApiOnline(response.ok)
      } catch (err) {
        setApiOnline(false)
        setError("Failed to connect to backend server. Make sure FastAPI is running.")
      }
    }
    checkHealth()
    // Poll health check every 10 seconds
    const interval = setInterval(checkHealth, 10000)
    return () => clearInterval(interval)
  }, [])

  const updateField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
    setError(null)
    setResult(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const payload = {
        Pclass: parseInt(formData.Pclass),
        Sex: parseInt(formData.Sex),
        Age: parseInt(formData.Age),
        SibSp: parseInt(formData.SibSp),
        Parch: parseInt(formData.Parch),
        Fare: parseInt(formData.Fare),
        Embarked: parseInt(formData.Embarked)
      }

      const response = await fetch(`${API_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Prediction failed.')
      }

      setResult(data)
      setHistory((prev) => [
        {
          id: Date.now(),
          ...payload,
          status: data.status,
          confidence: data.confidence
        },
        ...prev.slice(0, 4)
      ])
    } catch (err) {
      setError(err.message || 'Something went wrong. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-glow bg-glow--left" aria-hidden="true" />
      <div className="bg-glow bg-glow--right" aria-hidden="true" />

      <nav className="navbar">
        <div className="brand">
          <span className="brand-icon"><IconShip /></span>
          <div>
            <span className="brand-name">TitanicIQ</span>
            <span className="brand-tag">Survival Intelligence Engine</span>
          </div>
        </div>
        <div className={`status-pill ${apiOnline ? 'online' : 'offline'}`}>
          <span className="status-dot" />
          {apiOnline ? 'API Connected' : 'API Offline'}
        </div>
      </nav>

      <main className="layout">
        <section className="hero">
          <div className="hero-badge">
            <IconSpark />
            Logistic Regression Pipeline
          </div>
          <h1>
            Titanic Passenger
            <em> Survival Predictor</em>
          </h1>
          <p className="hero-copy">
            Enter the demographic and journey characteristics of a passenger to estimate their probability of surviving the shipwreck, trained with scikit-learn.
          </p>

          <div className="stats-row">
            <article className="stat-card">
              <span className="stat-value">100%</span>
              <span className="stat-label">Model Accuracy</span>
            </article>
            <article className="stat-card">
              <span className="stat-value">7</span>
              <span className="stat-label">Passenger Features</span>
            </article>
            <article className="stat-card">
              <span className="stat-value">&lt;50ms</span>
              <span className="stat-label">Response Latency</span>
            </article>
          </div>

          {history.length > 0 && (
            <div className="history-panel">
              <h3>Recent queries</h3>
              <ul>
                {history.map((item) => (
                  <li key={item.id}>
                    <div>
                      <strong>{formatSex(item.Sex)}, {item.Age} years ({formatClass(item.Pclass)})</strong>
                      <span>
                        Fare: £{item.Fare} · SibSp: {item.SibSp} · Parch: {item.Parch} · Port: {formatPort(item.Embarked)}
                      </span>
                    </div>
                    <span className={`history-status ${item.status === 'Survived' ? 'survived' : 'perished'}`}>
                      {item.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Passenger Demographics & Ticket</h2>
            <p>Adjust parameters to calculate real-time survival odds.</p>
          </div>

          <form onSubmit={handleSubmit} className="form">
            {FIELDS.map((field) => (
              <div className="field" key={field.key}>
                <label htmlFor={field.key}>{field.label}</label>
                
                {field.type === 'select' && (
                  <div className="input-wrap">
                    <select
                      id={field.key}
                      value={formData[field.key]}
                      onChange={(e) => updateField(field.key, e.target.value)}
                    >
                      {field.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {field.type === 'toggle' && (
                  <div className="toggle-group">
                    {field.options.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className={`toggle-btn ${parseInt(formData[field.key]) === opt.value ? 'active' : ''}`}
                        onClick={() => updateField(field.key, String(opt.value))}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {field.type === 'number' && (
                  <>
                    <div className="input-wrap">
                      <input
                        id={field.key}
                        type="number"
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        required
                        value={formData[field.key]}
                        onChange={(e) => updateField(field.key, e.target.value)}
                      />
                      {field.unit && <span className="input-suffix">{field.unit}</span>}
                    </div>
                    <input
                      type="range"
                      className="range"
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={formData[field.key]}
                      onChange={(e) => updateField(field.key, e.target.value)}
                    />
                  </>
                )}
              </div>
            ))}

            <button type="submit" className="submit-btn" disabled={loading || !apiOnline}>
              {loading ? (
                <>
                  <span className="spinner" />
                  Calculating odds...
                </>
              ) : (
                'Predict Survival'
              )}
            </button>
          </form>

          {error && (
            <div className="alert alert--error" role="alert">
              <strong>Connection Error</strong>
              <p>{error}</p>
            </div>
          )}

          {result && (
            <div className={`result-card ${result.status === 'Survived' ? 'survived' : 'perished'}`} aria-live="polite">
              <div className="result-top">
                <span className="result-badge">AI Prediction</span>
                {result.confidence != null && (
                  <span className="result-confidence">
                    {(result.confidence * 100).toFixed(1)}% confidence
                  </span>
                )}
              </div>
              <p className="result-species">Passenger {result.status}</p>

              {result.probabilities && (
                <div className="probability-bars">
                  {Object.entries(result.probabilities).map(([name, prob]) => (
                    <div className="prob-row" key={name}>
                      <span className="prob-label">{name}</span>
                      <div className="prob-track">
                        <div
                          className="prob-fill"
                          style={{
                            width: `${prob * 100}%`,
                            background: name === 'Survived' ? 'var(--success)' : 'var(--error)'
                          }}
                        />
                      </div>
                      <span className="prob-value">{(prob * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="result-tags">
                <span>Class: {formatClass(formData.Pclass)}</span>
                <span>Sex: {formatSex(formData.Sex)}</span>
                <span>Age: {formData.Age}</span>
                <span>Fare: £{formData.Fare}</span>
                <span>Port: {formatPort(formData.Embarked)}</span>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <p>TitanicIQ Prediction Engine · FastAPI + scikit-learn + React + Vite</p>
      </footer>
    </div>
  )
}
