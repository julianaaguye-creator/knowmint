import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabase } from './lib/supabase'
import { useAuth } from './lib/AuthContext'

type ResourceLink = { label: string; url: string }
type Article = {
  id: string
  title: string
  slug: string
  category: string
  excerpt: string
  content: string
  read_time: string
  resources: ResourceLink[]
  featured: boolean
  status: 'draft' | 'published' | 'archived'
  created_at: string
}
type ArticleForm = Omit<Article, 'id' | 'created_at'>

const blank: ArticleForm = {
  title: '', slug: '', category: 'Education', excerpt: '', content: '',
  read_time: '5 min read', resources: [], featured: false, status: 'draft',
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export default function ArticlesManager() {
  const { user } = useAuth()
  const [items, setItems] = useState<Article[]>([])
  const [form, setForm] = useState<ArticleForm>(blank)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [resourcesText, setResourcesText] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [filter, setFilter] = useState('all')

  const loadItems = useCallback(async () => {
    setLoading(true)
    const { data, error: loadError } = await supabase.from('articles').select('*').order('created_at', { ascending: false })
    if (loadError) setError(loadError.message)
    else setItems((data || []) as Article[])
    setLoading(false)
  }, [])

  useEffect(() => { void loadItems() }, [loadItems])

  function setField<K extends keyof ArticleForm>(key: K, value: ArticleForm[K]) {
    setForm(current => ({ ...current, [key]: value }))
  }

  function reset() {
    setEditingId(null)
    setForm(blank)
    setResourcesText('')
    setError('')
    setNotice('')
  }

  function edit(item: Article) {
    setEditingId(item.id)
    setForm({
      title: item.title, slug: item.slug, category: item.category, excerpt: item.excerpt,
      content: item.content, read_time: item.read_time, resources: item.resources || [],
      featured: item.featured, status: item.status,
    })
    setResourcesText((item.resources || []).map(link => link.label + ' | ' + link.url).join('\n'))
    setError('')
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function parseResources(): ResourceLink[] {
    return resourcesText.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
      const parts = line.split('|')
      return { label: (parts[0] || '').trim(), url: (parts.slice(1).join('|') || '').trim() }
    }).filter(item => item.label && /^https?:\/\//i.test(item.url))
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const payload = {
      ...form,
      slug: slugify(form.slug || form.title),
      resources: parseResources(),
      created_by: user?.id || null,
      updated_at: new Date().toISOString(),
      published_at: form.status === 'published' ? new Date().toISOString() : null,
    }
    const result = editingId
      ? await supabase.from('articles').update(payload).eq('id', editingId).select().single()
      : await supabase.from('articles').insert(payload).select().single()
    if (result.error) setError(result.error.message)
    else {
      setNotice(editingId ? 'Article updated successfully.' : 'Article saved successfully.')
      reset()
      await loadItems()
    }
    setSaving(false)
  }

  async function changeStatus(item: Article, status: Article['status']) {
    setError('')
    setNotice('')
    const { error: updateError } = await supabase.from('articles').update({
      status, published_at: status === 'published' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    }).eq('id', item.id)
    if (updateError) setError(updateError.message)
    else {
      setNotice(status === 'published' ? 'Article published on the public website.' : status === 'archived' ? 'Article archived.' : 'Article moved to drafts.')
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
      <a className="admin-side-link active" href="/admin/articles">▤ &nbsp; Articles & guides</a>
      <a className="admin-side-link" href="/admin/resources">⌘ &nbsp; Learning resources</a>
      <div className="admin-sidebar-bottom"><div className="admin-secure"><span>●</span> Secure administrator session</div><a href="/">← View public website</a></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-kicker">KNOWMINT / CONTENT MANAGEMENT</span><h2>Articles & guides</h2></div><a className="admin-primary" href="/admin">← Command Centre</a></header>
      <section className="opp-admin-intro"><div><span className="admin-kicker">KNOWMINT LIBRARY</span><h1>Publish ideas<br /><em>that move people.</em></h1><p>Write useful guides, organise them by category and publish them for readers across Knowmint.</p></div><div className="opp-admin-count"><b>{items.length}</b><span>TOTAL ARTICLES</span></div></section>
      <section className="opp-admin-editor">
        <div className="opp-admin-section-title"><div><span className="admin-kicker">{editingId ? 'UPDATE ARTICLE' : 'CREATE CONTENT'}</span><h2>{editingId ? 'Edit article' : 'Write an article'}</h2></div>{editingId && <button type="button" className="opp-secondary" onClick={reset}>Cancel editing</button>}</div>
        <form onSubmit={save}>
          <div className="opp-form-grid">
            <label>Article title *<input required value={form.title} onChange={e => { setField('title', e.target.value); if (!editingId) setField('slug', slugify(e.target.value)) }} placeholder="Write a clear, useful headline" /></label>
            <label>URL slug<input value={form.slug} onChange={e => setField('slug', e.target.value)} placeholder="auto-generated-from-title" /></label>
            <label>Category<select value={form.category} onChange={e => setField('category', e.target.value)}>{['Scholarship Guide','Education','Technology','Productivity','Digital Skills','Student Finance','Student Resources','Career Guide'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Reading time<select value={form.read_time} onChange={e => setField('read_time', e.target.value)}>{['3 min read','5 min read','7 min read','9 min read','12 min read','15 min read','20 min read'].map(x => <option key={x}>{x}</option>)}</select></label>
            <label className="opp-full">Short introduction / excerpt *<textarea required rows={3} value={form.excerpt} onChange={e => setField('excerpt', e.target.value)} placeholder="A concise introduction shown on article cards." /></label>
            <label className="opp-full">Article body *<textarea required rows={14} value={form.content} onChange={e => setField('content', e.target.value)} placeholder={'Write your article here. Separate paragraphs with a blank line.\n\nFor a section heading, start a line with ## Heading.\nWrite the section text below it.'} /></label>
            <label className="opp-full">Useful external resources (one per line: Label | https://example.com)<textarea rows={4} value={resourcesText} onChange={e => setResourcesText(e.target.value)} placeholder={'Official scholarship portal | https://example.com\nFree learning course | https://example.org'} /></label>
            <label>Publication status<select value={form.status} onChange={e => setField('status', e.target.value as ArticleForm['status'])}><option value="draft">Draft — not public</option><option value="published">Published — visible to readers</option><option value="archived">Archived — hidden from readers</option></select></label>
            <label className="opp-check-label"><input type="checkbox" checked={form.featured} onChange={e => setField('featured', e.target.checked)} /> Feature this article</label>
          </div>
          {error && <p className="opp-feedback error">{error}</p>}
          {notice && <p className="opp-feedback success">{notice}</p>}
          <div className="opp-form-actions"><button className="admin-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Save article'}</button><button type="button" className="opp-secondary" onClick={reset}>Clear form</button></div>
        </form>
      </section>
      <section className="opp-admin-list">
        <div className="opp-admin-section-title"><div><span className="admin-kicker">CONTENT LIBRARY</span><h2>Your articles <small>{items.length}</small></h2></div><button className="opp-secondary" onClick={() => void loadItems()}>↻ Refresh</button></div>
        <div className="opp-filter-row">{['all','draft','published','archived'].map(value => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value === 'all' ? 'All' : value[0].toUpperCase()+value.slice(1)} ({value === 'all' ? items.length : items.filter(x => x.status === value).length})</button>)}</div>
        {loading ? <p className="opp-empty">Loading articles…</p> : shown.length === 0 ? <div className="opp-empty"><b>No articles in this view yet.</b><p>Write your first article above. Save it as a draft or publish it immediately.</p></div> : <div className="opp-list-grid">{shown.map(item => <article className="opp-list-card" key={item.id}>
          <div className="opp-list-card-top"><span>{item.category}</span><b className={'opp-status '+item.status}>{item.status}</b></div>
          <h3>{item.title}</h3><p>{item.excerpt}</p><small>{item.read_time} · /articles/{item.slug}</small>
          <div className="opp-list-actions"><button onClick={() => edit(item)}>Edit</button>{item.status !== 'published' && <button onClick={() => void changeStatus(item,'published')}>Publish</button>}{item.status === 'published' && <button onClick={() => void changeStatus(item,'draft')}>Unpublish</button>}{item.status !== 'archived' && <button onClick={() => void changeStatus(item,'archived')}>Archive</button>}</div>
        </article>)}</div>}
      </section>
      <footer className="admin-footer"><span>KNOWMINT ARTICLE MANAGER</span><span>Published articles appear in the public Knowmint library.</span></footer>
    </main>
  </div>
}
