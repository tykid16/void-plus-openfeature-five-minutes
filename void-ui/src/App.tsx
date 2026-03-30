import { useCallback, useEffect, useState } from 'react'
import './App.css'

type HelloResponse = {
  withCows: boolean
  body: string
}

export default function App() {
  const [sendBessie, setSendBessie] = useState(false)
  const [data, setData] = useState<HelloResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchHello = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const headers: HeadersInit = {}
      if (sendBessie) {
        headers['X-Cow'] = 'Bessie'
      }
      const res = await fetch('/api/hello', { headers })
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }
      const json = (await res.json()) as HelloResponse
      setData(json)
    } catch (e) {
      setError(e instanceof Error ? e.message : '取得に失敗しました')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [sendBessie])

  useEffect(() => {
    void fetchHello()
  }, [fetchHello])

  return (
    <div className="void-shell">
      <header className="void-header">
        <p className="void-eyebrow">void-ui</p>
        <h1>OpenFeature デモ</h1>
        <p className="void-lead">
          サーバーは <code>06_react_api.js</code>（05 と同じ targeting）。
          <code>X-Cow: Bessie</code> を付けると <code>with-cows</code> が on になり cowsay
          になります。
        </p>
      </header>

      <section className="void-controls" aria-label="リクエスト設定">
        <label className="void-check">
          <input
            type="checkbox"
            checked={sendBessie}
            onChange={(e) => setSendBessie(e.target.checked)}
          />
          <span>X-Cow: Bessie を送る（ターゲティング）</span>
        </label>
        <button type="button" className="void-btn" onClick={() => void fetchHello()}>
          再取得
        </button>
      </section>

      <section className="void-result" aria-live="polite">
        {loading && <p className="void-muted">読み込み中…</p>}
        {error && <p className="void-error">{error}</p>}
        {!loading && !error && data && (
          <>
            <p className="void-flag">
              <span className="void-muted">withCows（評価結果）:</span>{' '}
              <strong>{data.withCows ? 'true' : 'false'}</strong>
            </p>
            <pre className="void-pre">{data.body}</pre>
          </>
        )}
      </section>
    </div>
  )
}
