import React from 'react'
import ReactDOM from 'react-dom/client'
import { ShieldCheck, KeyRound, Network, ScrollText, Settings } from 'lucide-react'
import './styles.css'
import type { SecretMetadata } from '../shared/types'

const nav = [
  { id: 'secrets', label: 'Secrets', icon: KeyRound },
  { id: 'providers', label: 'Providers', icon: ShieldCheck },
  { id: 'network', label: 'Network', icon: Network },
  { id: 'audit', label: 'Access Log', icon: ScrollText },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const

const sample: SecretMetadata[] = [
  {
    id: 'local-demo',
    name: 'Spinny local provider',
    provider: 'OpenAI',
    project: 'Spinny',
    type: 'API_KEY',
    keyPreview: 'sk-...demo',
    active: true,
    tags: ['llm', 'spinny'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

function App() {
  const [tab, setTab] = React.useState<(typeof nav)[number]['id']>('secrets')
  const [secrets] = React.useState(sample)

  return (
    <div className="kg-shell">
      <aside className="kg-sidebar">
        <div className="kg-brand">
          <div className="kg-mark">KG</div>
          <div>
            <div className="kg-title">KeyGuard</div>
            <div className="kg-subtitle">Local secrets vault</div>
          </div>
        </div>
        <nav className="kg-nav">
          {nav.map(item => {
            const Icon = item.icon
            return (
              <button key={item.id} className={`kg-nav-btn ${tab === item.id ? 'active' : ''}`} onClick={() => setTab(item.id)}>
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </aside>
      <main className="kg-main">
        <header className="kg-header">
          <div>
            <div className="kg-kicker">Standalone mode</div>
            <h1>{nav.find(item => item.id === tab)?.label}</h1>
          </div>
          <div className="kg-status good">Unlocked</div>
        </header>

        {tab === 'secrets' && (
          <section className="kg-section">
            <div className="kg-toolbar">
              <input className="kg-input" placeholder="Search secrets, providers, projects, tags" />
              <button className="kg-primary">Add Secret</button>
            </div>
            <div className="kg-list">
              {secrets.map(secret => (
                <article className="kg-row" key={secret.id}>
                  <div>
                    <div className="kg-row-title">{secret.name}</div>
                    <div className="kg-row-meta">{secret.project} / {secret.provider} / {secret.type}</div>
                  </div>
                  <code>{secret.keyPreview}</code>
                  <span className="kg-pill">{secret.active ? 'active' : 'inactive'}</span>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab !== 'secrets' && (
          <section className="kg-section">
            <div className="kg-empty">
              This panel is wired for the Rust backend contract and will use Tauri commands plus the localhost API.
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />)
