import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { useAuth } from './lib/AuthContext'
import OpportunitiesManager from './OpportunitiesManager'
import ArticlesManager from './ArticlesManager'
import LearningResourcesManager from './LearningResourcesManager'
import StudentsManager from './StudentsManager'
import NewsletterManager from './NewsletterManager'
import AdminSecurityManager from './AdminSecurityManager'
import AnalyticsManager from './AnalyticsManager'
import StudentActivityManager from './StudentActivityManager'
import AnnouncementsManager from './AnnouncementsManager'

export default function AdminPage() {
  const { user, loading, signOut } = useAuth()
  const [checking, setChecking] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function verify() {
      if (!user) {
        if (active) setChecking(false)
        return
      }
      const { data, error: checkError } = await supabase.rpc('is_admin')
      if (!active) return
      if (checkError) {
        setError('We could not verify administrator permissions. Please try again later.')
        setAuthorized(false)
      } else {
        setAuthorized(data === true)
      }
      setChecking(false)
    }
    verify()
    return () => { active = false }
  }, [user])

  if (loading || checking) return <section className="admin-gate"><div className="admin-gate-card"><div className="admin-crown">✦</div><p>Verifying secure administrator access…</p></div></section>

  if (!user) return <section className="admin-gate"><div className="admin-gate-card"><div className="admin-crown">✦</div><span className="admin-kicker">KNOWMINT SECURITY</span><h1>Administrator<br /><em>sign in required.</em></h1><p>Sign in with your authorized administrator account to enter the Command Centre.</p><a className="admin-primary" href="/account">Sign in to Knowmint ↗</a></div></section>

  if (!authorized) return <section className="admin-gate"><div className="admin-gate-card"><div className="admin-crown">!</div><span className="admin-kicker">ACCESS RESTRICTED</span><h1>This area is<br /><em>for administrators.</em></h1><p>{error || 'This account does not have administrator permissions.'}</p><a className="admin-primary" href="/">Return to Knowmint ↗</a><button className="admin-text-button" onClick={() => signOut()}>Sign out</button></div></section>

  const adminPath = window.location.pathname.replace(/\/$/, '') || '/admin'
  if (adminPath === '/admin/opportunities') return <OpportunitiesManager />
  if (adminPath === '/admin/articles') return <ArticlesManager />
  if (adminPath === '/admin/resources') return <LearningResourcesManager />
  if (adminPath === '/admin/students') return <StudentsManager />
  if (adminPath === '/admin/newsletter') return <NewsletterManager />
  if (adminPath === '/admin/settings') return <AdminSecurityManager />
  if (adminPath === '/admin/analytics') return <AnalyticsManager />
  if (adminPath === '/admin/activity') return <StudentActivityManager />
  if (adminPath === '/admin/announcements') return <AnnouncementsManager />
  if (adminPath !== '/admin') {
    const sectionName = adminPath.split('/').pop()?.replace(/-/g, ' ') || 'this section'
    return <div className="admin-shell"><aside className="admin-sidebar"><a className="admin-brand" href="/"><span className="admin-brand-mark">K<span>✦</span></span><span>knowmint<small>COMMAND CENTRE</small></span></a><div className="admin-side-label">WORKSPACE</div><a className="admin-side-link" href="/admin">▦ &nbsp; Overview</a></aside><main className="admin-main"><header className="admin-topbar"><div><span className="admin-kicker">KNOWMINT / ADMINISTRATION</span><h2>{sectionName}</h2></div><a className="admin-primary" href="/admin">← Back to overview</a></header><section className="admin-gate"><div className="admin-gate-card"><div className="admin-crown">✦</div><span className="admin-kicker">MODULE IN DEVELOPMENT</span><h1>{sectionName}<br /><em>coming next.</em></h1><p>Your administrator access is active. This management module is being connected to the Knowmint database and will appear here when it is ready.</p><a className="admin-primary" href="/admin">Return to Command Centre ↗</a></div></section></main></div>
  }

  const displayName = String(user.user_metadata?.full_name || 'Knowmint Founder').trim()
  const initials = displayName.split(/\s+/).slice(0, 2).map((part: string) => part[0]?.toUpperCase()).join('') || 'K'

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a className="admin-brand" href="/"><span className="admin-brand-mark">K<span>✦</span></span><span>knowmint<small>COMMAND CENTRE</small></span></a>
      <div className="admin-side-label">WORKSPACE</div>
      <a className="admin-side-link active" href="/admin"><span>▦</span> Overview</a>
      <a className="admin-side-link" href="/admin/analytics"><span>▥</span> Platform analytics</a>
      <a className="admin-side-link" href="/admin/opportunities"><span>✧</span> Scholarships & opportunities</a>
      <a className="admin-side-link" href="/admin/articles"><span>▤</span> Articles</a>
      <a className="admin-side-link" href="/admin/resources"><span>⌘</span> Learning resources</a>
      <div className="admin-side-label">COMMUNITY</div>
      <a className="admin-side-link" href="/admin/students"><span>♙</span> Students</a>
      <a className="admin-side-link" href="/admin/activity"><span>◷</span> Student activity</a>
      <a className="admin-side-link" href="/admin/announcements"><span>◉</span> Announcements</a>
      <a className="admin-side-link" href="/admin/newsletter"><span>✉</span> Newsletter</a>
      <div className="admin-sidebar-bottom"><div className="admin-secure"><span>●</span> Secure administrator session</div><a href="/">← View public website</a></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-kicker">KNOWMINT / ADMINISTRATION</span><h2>Command Centre</h2></div><div className="admin-user"><div className="admin-avatar">{initials}</div><div><b>{displayName}</b><small>Founder · Super Administrator</small></div><button onClick={() => signOut()} aria-label="Sign out">↗</button></div></header>
      <section className="admin-welcome"><div><span className="admin-kicker">FULL PLATFORM ACCESS</span><h1>Welcome back,<br /><em>{displayName.split(' ')[0]}.</em></h1><p>This is your control room for building, managing and growing Knowmint.</p><div className="admin-role-pill">♛ &nbsp; FOUNDER &nbsp;·&nbsp; SUPER ADMINISTRATOR</div></div><div className="admin-welcome-art"><div className="admin-orbit"></div><div className="admin-emblem">K<span>✦</span></div><small>LEARN · DISCOVER · GROW</small></div></section>
      <section className="admin-stats"><article><span>CONTENT LIBRARY</span><b>Ready to build</b><small>Scholarships, articles and resources</small></article><article><span>STUDENT COMMUNITY</span><b>Connected</b><small>Student accounts use Supabase</small></article><article><span>ADMIN SECURITY</span><b className="admin-live">Protected</b><small>Your role is verified by the database</small></article><article><span>PUBLIC WEBSITE</span><b>Online</b><small>Knowmint is live</small></article></section>
      <section className="admin-section-heading"><div><span className="admin-kicker">YOUR CONTROL PANEL</span><h2>Manage Knowmint</h2><p>Choose an area to work on. More management tools will be activated as each module is connected.</p></div></section>
      <section className="admin-module-grid">
        <a className="admin-module" href="/admin/analytics"><span className="admin-module-icon">▥</span><span className="admin-module-tag">GROWTH & PERFORMANCE</span><h3>Platform analytics</h3><p>Track student registrations, popular categories, content performance and audience growth.</p><b>View analytics ↗</b></a>
        <a className="admin-module" href="/admin/opportunities"><span className="admin-module-icon">✧</span><span className="admin-module-tag">OPPORTUNITY DIRECTORY</span><h3>Scholarships & opportunities</h3><p>Create listings, update eligibility and deadlines, publish or archive opportunities.</p><b>Open manager ↗</b></a>
        <a className="admin-module" href="/admin/articles"><span className="admin-module-icon">▤</span><span className="admin-module-tag">KNOWMINT LIBRARY</span><h3>Articles & guides</h3><p>Prepare educational articles, edit existing guides and control publication.</p><b>Open editor ↗</b></a>
        <a className="admin-module" href="/admin/resources"><span className="admin-module-icon">⌘</span><span className="admin-module-tag">LEARNING DIRECTORY</span><h3>Learning resources</h3><p>Organise courses, useful websites, tools and digital skills pathways.</p><b>Manage resources ↗</b></a>
        <a className="admin-module" href="/admin/students"><span className="admin-module-icon">♙</span><span className="admin-module-tag">COMMUNITY</span><h3>Student accounts</h3><p>Build a clearer view of the Knowmint student community and its activity.</p><b>View students ↗</b></a>
        <a className="admin-module" href="/admin/activity"><span className="admin-module-icon">◷</span><span className="admin-module-tag">COMMUNITY INSIGHTS</span><h3>Student activity & engagement</h3><p>Understand what students explore, what they complete and how they use Knowmint.</p><b>View student activity ↗</b></a>
        <a className="admin-module" href="/admin/announcements"><span className="admin-module-icon">◉</span><span className="admin-module-tag">STUDENT COMMUNICATION</span><h3>Notifications & announcements</h3><p>Publish scholarship alerts, learning updates, deadline reminders and important platform messages.</p><b>Manage announcements ↗</b></a>
        <a className="admin-module" href="/admin/newsletter"><span className="admin-module-icon">✉</span><span className="admin-module-tag">AUDIENCE</span><h3>Newsletter</h3><p>Manage the Knowmint newsletter audience and subscription operations.</p><b>Open newsletter ↗</b></a>
        <a className="admin-module admin-module-dark" href="/admin/settings"><span className="admin-module-icon">⚙</span><span className="admin-module-tag">PLATFORM CONTROL</span><h3>Administration & security</h3><p>Review administrator access and platform-level configuration.</p><b>Open settings ↗</b></a>
      </section>
      <footer className="admin-footer"><span>KNOWMINT COMMAND CENTRE</span><span>Signed in as {user.email} · <a href="/">Return to website</a></span></footer>
    </main>
  </div>
}
