import { useCallback, useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

type EngagementPayload = {
  overview: {
    total_events_30d: number
    engaged_students_30d: number
    article_views: number
    opportunity_views: number
    resource_clicks: number
    applications_tracked: number
    challenges_completed: number
  }
  daily_activity: Array<{ date: string; events: number; students: number }>
  popular_content: Array<{ item_type: string; item_id: string; title: string; views: number }>
  activity_breakdown: Array<{ event_type: string; total: number }>
}

const number = (value?: number) => new Intl.NumberFormat('en-NG').format(value || 0)
const label = (value: string) => value.replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase())
const eventLabel: Record<string, string> = {
  article_view: 'Article views',
  opportunity_view: 'Opportunity views',
  resource_click: 'Resource clicks',
  application_tracked: 'Applications tracked',
  application_stage_updated: 'Application progress updates',
  challenge_completed: 'Challenges completed',
}

export default function StudentActivityManager() {
  const [data, setData] = useState<EngagementPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true)
    else setLoading(true)
    setError('')
    const { data: result, error: rpcError } = await supabase.rpc('get_student_engagement')
    if (rpcError) {
      setError(rpcError.message || 'Student activity could not be loaded.')
      setData(null)
    } else {
      setData(result as EngagementPayload)
    }
    setLoading(false)
    setRefreshing(false)
  }, [])

  useEffect(() => { void load() }, [load])

  const overview = data?.overview
  const dailyMax = Math.max(1, ...(data?.daily_activity || []).map(day => day.events))
  const popularMax = Math.max(1, ...(data?.popular_content || []).map(item => item.views))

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
      <a className="admin-side-link active" href="/admin/activity">◷ &nbsp; Student activity</a>
      <a className="admin-side-link" href="/admin/newsletter">✉ &nbsp; Newsletter</a>
      <div className="admin-side-label">PLATFORM</div>
      <a className="admin-side-link" href="/admin/settings">⚙ &nbsp; Administration & security</a>
      <div className="admin-sidebar-bottom"><div className="admin-secure"><span>●</span> Secure administrator session</div><a href="/">← View public website</a></div>
    </aside>
    <main className="admin-main analytics-main">
      <header className="admin-topbar"><div><span className="admin-kicker">KNOWMINT / COMMUNITY</span><h2>Student activity & engagement</h2></div><button className="opp-secondary" onClick={() => void load(true)} disabled={refreshing}>{refreshing ? 'Refreshing…' : '↻ Refresh data'}</button></header>
      <section className="opp-admin-intro analytics-intro">
        <div><span className="admin-kicker">BEYOND REGISTRATIONS</span><h1>Understand how<br /><em>students engage.</em></h1><p>See which learning materials students open, which opportunities they explore and how they make progress.</p></div>
        <div className="opp-admin-count"><b>{number(overview?.engaged_students_30d)}</b><span>ENGAGED STUDENTS · 30 DAYS</span></div>
      </section>
      {error && <p className="opp-feedback error">{error}</p>}
      {loading ? <section className="analytics-loading">Gathering student activity…</section> : data && <>
        <section className="analytics-stat-grid">
          <article><span>ACTIVITY EVENTS · 30 DAYS</span><b>{number(overview?.total_events_30d)}</b><small>Recorded student actions</small></article>
          <article><span>ENGAGED STUDENTS</span><b>{number(overview?.engaged_students_30d)}</b><small>Students with recorded activity</small></article>
          <article><span>ARTICLE VIEWS</span><b>{number(overview?.article_views)}</b><small>Signed-in students opening guides</small></article>
          <article><span>OPPORTUNITY VIEWS</span><b>{number(overview?.opportunity_views)}</b><small>Signed-in students exploring listings</small></article>
        </section>
        <section className="analytics-two-column">
          <div className="analytics-panel">
            <div className="analytics-panel-heading"><div><span className="admin-kicker">LEARNING & DISCOVERY</span><h2>What students explore</h2><p>Recorded content activity during the last 30 days.</p></div><span className="analytics-period">LAST 30 DAYS</span></div>
            <div className="analytics-content-list analytics-engagement">
              <div><span>Learning resource clicks</span><b>{number(overview?.resource_clicks)}</b></div>
              <div><span>Applications added to tracker</span><b>{number(overview?.applications_tracked)}</b></div>
              <div><span>Skill challenges completed</span><b>{number(overview?.challenges_completed)}</b></div>
            </div>
          </div>
          <div className="analytics-panel">
            <div className="analytics-panel-heading"><div><span className="admin-kicker">ACTIVITY MIX</span><h2>Types of engagement</h2><p>How recorded activity is distributed.</p></div></div>
            {data.activity_breakdown.length ? <div className="analytics-category-list">{data.activity_breakdown.map(item => <div className="analytics-category-row" key={item.event_type}><div><b>{eventLabel[item.event_type] || label(item.event_type)}</b><span>{number(item.total)} actions</span></div></div>)}</div> : <div className="analytics-empty">Student activity will appear here as signed-in students use Knowmint.</div>}
          </div>
        </section>
        <section className="analytics-panel">
          <div className="analytics-panel-heading"><div><span className="admin-kicker">ENGAGEMENT TREND</span><h2>Daily student activity</h2><p>Recorded actions and distinct students per day, over the last 30 days.</p></div><span className="analytics-period">LAST 30 DAYS</span></div>
          <div className="analytics-registration-chart">
            {data.daily_activity.map(day => <div className="analytics-day" key={day.date} title={new Date(day.date + 'T00:00:00').toLocaleDateString() + ': ' + day.events + ' actions, ' + day.students + ' students'}><span className="analytics-bar-value">{day.events || ''}</span><div className="analytics-bar-track"><i style={{ height: Math.max(day.events ? 8 : 2, day.events / dailyMax * 100) + '%' }} /></div><small>{new Date(day.date + 'T00:00:00').getDate()}</small></div>)}
          </div>
          <div className="analytics-chart-legend"><span>Daily recorded actions</span><b>{number(overview?.total_events_30d)} events</b></div>
        </section>
        <section className="analytics-panel">
          <div className="analytics-panel-heading"><div><span className="admin-kicker">MOST EXPLORED</span><h2>Popular content</h2><p>Articles, opportunities and resources with the most recorded activity.</p></div></div>
          {data.popular_content.length ? <div className="analytics-category-list">{data.popular_content.map((item,index) => <div className="analytics-category-row" key={item.item_type + item.item_id}><div><b>{index + 1}. {item.title}</b><span>{label(item.item_type)} · {number(item.views)} actions</span></div><div className="analytics-progress"><i style={{ width: item.views / popularMax * 100 + '%' }} /></div></div>)}</div> : <div className="analytics-empty">Popular content will be ranked after signed-in students begin opening articles and opportunities.</div>}
        </section>
        <p className="analytics-footnote">Activity tracking starts after this feature is deployed. Only signed-in student actions are counted. This dashboard shows aggregate totals and popular content; it does not expose individual reading histories or private student notes.</p>
        <p className="analytics-updated">Data is retrieved live from Knowmint's database. Refresh to update the figures.</p>
      </>}
      <footer className="admin-footer"><span>KNOWMINT STUDENT ENGAGEMENT</span><span>Private dashboard · Administrator access required</span></footer>
    </main>
  </div>
}
