import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabase } from './lib/supabase'
import { useAuth } from './lib/AuthContext'

type Opportunity = {
  id: string
  type: string
  title: string
  provider: string
  summary: string
  study_level: string
  deadline: string | null
  application_url: string
  details: string
  eligibility: string
  benefits: string
  how_to_apply: string
  status: 'draft' | 'published' | 'archived'
  created_at: string
}

type OpportunityForm = Omit<Opportunity, 'id' | 'created_at'>

const emptyForm: OpportunityForm = {
  type: 'Scholarship',
  title: '',
  provider: '',
  summary: '',
  study_level: 'Undergraduate',
  deadline: '',
  application_url: '',
  details: '',
  eligibility: '',
  benefits: '',
  how_to_apply: '',
  status: 'draft',
}

export default function OpportunitiesManager() {
  const { user } = useAuth()
  const [items, setItems] = useState<Opportunity[]>([])
  const [form, setForm] = useState<OpportunityForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [filter, setFilter] = useState('all')

  const loadItems = useCallback(async () => {
    setLoading(true)
    const { data, error: loadError } = await supabase
      .from('opportunities')
      .select('*')
      .order('created_at', { ascending: false })
    if (loadError) setError(loadError.message)
    else setItems((data || []) as Opportunity[])
    setLoading(false)
  }, [])

  useEffect(() => { void loadItems() }, [loadItems])

  function updateField<K extends keyof OpportunityForm>(key: K, value: OpportunityForm[K]) {
    setForm(current => ({ ...current, [key]: value }))
  }

  function startEdit(item: Opportunity) {
    setEditingId(item.id)
    setForm({
      type: item.type,
      title: item.title,
      provider: item.provider,
      summary: item.summary,
      study_level: item.study_level,
      deadline: item.deadline || '',
      application_url: item.application_url,
      details: item.details,
      eligibility: item.eligibility,
      benefits: item.benefits,
      how_to_apply: item.how_to_apply,
      status: item.status,
    })
    setError('')
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setNotice('')
  }

  async function saveOpportunity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const payload = {
      ...form,
      deadline: form.deadline || null,
      created_by: user?.id || null,
      updated_at: new Date().toISOString(),
    }
    const result = editingId
      ? await supabase.from('opportunities').update(payload).eq('id', editingId).select().single()
      : await supabase.from('opportunities').insert(payload).select().single()

    if (result.error) {
      setError(result.error.message)
    } else {
      setNotice(editingId ? 'Opportunity updated successfully.' : 'Opportunity saved successfully.')
      setEditingId(null)
      setForm(emptyForm)
      await loadItems()
    }
    setSaving(false)
  }

  async function changeStatus(item: Opportunity, status: Opportunity['status']) {
    setError('')
    setNotice('')
    const { error: updateError } = await supabase
      .from('opportunities')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', item.id)
    if (updateError) setError(updateError.message)
    else {
      setNotice(status === 'published' ? 'Opportunity is now live on the public website.' : status === 'archived' ? 'Opportunity archived.' : 'Opportunity moved to drafts.')
      await loadItems()
    }
  }

  const visibleItems = items.filter(item => filter === 'all' || item.status === filter)

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a className="admin-brand" href="/"><span className="admin-brand-mark">K<span>✦</span></span><span>knowmint<small>COMMAND CENTRE</small></span></a>
      <div className="admin-side-label">WORKSPACE</div>
      <a className="admin-side-link" href="/admin">▦ &nbsp; Overview</a>
      <a className="admin-side-link active" href="/admin/opportunities">✧ &nbsp; Scholarships & opportunities</a>
      <a className="admin-side-link" href="/admin/articles">▤ &nbsp; Articles</a>
      <a className="admin-side-link" href="/admin/resources">⌘ &nbsp; Learning resources</a>
      <div className="admin-sidebar-bottom"><div className="admin-secure"><span>●</span> Secure administrator session</div><a href="/">← View public website</a></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-kicker">KNOWMINT / CONTENT MANAGEMENT</span><h2>Scholarships & opportunities</h2></div><a className="admin-primary" href="/admin">← Command Centre</a></header>
      <section className="opp-admin-intro"><div><span className="admin-kicker">OPPORTUNITY DIRECTORY</span><h1>Manage your<br /><em>opportunities.</em></h1><p>Create listings, keep details accurate and publish verified opportunities for students.</p></div><div className="opp-admin-count"><b>{items.length}</b><span>TOTAL LISTINGS</span></div></section>

      <section className="opp-admin-editor">
        <div className="opp-admin-section-title"><div><span className="admin-kicker">{editingId ? 'UPDATE LISTING' : 'CREATE A LISTING'}</span><h2>{editingId ? 'Edit opportunity' : 'Add an opportunity'}</h2></div>{editingId && <button type="button" className="opp-secondary" onClick={resetForm}>Cancel editing</button>}</div>
        <form onSubmit={saveOpportunity}>
          <div className="opp-form-grid">
            <label>Opportunity title *<input required value={form.title} onChange={e => updateField('title', e.target.value)} placeholder="e.g. Undergraduate Merit Scholarship" /></label>
            <label>Provider / organisation *<input required value={form.provider} onChange={e => updateField('provider', e.target.value)} placeholder="Organisation offering the opportunity" /></label>
            <label>Opportunity type<select value={form.type} onChange={e => updateField('type', e.target.value)}>{['Scholarship','Bursary','Internship','Grant','Competition','Fellowship','Other'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Study level<input value={form.study_level} onChange={e => updateField('study_level', e.target.value)} placeholder="e.g. Undergraduate · 100L–200L" /></label>
            <label>Application deadline<input type="date" value={form.deadline || ''} onChange={e => updateField('deadline', e.target.value)} /></label>
            <label>Official application URL *<input required type="url" value={form.application_url} onChange={e => updateField('application_url', e.target.value)} placeholder="https://official-provider.org/apply" /></label>
            <label className="opp-full">Short summary *<textarea required rows={3} value={form.summary} onChange={e => updateField('summary', e.target.value)} placeholder="A clear summary students will see in the directory." /></label>
            <label className="opp-full">About this opportunity<textarea rows={4} value={form.details} onChange={e => updateField('details', e.target.value)} placeholder="Explain what the opportunity offers and who it is for." /></label>
            <label className="opp-full">Eligibility requirements<textarea rows={4} value={form.eligibility} onChange={e => updateField('eligibility', e.target.value)} placeholder="List nationality, course, level, grades and other conditions." /></label>
            <label className="opp-full">Benefits / funding<textarea rows={3} value={form.benefits} onChange={e => updateField('benefits', e.target.value)} placeholder="What does the award cover? Avoid unverified amounts." /></label>
            <label className="opp-full">How to apply<textarea rows={3} value={form.how_to_apply} onChange={e => updateField('how_to_apply', e.target.value)} placeholder="Give students clear application steps." /></label>
            <label>Publication status<select value={form.status} onChange={e => updateField('status', e.target.value as OpportunityForm['status'])}><option value="draft">Draft — not public</option><option value="published">Published — visible to students</option><option value="archived">Archived — hidden from students</option></select></label>
          </div>
          {error && <p className="opp-feedback error">{error}</p>}
          {notice && <p className="opp-feedback success">{notice}</p>}
          <div className="opp-form-actions"><button className="admin-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Save opportunity'}</button><button type="button" className="opp-secondary" onClick={resetForm}>Clear form</button></div>
        </form>
      </section>

      <section className="opp-admin-list">
        <div className="opp-admin-section-title"><div><span className="admin-kicker">CONTENT LIBRARY</span><h2>Your listings <small>{items.length}</small></h2></div><button className="opp-secondary" onClick={() => void loadItems()}>↻ Refresh</button></div>
        <div className="opp-filter-row">{['all','draft','published','archived'].map(value => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value === 'all' ? 'All' : value[0].toUpperCase()+value.slice(1)} ({value === 'all' ? items.length : items.filter(x => x.status === value).length})</button>)}</div>
        {loading ? <p className="opp-empty">Loading opportunities…</p> : visibleItems.length === 0 ? <div className="opp-empty"><b>No listings here yet.</b><p>Use the editor above to add your first opportunity. Save it as a draft or publish it for students.</p></div> : <div className="opp-list-grid">{visibleItems.map(item => <article className="opp-list-card" key={item.id}>
          <div className="opp-list-card-top"><span>{item.type}</span><b className={'opp-status '+item.status}>{item.status}</b></div>
          <h3>{item.title}</h3><p>{item.provider}</p><small>{item.study_level || 'Study level not specified'}{item.deadline ? ' · Deadline '+item.deadline : ''}</small>
          <div className="opp-list-actions"><button onClick={() => startEdit(item)}>Edit</button>{item.status !== 'published' && <button onClick={() => void changeStatus(item,'published')}>Publish</button>}{item.status === 'published' && <button onClick={() => void changeStatus(item,'draft')}>Unpublish</button>}{item.status !== 'archived' && <button onClick={() => void changeStatus(item,'archived')}>Archive</button>}</div>
        </article>)}</div>}
      </section>
      <footer className="admin-footer"><span>KNOWMINT OPPORTUNITY MANAGER</span><span>Changes are saved to the Knowmint database.</span></footer>
    </main>
  </div>
}
