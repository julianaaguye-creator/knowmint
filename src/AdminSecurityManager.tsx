import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabase } from './lib/supabase'

type AdminAccount = {
  user_id: string
  email: string
  role: 'super_admin' | 'admin' | 'editor'
  created_at: string
  last_sign_in_at: string | null
}

type AuditEntry = {
  id: number
  actor_email: string
  target_email: string | null
  action: 'admin_granted' | 'role_changed' | 'admin_revoked'
  previous_role: string | null
  new_role: string | null
  created_at: string
}

export default function AdminSecurityManager() {
  const [admins, setAdmins] = useState<AdminAccount[]>([])
  const [activity, setActivity] = useState<AuditEntry[]>([])
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'admin' | 'editor'>('editor')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    const [adminResult, auditResult] = await Promise.all([
      supabase.rpc('list_admin_accounts'),
      supabase.rpc('list_admin_audit_logs'),
    ])
    if (adminResult.error) setError(adminResult.error.message)
    else setAdmins((adminResult.data || []) as AdminAccount[])
    if (auditResult.error) setError(current => current || auditResult.error.message)
    else setActivity((auditResult.data || []) as AuditEntry[])
    setLoading(false)
  }, [])

  useEffect(() => { void loadData() }, [loadData])

  async function grantAccess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const { error: grantError } = await supabase.rpc('grant_admin_access', {
      p_email: email.trim(),
      p_role: role,
    })
    if (grantError) setError(grantError.message)
    else {
      setNotice('Administrator access has been updated.')
      setEmail('')
      await loadData()
    }
    setSaving(false)
  }

  async function changeRole(account: AdminAccount, nextRole: 'admin' | 'editor') {
    if (account.role === 'super_admin') return
    setError('')
    setNotice('')
    const { error: updateError } = await supabase.rpc('grant_admin_access', {
      p_email: account.email,
      p_role: nextRole,
    })
    if (updateError) setError(updateError.message)
    else {
      setNotice('Administrator role updated.')
      await loadData()
    }
  }

  async function revokeAccess(account: AdminAccount) {
    if (!window.confirm(`Remove administrator access for ${account.email}? Their Knowmint student account will remain active.`)) return
    setError('')
    setNotice('')
    const { error: revokeError } = await supabase.rpc('revoke_admin_access', {
      p_user_id: account.user_id,
    })
    if (revokeError) setError(revokeError.message)
    else {
      setNotice('Administrator access revoked. The user account itself was not deleted.')
      await loadData()
    }
  }

  const superAdmins = admins.filter(account => account.role === 'super_admin').length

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
      <a className="admin-side-link" href="/admin/newsletter">✉ &nbsp; Newsletter</a>
      <div className="admin-side-label">PLATFORM</div>
      <a className="admin-side-link active" href="/admin/settings">⚙ &nbsp; Administration & security</a>
      <div className="admin-sidebar-bottom"><div className="admin-secure"><span>●</span> Secure administrator session</div><a href="/">← View public website</a></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-kicker">KNOWMINT / PLATFORM CONTROL</span><h2>Administration & security</h2></div><a className="admin-primary" href="/admin">← Command Centre</a></header>
      <section className="opp-admin-intro">
        <div><span className="admin-kicker">ACCESS GOVERNANCE</span><h1>Protect the<br /><em>Knowmint platform.</em></h1><p>Control who can enter the Command Centre, assign access levels and review administrator changes.</p></div>
        <div className="opp-admin-count"><b>{admins.length}</b><span>ADMIN ACCOUNTS</span></div>
      </section>
      <section className="security-summary">
        <article><span>SUPER ADMINISTRATORS</span><b>{superAdmins}</b><small>Full platform control</small></article>
        <article><span>ADMINISTRATORS</span><b>{admins.filter(item => item.role === 'admin').length}</b><small>Operational access</small></article>
        <article><span>EDITORS</span><b>{admins.filter(item => item.role === 'editor').length}</b><small>Content access level</small></article>
      </section>
      <section className="opp-admin-editor">
        <div className="opp-admin-section-title"><div><span className="admin-kicker">GRANT PLATFORM ACCESS</span><h2>Add an administrator</h2></div></div>
        <p className="security-help">The person must already have a Knowmint account. Enter the same email address they registered with. This grants Command Centre access; it does not create a new account.</p>
        <form onSubmit={grantAccess} className="security-grant-form">
          <label>Email address<input type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="person@example.com" /></label>
          <label>Access level<select value={role} onChange={event => setRole(event.target.value as 'admin' | 'editor')}><option value="editor">Editor — content management</option><option value="admin">Administrator — platform operations</option></select></label>
          <button className="admin-primary" type="submit" disabled={saving}>{saving ? 'Updating access…' : 'Grant access'}</button>
        </form>
        {error && <p className="opp-feedback error">{error}</p>}
        {notice && <p className="opp-feedback success">{notice}</p>}
      </section>
      <section className="opp-admin-list">
        <div className="opp-admin-section-title"><div><span className="admin-kicker">AUTHORISED PERSONNEL</span><h2>Administrator accounts <small>{admins.length}</small></h2></div><button className="opp-secondary" onClick={() => void loadData()}>↻ Refresh</button></div>
        {loading ? <p className="opp-empty">Loading administrator accounts…</p> : admins.length === 0 ? <p className="opp-empty">No administrator accounts found.</p> : <div className="security-admin-list">{admins.map(account => <article className="security-admin-card" key={account.user_id}>
          <div className="security-admin-identity"><span className="security-admin-avatar">{account.email.charAt(0).toUpperCase()}</span><div><b>{account.email}</b><small>Added {new Date(account.created_at).toLocaleDateString()}</small></div></div>
          <div className="security-admin-actions">
            <span className={'security-role '+account.role}>{account.role.replace('_',' ')}</span>
            {account.role !== 'super_admin' && <><select aria-label={`Change role for ${account.email}`} value={account.role} onChange={event => void changeRole(account, event.target.value as 'admin' | 'editor')}><option value="editor">Editor</option><option value="admin">Administrator</option></select><button className="security-revoke" onClick={() => void revokeAccess(account)}>Revoke access</button></>}
          </div>
          <small className="security-last-seen">Last sign-in: {account.last_sign_in_at ? new Date(account.last_sign_in_at).toLocaleString() : 'No sign-in recorded'}</small>
        </article>)}</div>}
      </section>
      <section className="opp-admin-list">
        <div className="opp-admin-section-title"><div><span className="admin-kicker">SECURITY HISTORY</span><h2>Recent administrator activity</h2></div></div>
        {loading ? <p className="opp-empty">Loading activity…</p> : activity.length === 0 ? <p className="opp-empty">No administrator changes have been recorded yet.</p> : <div className="security-audit-list">{activity.map(entry => <article key={entry.id}><div><b>{entry.action === 'admin_granted' ? 'Access granted' : entry.action === 'role_changed' ? 'Role changed' : 'Access revoked'}</b><p>{entry.actor_email} {entry.action === 'admin_granted' ? 'granted access to' : entry.action === 'role_changed' ? 'changed the role for' : 'revoked access for'} {entry.target_email || 'an account'}</p><small>{entry.previous_role ? entry.previous_role.replace('_',' ') : 'No previous role'}{entry.new_role ? ' → ' + entry.new_role.replace('_',' ') : ''}</small></div><time>{new Date(entry.created_at).toLocaleString()}</time></article>)}</div>}
      </section>
      <footer className="admin-footer"><span>KNOWMINT SECURITY CONTROL</span><span>Only the super administrator can manage platform access.</span></footer>
    </main>
  </div>
}
