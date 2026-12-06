import { useCallback, useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

type AnalyticsPayload = {
  overview: {
    total_students: number
    new_students_7d: number
    new_students_30d: number
    published_opportunities: number
    published_articles: number
    published_resources: number
    tracked_applications: number
    completed_challenges: number
    active_students_30d: number
    page_views_total: number
    page_views_30d: number
  }
  registrations: Array<{ date: string; count: number }>
  category_visits: Array<{ category: string; views: number }>
  content: { opportunities: number; articles: number; resources: number }
  engagement: { applications: number; completed_challenges: number; active_students_30d: number }
}

type NewsletterStats = {
  total: number
  active: number
  unsubscribed: number
  addedLast30Days: number
  complete: boolean
}

const BUILT_IN_ARTICLE_COUNT = 44
const number = (value?: number) => new Intl.NumberFormat('en-NG').format(value || 0)
const prettyCategory = (value: string) => value.replace(/-/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase())

export default function AnalyticsManager() {
  const [data, setData] = useState<AnalyticsPayload | null>(null)
  const [newsletter, setNewsletter] = useState<NewsletterStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const loadAnalytics = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true)
    else setLoading(true)
    setError('')
    const { data: result, error: analyticsError } = await supabase.rpc('get_platform_analytics')
    if (analyticsError) {
      setError(analyticsError.message)
      setData(null)
    } else {
      setData(result as AnalyticsPayload)
    }

    try {
      const { data: sessionData } = await supabase.auth.getSession()
      const token = sessionData.session?.access_token
      if (token) {
        const response = await fetch('/api/admin/newsletter-stats', {
          headers: { Authorization: 'Bearer ' + token },
        })
        const stats = await response.json() as NewsletterStats & { ok?: boolean; message?: string }
        if (response.ok && stats.ok) setNewsletter(stats)
      }
    } catch {
      // Newsletter metrics are supplementary; the main platform analytics remain available.
    }
    setLoading(false)
    setRefreshing(false)
  }, [])

  useEffect(() => { void loadAnalytics() }, [loadAnalytics])

  const overview = data?.overview
  const registrationMax = Math.max(1, ...(data?.registrations || []).map(day => day.count))
  const categoryMax = Math.max(1, ...(data?.category_visits || []).map(item => item.views))
  const contentTotal = overview
    ? overview.published_opportunities + overview.published_articles + BUILT_IN_ARTICLE_COUNT + overview.published_resources
    : 0

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a className="admin-brand" href="/"><span className="admin-brand-mark">K<span>✦</span></span><span>knowmint<small>COMMAND CENTRE</small></span></a>
      <div className="admin-side-label">WORKSPACE</div>
      <a className="admin-side-link" href="/admin">▦ &nbsp; Overview</a>
      <a className="admin-side-link" href="/admin/analytics">▥ &nbsp; Platform analytics</a>
      <a className="admin-side-link" href="/admin/opportunities">✧ &nbsp; Scholarships & opportunities</a>
      <a className="admin-side-link" href="/admin/articles">▤ &nbsp; Articles & guides</a>
      <a className="admin-side-link" href="/admin/resources">⌘ &nbsp; Learning resources</a>
      <div className="admin-side-label">COMMUNITY</div>
      <a className="admin-side-link" href="/admin/students">♙ &nbsp; Students</a>
      <a className="admin-side-link" href="/admin/newsletter">✉ &nbsp; Newsletter</a>
      <div className="admin-side-label">PLATFORM</div>
      <a className="admin-side-link" href="/admin/settings">⚙ &nbsp; Administration & security</a>
      <div className="admin-sidebar-bottom"><div className="admin-secure"><span>●</span> Secure administrator session</div><a href="/">← View public website</a></div>
    </aside>
    <main className="admin-main analytics-main">
      <header className="admin-topbar"><div><span className="admin-kicker">KNOWMINT / PERFORMANCE</span><h2>Platform analytics</h2></div><button className="opp-secondary" onClick={() => void loadAnalytics(true)} disabled={refreshing}>{refreshing ? 'Refreshing…' : '↻ Refresh data'}</button></header>
      <section className="opp-admin-intro analytics-intro">
        <div><span className="admin-kicker">MEASURE WHAT MATTERS</span><h1>Know your<br /><em>platform growth.</em></h1><p>A live overview of student growth, content, learning activity and audience reach.</p></div>
        <div className="opp-admin-count"><b>{number(overview?.total_students)}</b><span>REGISTERED STUDENTS</span></div>
      </section>
      {error && <p className="opp-feedback error">{error}</p>}
      {loading ? <section className="analytics-loading">Gathering Knowmint platform data…</section> : data && <>
        <section className="analytics-stat-grid">
          <article><span>TOTAL STUDENTS</span><b>{number(overview?.total_students)}</b><small>Registered student profiles</small></article>
          <article><span>NEW STUDENTS · 7 DAYS</span><b>{number(overview?.new_students_7d)}</b><small>{number(overview?.new_students_30d)} joined in 30 days</small></article>
          <article><span>ACTIVE STUDENTS · 30 DAYS</span><b>{number(overview?.active_students_30d)}</b><small>Used the application tracker or challenges</small></article>
          <article><span>PAGE VIEWS · 30 DAYS</span><b>{number(overview?.page_views_30d)}</b><small>{number(overview?.page_views_total)} recorded overall</small></article>
        </section>

        <section className="analytics-panel">
          <div className="analytics-panel-heading"><div><span className="admin-kicker">STUDENT ACQUISITION</span><h2>Registration trend</h2><p>New student accounts created each day over the last 30 days.</p></div><span className="analytics-period">LAST 30 DAYS</span></div>
          <div className="analytics-registration-chart">
            {(data.registrations || []).map(day => <div className="analytics-day" key={day.date} title={new Date(day.date + 'T00:00:00').toLocaleDateString() + ': ' + day.count + ' registrations'}><span className="analytics-bar-value">{day.count || ''}</span><div className="analytics-bar-track"><i style={{ height: Math.max(day.count ? 8 : 2, day.count / registrationMax * 100) + '%' }} /></div><small>{new Date(day.date + 'T00:00:00').getDate()}</small></div>)}
          </div>
          <div className="analytics-chart-legend"><span>Daily registrations</span><b>{number(overview?.new_students_30d)} new students</b></div>
        </section>

        <section className="analytics-two-column">
          <div className="analytics-panel">
            <div className="analytics-panel-heading"><div><span className="admin-kicker">CONTENT DISCOVERY</span><h2>Popular categories</h2><p>Page views recorded during the last 30 days.</p></div></div>
            {data.category_visits.length ? <div className="analytics-category-list">{data.category_visits.map(item => <div className="analytics-category-row" key={item.category}><div><b>{prettyCategory(item.category)}</b><span>{number(item.views)} views</span></div><div className="analytics-progress"><i style={{ width: item.views / categoryMax * 100 + '%' }} /></div></div>)}</div> : <div className="analytics-empty">Category visit data will appear as visitors browse Knowmint from now on.</div>}
          </div>
          <div className="analytics-panel">
            <div className="analytics-panel-heading"><div><span className="admin-kicker">PUBLISHED LIBRARY</span><h2>Content overview</h2><p>Published items currently available to visitors.</p></div></div>
            <div className="analytics-content-total"><b>{number(contentTotal)}</b><span>Published items</span></div>
            <div className="analytics-content-list">
              <div><span>Scholarships & opportunities</span><b>{number(overview?.published_opportunities)}</b></div>
              <div><span>Articles & guides</span><b>{number((overview?.published_articles || 0) + BUILT_IN_ARTICLE_COUNT)}</b></div>
              <div><span>Learning resources</span><b>{number(overview?.published_resources)}</b></div>
            </div>
            <p className="analytics-footnote">Includes 44 starter guides built into the public website plus database-managed articles.</p>
          </div>
        </section>

        <section className="analytics-two-column">
          <div className="analytics-panel">
            <div className="analytics-panel-heading"><div><span className="admin-kicker">STUDENT ACTIVITY</span><h2>Learning engagement</h2><p>Actions recorded in the student workspace.</p></div></div>
            <div className="analytics-content-list analytics-engagement">
              <div><span>Application tracker entries</span><b>{number(overview?.tracked_applications)}</b></div>
              <div><span>Completed skill challenges</span><b>{number(overview?.completed_challenges)}</b></div>
              <div><span>Active students · last 30 days</span><b>{number(overview?.active_students_30d)}</b></div>
            </div>
            <p className="analytics-footnote">Active students are accounts with an application or challenge update in the last 30 days. This is a defined activity measure, not a count of every login.</p>
          </div>
          <div className="analytics-panel">
            <div className="analytics-panel-heading"><div><span className="admin-kicker">EMAIL AUDIENCE</span><h2>Newsletter growth</h2><p>Contacts in the Knowmint Brevo mailing list.</p></div></div>
            {newsletter ? <>
              <div className="analytics-content-total"><b>{number(newsletter.active)}</b><span>Active subscribers</span></div>
              <div className="analytics-content-list">
                <div><span>Total list contacts</span><b>{number(newsletter.total)}</b></div>
                <div><span>Unsubscribed / blocked</span><b>{number(newsletter.unsubscribed)}</b></div>
                <div><span>Added in last 30 days</span><b>{number(newsletter.addedLast30Days)}</b></div>
              </div>
              {!newsletter.complete && <p className="analytics-footnote">Recent-addition count covers the latest contacts returned by the email provider; the full list is larger.</p>}
            </> : <div className="analytics-empty">Newsletter metrics could not be loaded. Refresh the dashboard to try again.</div>}
          </div>
        </section>
        <p className="analytics-updated">Data is retrieved live from Knowmint's database and newsletter provider. Refresh to update the figures.</p>
      </>}
      <footer className="admin-footer"><span>KNOWMINT PLATFORM ANALYTICS</span><span>Private dashboard · Administrator access required</span></footer>
    </main>
  </div>
}
