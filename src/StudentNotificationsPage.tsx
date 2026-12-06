import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase'
import { useAuth } from './lib/AuthContext'

type Announcement = {
  id: string
  title: string
  message: string
  category: string
  priority: string
  published_at: string | null
  expires_at: string | null
}
type ReadReceipt = { announcement_id: string }

const categoryName:Record<string,string>={general:'General',scholarship:'Scholarship alert',learning:'Learning update',platform:'Platform update',deadline:'Deadline reminder'}

export default function StudentNotificationsPage(){
  const {user,loading:authLoading}=useAuth()
  const [items,setItems]=useState<Announcement[]>([])
  const [readIds,setReadIds]=useState<string[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [filter,setFilter]=useState<'all'|'unread'|'read'>('all')
  const [marking,setMarking]=useState<string|null>(null)

  const load=useCallback(async()=>{
    if(!user){setLoading(false);return}
    setLoading(true);setError('')
    const [announcements,receipts]=await Promise.all([
      supabase.from('announcements').select('id,title,message,category,priority,published_at,expires_at').eq('status','published').order('published_at',{ascending:false}),
      supabase.from('announcement_reads').select('announcement_id')
    ])
    if(announcements.error){setError(announcements.error.message);setItems([])}
    else setItems((announcements.data||[]) as Announcement[])
    if(receipts.error){setError(receipts.error.message);setReadIds([])}
    else setReadIds(((receipts.data||[]) as ReadReceipt[]).map(x=>x.announcement_id))
    setLoading(false)
  },[user])
  useEffect(()=>{void load()},[load])

  const unreadCount=items.filter(item=>!readIds.includes(item.id)).length
  const visible=useMemo(()=>items.filter(item=>filter==='all'||(filter==='unread'?!readIds.includes(item.id):readIds.includes(item.id))),[items,readIds,filter])

  async function markRead(id:string){
    if(!user||readIds.includes(id))return
    setMarking(id)
    const {error:saveError}=await supabase.from('announcement_reads').insert({announcement_id:id,user_id:user.id})
    if(saveError&&saveError.code!=='23505')setError(saveError.message)
    else setReadIds(current=>[...current,id])
    setMarking(null)
  }
  async function markAllRead(){
    if(!user)return
    const ids=items.filter(item=>!readIds.includes(item.id)).map(item=>item.id)
    if(!ids.length)return
    setMarking('all')
    const {error:saveError}=await supabase.from('announcement_reads').insert(ids.map(announcement_id=>({announcement_id,user_id:user.id})))
    if(saveError&&saveError.code!=='23505')setError(saveError.message)
    else setReadIds(current=>Array.from(new Set([...current,...ids])))
    setMarking(null)
  }

  if(authLoading)return <main className="notifications-page"><p>Loading your account…</p></main>
  if(!user)return <main className="notifications-page"><a className="notifications-back" href="/">← Back to Knowmint</a><div className="notifications-empty"><span>◉</span><h1>Sign in to see<br/><em>your notifications.</em></h1><p>Student announcements and alerts are available to registered Knowmint students.</p><a className="button button-dark" href="/account">Sign in or create account ↗</a></div></main>

  return <main className="notifications-page">
    <div className="notifications-top"><a className="notifications-back" href="/">← Knowmint</a><a href="/student-hub">Student Success Hub ↗</a></div>
    <section className="notifications-hero"><span className="admin-kicker">YOUR KNOWMINT INBOX</span><h1>Stay informed.<br/><em>Stay one step ahead.</em></h1><p>Scholarship alerts, learning updates, important deadlines and messages from Knowmint.</p><div className="notifications-count"><b>{unreadCount}</b><span>UNREAD {unreadCount===1?'MESSAGE':'MESSAGES'}</span></div></section>
    <section className="notifications-content">
      <div className="notifications-toolbar"><div><span className="admin-kicker">ANNOUNCEMENTS</span><h2>Your notifications</h2></div><button className="opp-secondary" onClick={()=>void load()}>↻ Refresh</button></div>
      <div className="notifications-filter">{(['all','unread','read'] as const).map(x=><button key={x} className={filter===x?'active':''} onClick={()=>setFilter(x)}>{x==='all'?'All messages':x[0].toUpperCase()+x.slice(1)}</button>)}{unreadCount>0&&<button className="notifications-mark-all" onClick={()=>void markAllRead()} disabled={marking==='all'}>{marking==='all'?'Marking…':'Mark all as read'}</button>}</div>
      {error&&<p className="opp-feedback error">{error}</p>}
      {loading?<div className="analytics-loading">Loading your notifications…</div>:visible.length===0?<div className="notifications-empty"><span>✦</span><h2>{filter==='unread'?'You are all caught up.':'No announcements yet.'}</h2><p>{filter==='unread'?'There are no unread messages in your inbox.':'When Knowmint publishes an announcement, it will appear here.'}</p></div>:<div className="notifications-list">{visible.map(item=>{const read=readIds.includes(item.id);return <article className={'notification-card'+(read?' is-read':' is-unread')} key={item.id}><div className="notification-card-top"><span className="notification-category">{categoryName[item.category]||'Announcement'}</span><span className={'notification-priority priority-'+item.priority}>{item.priority}</span>{!read&&<span className="notification-new">NEW</span>}</div><h3>{item.title}</h3><p>{item.message}</p><div className="notification-card-bottom"><span>{item.published_at?new Date(item.published_at).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):''}</span>{!read?<button onClick={()=>void markRead(item.id)} disabled={marking===item.id}>{marking===item.id?'Saving…':'Mark as read'}</button>:<span className="notification-read-label">✓ Read</span>}</div></article>})}</div>}
    </section>
    <footer className="notifications-footer"><a href="/">Knowmint</a><span>Learn · Discover · Grow</span><a href="/student-hub">Open Student Hub ↗</a></footer>
  </main>
}
