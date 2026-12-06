import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase'

type Subscriber = {
  id: number
  email: string
  createdAt: string | null
  unsubscribed: boolean
}

type SubscriberResponse = {
  ok: boolean
  contacts?: Subscriber[]
  total?: number
  offset?: number
  limit?: number
  message?: string
}

export default function NewsletterManager() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [total, setTotal] = useState(0)
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const pageSize = 100

  const loadSubscribers = useCallback(async (nextOffset = 0, append = false) => {
    if (append) setLoadingMore(true)
    else setLoading(true)
    setError('')

    const { data: sessionData } = await supabase.auth.getSession()
    const token = sessionData.session?.access_token
    if (!token) {
      setError('Your administrator session has expired. Sign in again.')
      setLoading(false)
      setLoadingMore(false)
      return
    }

    try {
      const response = await fetch(`/api/admin/newsletter?offset=${nextOffset}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await response.json() as SubscriberResponse
      if (!response.ok || !result.ok) throw new Error(result.message || 'Unable to load newsletter subscribers.')
      const page = result.contacts || []
      setSubscribers(current => append ? [...current, ...page] : page)
      setTotal(result.total || 0)
      setOffset(nextOffset + page.length)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load newsletter subscribers.')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => { void loadSubscribers() }, [loadSubscribers])

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return subscribers.filter(subscriber => {
      const matchesSearch = !term || subscriber.email.toLowerCase().includes(term)
      const matchesStatus = status === 'all' || (status === 'active' ? !subscriber.unsubscribed : subscriber.unsubscribed)
      return matchesSearch && matchesStatus
    })
  }, [subscribers, search, status])

  const activeCount = subscribers.filter(item => !item.unsubscribed).length
  const unsubscribedCount = subscribers.filter(item => item.unsubscribed).length

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a className="admin-brand" href="/"><span className="admin-brand-mark">K<span>✦</span></span><span>knowmint<small>COMMAND CENTRE</small></span></a>
      <div className="admin-side-label">WORKSPACE</div>
      <a className="admin-side-link" href="/admin">▦ &nbsp; Overview</a>
      <a className="admin-side-link" href="/admin/opportunities">✧ &nbsp; Scholarships & opportunities</a>
      <a className="admin-side-link" href="/admin/articles">▤ &nbsp; Articles & guides</a>
      <a className="admin-side-link" href="/admin/resources">⌘ &nbsp; Learning resources</a>
      <div className="admin-side-label">COMMUNITY</div>
      <a className="admin-side-link" href="/admin/students">♙ &nbsp; Students</a>
      <a className="admin-side-link active" href="/admin/newsletter">✉ &nbsp; Newsletter</a>
      <div className="admin-sidebar-bottom"><div className="admin-secure"><span>●</span> Secure administrator session</div><a href="/">← View public website</a></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-kicker">KNOWMINT / COMMUNITY</span><h2>Newsletter audience</h2></div><a className="admin-primary" href="/admin">← Command Centre</a></header>
      <section className="opp-admin-intro">
        <div><span className="admin-kicker">NEWSLETTER MANAGEMENT</span><h1>Grow your<br /><em>Knowmint audience.</em></h1><p>Review contacts who joined the Knowmint newsletter. New sign-ups are added through the email confirmation process.</p></div>
        <div className="opp-admin-count"><b>{total}</b><span>LIST CONTACTS</span></div>
      </section>
      <section className="newsletter-stats">
        <article><span>LOADED ACTIVE CONTACTS</span><b>{activeCount}</b></article>
        <article><span>LOADED UNSUBSCRIBED</span><b>{unsubscribedCount}</b></article>
        <article><span>CONTACTS LOADED</span><b>{subscribers.length} / {total}</b></article>
      </section>
      <section className="opp-admin-list">
        <div className="opp-admin-section-title"><div><span className="admin-kicker">BREVO CONTACT LIST · ID 3</span><h2>Newsletter subscribers <small>{total}</small></h2></div><button className="opp-secondary" onClick={() => void loadSubscribers()}>↻ Refresh</button></div>
        <div className="newsletter-toolbar">
          <input aria-label="Search subscribers" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search email address…" />
          <select aria-label="Filter subscriber status" value={status} onChange={event => setStatus(event.target.value)}><option value="all">All statuses</option><option value="active">Active</option><option value="unsubscribed">Unsubscribed</option></select>
        </div>
        {error && <p className="opp-feedback error">{error}</p>}
        {loading ? <p className="opp-empty">Loading newsletter audience…</p> : visible.length === 0 ? <div className="opp-empty"><b>{subscribers.length ? 'No matching contacts.' : 'No newsletter contacts found.'}</b><p>{subscribers.length ? 'Try another search or status filter.' : 'Confirmed newsletter sign-ups will appear here.'}</p></div> : <div className="newsletter-table-wrap"><table className="newsletter-table"><thead><tr><th>Email address</th><th>Date added</th><th>Status</th></tr></thead><tbody>{visible.map(subscriber => <tr key={subscriber.id}><td>{subscriber.email}</td><td>{subscriber.createdAt ? new Date(subscriber.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}</td><td><span className={subscriber.unsubscribed ? 'newsletter-status inactive' : 'newsletter-status active'}>{subscriber.unsubscribed ? 'Unsubscribed' : 'Active'}</span></td></tr>)}</tbody></table></div>}
        {!loading && offset < total && <div className="newsletter-load-more"><button className="opp-secondary" disabled={loadingMore} onClick={() => void loadSubscribers(offset, true)}>{loadingMore ? 'Loading…' : 'Load more contacts'}</button></div>}
      </section>
      <footer className="admin-footer"><span>KNOWMINT NEWSLETTER MANAGER</span><span>Contact data is retrieved securely from Brevo.</span></footer>
    </main>
  </div>
}
