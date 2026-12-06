import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabase } from './lib/supabase'
import { useAuth } from './lib/AuthContext'

type LearningResource = {
  id: string
  title: string
  provider: string
  category: string
  resource_type: string
  description: string
  url: string
  study_level: string
  price_label: string
  duration: string
  featured: boolean
  status: 'draft' | 'published' | 'archived'
  created_at: string
}
type ResourceForm = Omit<LearningResource, 'id' | 'created_at'>
const emptyForm: ResourceForm = {
  title: '', provider: '', category: 'Digital Skills', resource_type: 'Course',
  description: '', url: '', study_level: 'All levels', price_label: 'Free',
  duration: '', featured: false, status: 'draft',
}

export default function LearningResourcesManager() {
  const { user } = useAuth()
  const [items, setItems] = useState<LearningResource[]>([])
  const [form, setForm] = useState<ResourceForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [filter, setFilter] = useState('all')

  const loadItems = useCallback(async () => {
    setLoading(true)
    const { data, error: loadError } = await supabase.from('learning_resources').select('*').order('created_at', { ascending: false })
    if (loadError) setError(loadError.message)
    else setItems((data || []) as LearningResource[])
    setLoading(false)
  }, [])
  useEffect(() => { void loadItems() }, [loadItems])

  function update<K extends keyof ResourceForm>(key: K, value: ResourceForm[K]) {
    setForm(current => ({ ...current, [key]: value }))
  }
  function reset() {
    setEditingId(null); setForm(emptyForm); setError(''); setNotice('')
  }
  function edit(item: LearningResource) {
    setEditingId(item.id)
    const { id, created_at, ...values } = item
    setForm(values)
    setError(''); setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true); setError(''); setNotice('')
    const payload = {
      ...form,
      url: form.url.trim(),
      created_by: user?.id || null,
      updated_at: new Date().toISOString(),
      published_at: form.status === 'published' ? new Date().toISOString() : null,
    }
    const result = editingId
      ? await supabase.from('learning_resources').update(payload).eq('id', editingId).select().single()
      : await supabase.from('learning_resources').insert(payload).select().single()
    if (result.error) setError(result.error.message)
    else {
      setNotice(editingId ? 'Learning resource updated.' : 'Learning resource saved.')
      reset()
      await loadItems()
    }
    setSaving(false)
  }
  async function changeStatus(item: LearningResource, status: LearningResource['status']) {
    setError(''); setNotice('')
    const { error: updateError } = await supabase.from('learning_resources').update({
      status, published_at: status === 'published' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    }).eq('id', item.id)
    if (updateError) setError(updateError.message)
    else {
      setNotice(status === 'published' ? 'Resource published on Knowmint.' : status === 'archived' ? 'Resource archived.' : 'Resource moved to drafts.')
      await loadItems()
    }
  }
  const shown = items.filter(item => filter === 'all' || item.status === filter)

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a className="admin-brand" href="/"><span className="admin-brand-mark">K<span>✦</span></span><span>knowmint<small>COMMAND CENTRE</small></span></a>
      <div className="admin-side-label">WORKSPACE</div>
      <a className="admin-side-link" href="/admin">▦ &nbsp; Overview</a>
      <a className="admin-side-link" href="/admin/opportunities">✧ &nbsp; Scholarships & opportunities</a>
      <a className="admin-side-link" href="/admin/articles">▤ &nbsp; Articles & guides</a>
      <a className="admin-side-link active" href="/admin/resources">⌘ &nbsp; Learning resources</a>
      <div className="admin-sidebar-bottom"><div className="admin-secure"><span>●</span> Secure administrator session</div><a href="/">← View public website</a></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-kicker">KNOWMINT / CONTENT MANAGEMENT</span><h2>Learning resources</h2></div><a className="admin-primary" href="/admin">← Command Centre</a></header>
      <section className="opp-admin-intro"><div><span className="admin-kicker">LEARNING DIRECTORY</span><h1>Make learning<br /><em>easier to find.</em></h1><p>Add trusted courses, tutorials, tools and useful websites. Published resources appear in their matching public category.</p></div><div className="opp-admin-count"><b>{items.length}</b><span>TOTAL RESOURCES</span></div></section>
      <section className="opp-admin-editor">
        <div className="opp-admin-section-title"><div><span className="admin-kicker">{editingId ? 'UPDATE RESOURCE' : 'ADD TO DIRECTORY'}</span><h2>{editingId ? 'Edit learning resource' : 'Add a learning resource'}</h2></div>{editingId && <button type="button" className="opp-secondary" onClick={reset}>Cancel editing</button>}</div>
        <form onSubmit={save}>
          <div className="opp-form-grid">
            <label>Resource title *<input required value={form.title} onChange={e => update('title', e.target.value)} placeholder="e.g. Introduction to data analysis" /></label>
            <label>Provider / organisation<input value={form.provider} onChange={e => update('provider', e.target.value)} placeholder="e.g. Microsoft, Coursera, university" /></label>
            <label>Category<select value={form.category} onChange={e => update('category', e.target.value)}>{['Education','Technology','Productivity','Digital Skills','Student Finance','Scholarships','Student Resources'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Resource type<select value={form.resource_type} onChange={e => update('resource_type', e.target.value)}>{['Course','Tutorial','Website','Tool','Video','Book','Research','Community','Other'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Study level<select value={form.study_level} onChange={e => update('study_level', e.target.value)}>{['All levels','Beginner','Intermediate','Advanced','Secondary school','Undergraduate','Postgraduate','Professional'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Cost / access label<input value={form.price_label} onChange={e => update('price_label', e.target.value)} placeholder="Free, Freemium, Paid, Free audit" /></label>
            <label>Duration (optional)<input value={form.duration} onChange={e => update('duration', e.target.value)} placeholder="e.g. Self-paced or 6 weeks" /></label>
            <label>Official resource URL *<input required type="url" value={form.url} onChange={e => update('url', e.target.value)} placeholder="https://..." /></label>
            <label className="opp-full">Description *<textarea required rows={4} value={form.description} onChange={e => update('description', e.target.value)} placeholder="Explain what learners can use this resource for and any important conditions." /></label>
            <label>Publication status<select value={form.status} onChange={e => update('status', e.target.value as ResourceForm['status'])}><option value="draft">Draft — not public</option><option value="published">Published — visible to readers</option><option value="archived">Archived — hidden from readers</option></select></label>
            <label className="opp-check-label"><input type="checkbox" checked={form.featured} onChange={e => update('featured', e.target.checked)} /> Feature this resource</label>
          </div>
          {error && <p className="opp-feedback error">{error}</p>}
          {notice && <p className="opp-feedback success">{notice}</p>}
          <div className="opp-form-actions"><button className="admin-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Save resource'}</button><button type="button" className="opp-secondary" onClick={reset}>Clear form</button></div>
        </form>
      </section>
      <section className="opp-admin-list">
        <div className="opp-admin-section-title"><div><span className="admin-kicker">RESOURCE DIRECTORY</span><h2>Your resources <small>{items.length}</small></h2></div><button className="opp-secondary" onClick={() => void loadItems()}>↻ Refresh</button></div>
        <div className="opp-filter-row">{['all','draft','published','archived'].map(value => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value === 'all' ? 'All' : value[0].toUpperCase()+value.slice(1)} ({value === 'all' ? items.length : items.filter(x => x.status === value).length})</button>)}</div>
        {loading ? <p className="opp-empty">Loading resources…</p> : shown.length === 0 ? <div className="opp-empty"><b>No resources in this view yet.</b><p>Add your first course, tutorial, tool or website above.</p></div> : <div className="opp-list-grid">{shown.map(item => <article className="opp-list-card" key={item.id}>
          <div className="opp-list-card-top"><span>{item.category} · {item.resource_type}</span><b className={'opp-status '+item.status}>{item.status}</b></div>
          <h3>{item.title}</h3><p>{item.description}</p><small>{item.provider || 'Independent resource'} · {item.price_label} · {item.study_level}</small>
          <div className="opp-list-actions"><button onClick={() => edit(item)}>Edit</button>{item.status !== 'published' && <button onClick={() => void changeStatus(item,'published')}>Publish</button>}{item.status === 'published' && <button onClick={() => void changeStatus(item,'draft')}>Unpublish</button>}{item.status !== 'archived' && <button onClick={() => void changeStatus(item,'archived')}>Archive</button>}</div>
        </article>)}</div>}
      </section>
      <footer className="admin-footer"><span>KNOWMINT LEARNING DIRECTORY</span><span>Published resources appear in the matching public category.</span></footer>
    </main>
  </div>
}
