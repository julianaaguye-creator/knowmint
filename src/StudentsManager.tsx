import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase'

type Student = {
  id: string
  full_name: string | null
  study_level: string | null
  study_year: string | null
  course_or_field: string | null
  institution: string | null
  interests: string | null
  created_at: string
}

export default function StudentsManager() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [level, setLevel] = useState('all')

  const loadStudents = useCallback(async () => {
    setLoading(true)
    setError('')
    const { data, error: queryError } = await supabase
      .from('profiles')
      .select('id, full_name, study_level, study_year, course_or_field, institution, interests, created_at')
      .order('created_at', { ascending: false })
    if (queryError) setError(queryError.message)
    else setStudents((data || []) as Student[])
    setLoading(false)
  }, [])

  useEffect(() => { void loadStudents() }, [loadStudents])

  const levels = useMemo(() => Array.from(new Set(students.map(student => student.study_level?.trim()).filter((value): value is string => Boolean(value)))), [students])
  const shown = useMemo(() => {
    const term = search.trim().toLowerCase()
    return students.filter(student => {
      const matchesLevel = level === 'all' || student.study_level === level
      const searchable = [student.full_name, student.course_or_field, student.institution, student.interests].filter(Boolean).join(' ').toLowerCase()
      return matchesLevel && (!term || searchable.includes(term))
    })
  }, [students, search, level])

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a className="admin-brand" href="/"><span className="admin-brand-mark">K<span>✦</span></span><span>knowmint<small>COMMAND CENTRE</small></span></a>
      <div className="admin-side-label">WORKSPACE</div>
      <a className="admin-side-link" href="/admin">▦ &nbsp; Overview</a>
      <a className="admin-side-link" href="/admin/opportunities">✧ &nbsp; Scholarships & opportunities</a>
      <a className="admin-side-link" href="/admin/articles">▤ &nbsp; Articles & guides</a>
      <a className="admin-side-link" href="/admin/resources">⌘ &nbsp; Learning resources</a>
      <div className="admin-side-label">COMMUNITY</div>
      <a className="admin-side-link active" href="/admin/students">♙ &nbsp; Students</a>
      <a className="admin-side-link" href="/admin/newsletter">✉ &nbsp; Newsletter</a>
      <div className="admin-sidebar-bottom"><div className="admin-secure"><span>●</span> Secure administrator session</div><a href="/">← View public website</a></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-kicker">KNOWMINT / COMMUNITY</span><h2>Student directory</h2></div><a className="admin-primary" href="/admin">← Command Centre</a></header>
      <section className="opp-admin-intro">
        <div><span className="admin-kicker">STUDENT COMMUNITY</span><h1>Meet the people<br /><em>growing with Knowmint.</em></h1><p>View student profiles, study backgrounds and interests. Only authorised administrators can access this directory.</p></div>
        <div className="opp-admin-count"><b>{students.length}</b><span>REGISTERED PROFILES</span></div>
      </section>
      <section className="opp-admin-list">
        <div className="opp-admin-section-title"><div><span className="admin-kicker">COMMUNITY OVERVIEW</span><h2>Registered students <small>{shown.length}</small></h2></div><button className="opp-secondary" onClick={() => void loadStudents()}>↻ Refresh</button></div>
        <div className="student-toolbar">
          <input aria-label="Search students" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search name, course, institution or interest…" />
          <select aria-label="Filter by study level" value={level} onChange={event => setLevel(event.target.value)}><option value="all">All study levels</option>{levels.map(value => <option key={value} value={value}>{value}</option>)}</select>
        </div>
        {error && <p className="opp-feedback error">{error}</p>}
        {loading ? <p className="opp-empty">Loading student profiles…</p> : shown.length === 0 ? <div className="opp-empty"><b>{students.length ? 'No matching students.' : 'No student profiles yet.'}</b><p>{students.length ? 'Try a different search or study level.' : 'Newly registered students will appear here after their profiles are created.'}</p></div> : <div className="student-grid">{shown.map(student => <article className="student-card" key={student.id}>
          <div className="student-card-head"><span className="student-avatar">{(student.full_name || 'S').trim().charAt(0).toUpperCase()}</span><span className="opp-status published">Registered</span></div>
          <h3>{student.full_name?.trim() || 'Name not provided'}</h3>
          <p>{student.course_or_field?.trim() || 'Course not provided'}</p>
          <div className="student-details">
            <span><b>Institution</b>{student.institution?.trim() || 'Not provided'}</span>
            <span><b>Study level</b>{student.study_level || 'Not provided'}{student.study_year ? ' · ' + student.study_year : ''}</span>
            <span><b>Interests</b>{student.interests?.trim() || 'Not provided'}</span>
          </div>
          <small>Joined {new Date(student.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</small>
        </article>)}</div>}
      </section>
      <footer className="admin-footer"><span>KNOWMINT STUDENT DIRECTORY</span><span>Profile information is visible to authorised administrators only.</span></footer>
    </main>
  </div>
}
