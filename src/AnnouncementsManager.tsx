import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { supabase } from './lib/supabase'
import { useAuth } from './lib/AuthContext'

type Announcement = {
  id: string
  title: string
  message: string
  category: 'general' | 'scholarship' | 'learning' | 'platform' | 'deadline'
  priority: 'normal' | 'important' | 'urgent'
  status: 'draft' | 'published' | 'archived'
  published_at: string | null
  expires_at: string | null
  created_at: string
}
type AnnouncementForm = Omit<Announcement, 'id' | 'created_at'>
const emptyForm: AnnouncementForm = { title: '', message: '', category: 'general', priority: 'normal', status: 'draft', published_at: null, expires_at: null }
const categories = [{value:'general',label:'General announcement'},{value:'scholarship',label:'Scholarship alert'},{value:'learning',label:'Learning update'},{value:'platform',label:'Platform update'},{value:'deadline',label:'Deadline reminder'}]

export default function AnnouncementsManager() {
  const { user } = useAuth()
  const [items,setItems] = useState<Announcement[]>([])
  const [form,setForm] = useState<AnnouncementForm>(emptyForm)
  const [editingId,setEditingId] = useState<string|null>(null)
  const [filter,setFilter] = useState('all')
  const [loading,setLoading] = useState(true)
  const [saving,setSaving] = useState(false)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')

  const loadItems = useCallback(async () => {
    setLoading(true); setError('')
    const {data,error:loadError}=await supabase.from('announcements').select('*').order('created_at',{ascending:false})
    if(loadError) setError(loadError.message)
    else setItems((data||[]) as Announcement[])
    setLoading(false)
  },[])
  useEffect(()=>{void loadItems()},[loadItems])

  const counts=useMemo(()=>({all:items.length,draft:items.filter(x=>x.status==='draft').length,published:items.filter(x=>x.status==='published').length,archived:items.filter(x=>x.status==='archived').length}),[items])
  const visible=items.filter(x=>filter==='all'||x.status===filter)

  function edit(item:Announcement){
    setEditingId(item.id)
    setForm({title:item.title,message:item.message,category:item.category,priority:item.priority,status:item.status,published_at:item.published_at,expires_at:item.expires_at?item.expires_at.slice(0,10):null})
    setError('');setNotice('')
    window.scrollTo({top:0,behavior:'smooth'})
  }
  function reset(){setEditingId(null);setForm(emptyForm);setError('');setNotice('')}

  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setSaving(true);setError('');setNotice('')
    const now=new Date().toISOString()
    const payload={...form,title:form.title.trim(),message:form.message.trim(),expires_at:form.expires_at?new Date(form.expires_at+'T23:59:59').toISOString():null,published_at:form.status==='published'?(form.published_at||now):form.published_at,created_by:user?.id||null}
    const result=editingId
      ? await supabase.from('announcements').update(payload).eq('id',editingId).select().single()
      : await supabase.from('announcements').insert(payload).select().single()
    if(result.error) setError(result.error.message)
    else {reset();setNotice(form.status==='published'?'Announcement published for all signed-in students.':editingId?'Announcement updated.':'Draft saved.');await loadItems()}
    setSaving(false)
  }

  async function changeStatus(item:Announcement,status:Announcement['status']){
    setError('');setNotice('')
    const payload={status,published_at:status==='published'?(item.published_at||new Date().toISOString()):item.published_at}
    const {error:saveError}=await supabase.from('announcements').update(payload).eq('id',item.id)
    if(saveError)setError(saveError.message)
    else{setNotice(status==='published'?'Announcement is now visible to students.':status==='archived'?'Announcement archived.':'Announcement returned to draft.');await loadItems()}
  }

  async function remove(item:Announcement){
    if(!window.confirm('Permanently delete this announcement? This cannot be undone.'))return
    const {error:deleteError}=await supabase.from('announcements').delete().eq('id',item.id)
    if(deleteError)setError(deleteError.message)
    else{setNotice('Announcement deleted.');if(editingId===item.id)reset();await loadItems()}
  }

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
      <a className="admin-side-link" href="/admin/activity">◷ &nbsp; Student activity</a>
      <a className="admin-side-link active" href="/admin/announcements">◉ &nbsp; Announcements</a>
      <a className="admin-side-link" href="/admin/newsletter">✉ &nbsp; Newsletter</a>
      <div className="admin-sidebar-bottom"><div className="admin-secure"><span>●</span> Secure administrator session</div><a href="/">← View public website</a></div>
    </aside>
    <main className="admin-main analytics-main">
      <header className="admin-topbar"><div><span className="admin-kicker">KNOWMINT / COMMUNITY</span><h2>Student notifications & announcements</h2></div><button className="opp-secondary" onClick={()=>void loadItems()}>↻ Refresh</button></header>
      <section className="opp-admin-intro analytics-intro"><div><span className="admin-kicker">KEEP STUDENTS INFORMED</span><h1>One message.<br/><em>The whole community.</em></h1><p>Publish scholarship alerts, learning updates, deadline reminders and important Knowmint notices. Published messages appear in the in-app notification centre for signed-in students.</p></div><div className="opp-admin-count"><b>{counts.published}</b><span>PUBLISHED MESSAGES</span></div></section>
      <section className="analytics-stat-grid">
        <article><span>ALL MESSAGES</span><b>{counts.all}</b><small>Every announcement</small></article>
        <article><span>PUBLISHED</span><b>{counts.published}</b><small>Visible to signed-in students</small></article>
        <article><span>DRAFTS</span><b>{counts.draft}</b><small>Not visible to students</small></article>
        <article><span>ARCHIVED</span><b>{counts.archived}</b><small>Removed from active listings</small></article>
      </section>
      <section className="analytics-panel announcement-editor">
        <div className="analytics-panel-heading"><div><span className="admin-kicker">{editingId?'EDIT MESSAGE':'CREATE MESSAGE'}</span><h2>{editingId?'Update announcement':'Write an announcement'}</h2><p>Published announcements are visible to all signed-in students. Do not include private student information.</p></div></div>
        <form onSubmit={save} className="announcement-form">
          <label>Announcement title<input required minLength={3} maxLength={160} value={form.title} onChange={e=>setForm(v=>({...v,title:e.target.value}))} placeholder="e.g. New scholarship opportunity available"/></label>
          <div className="announcement-form-row">
            <label>Category<select value={form.category} onChange={e=>setForm(v=>({...v,category:e.target.value as AnnouncementForm['category']}))}>{categories.map(x=><option key={x.value} value={x.value}>{x.label}</option>)}</select></label>
            <label>Priority<select value={form.priority} onChange={e=>setForm(v=>({...v,priority:e.target.value as AnnouncementForm['priority']}))}><option value="normal">Normal</option><option value="important">Important</option><option value="urgent">Urgent</option></select></label>
            <label>Publication status<select value={form.status} onChange={e=>setForm(v=>({...v,status:e.target.value as AnnouncementForm['status']}))}><option value="draft">Save as draft</option><option value="published">Publish now</option><option value="archived">Archive</option></select></label>
          </div>
          <label>Message<textarea required minLength={3} maxLength={5000} rows={6} value={form.message} onChange={e=>setForm(v=>({...v,message:e.target.value}))} placeholder="Write a clear message for students. Include important dates and the official link where relevant."/></label>
          <label>Optional expiry date<input type="date" value={form.expires_at||''} onChange={e=>setForm(v=>({...v,expires_at:e.target.value||null}))}/><small>After this date, the message is automatically hidden from the student notification centre.</small></label>
          {error&&<p className="opp-feedback error">{error}</p>}{notice&&<p className="opp-feedback success">{notice}</p>}
          <div className="announcement-actions"><button className="opp-primary" type="submit" disabled={saving}>{saving?'Saving…':form.status==='published'?'Publish announcement':editingId?'Save changes':'Save draft'}</button>{editingId&&<button className="opp-secondary" type="button" onClick={reset}>Cancel editing</button>}</div>
        </form>
      </section>
      <section className="analytics-panel">
        <div className="analytics-panel-heading"><div><span className="admin-kicker">MESSAGE LIBRARY</span><h2>Manage announcements</h2><p>Review drafts, published messages and archived notices.</p></div></div>
        <div className="announcement-filters">{['all','published','draft','archived'].map(x=><button key={x} className={filter===x?'active':''} onClick={()=>setFilter(x)}>{x==='all'?'All':x[0].toUpperCase()+x.slice(1)} <b>{counts[x as keyof typeof counts]}</b></button>)}</div>
        {loading?<div className="analytics-loading">Loading announcements…</div>:visible.length===0?<div className="analytics-empty">No messages in this section yet. Create your first announcement above.</div>:<div className="announcement-list">{visible.map(item=><article className="announcement-admin-item" key={item.id}><div className="announcement-admin-top"><div><span className="admin-kicker">{item.category.toUpperCase()} · {item.priority.toUpperCase()}</span><h3>{item.title}</h3><p>{item.message}</p></div><span className={'announcement-status status-'+item.status}>{item.status}</span></div><div className="announcement-admin-meta"><span>Created {new Date(item.created_at).toLocaleDateString()}</span>{item.expires_at&&<span>Expires {new Date(item.expires_at).toLocaleDateString()}</span>}</div><div className="announcement-actions"><button className="opp-secondary" onClick={()=>edit(item)}>Edit</button>{item.status!=='published'&&<button className="opp-secondary" onClick={()=>void changeStatus(item,'published')}>Publish</button>}{item.status!=='draft'&&<button className="opp-secondary" onClick={()=>void changeStatus(item,'draft')}>Move to draft</button>}{item.status!=='archived'&&<button className="opp-secondary" onClick={()=>void changeStatus(item,'archived')}>Archive</button>}<button className="announcement-delete" onClick={()=>void remove(item)}>Delete</button></div></article>)}</div>}
      </section>
      <p className="analytics-footnote">This is an in-app announcement centre. It does not send emails, SMS or browser push notifications. The existing newsletter remains a separate opt-in email service.</p>
      <footer className="admin-footer"><span>KNOWMINT ANNOUNCEMENTS</span><span>Administrator access required</span></footer>
    </main>
  </div>
}
