import { useEffect, useState, type FormEvent } from 'react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import { useAuth } from './lib/AuthContext'

type Mode = 'login' | 'signup' | 'reset'

export default function AccountPage() {
  const { user, loading } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [institution, setInstitution] = useState('')
  const [course, setCourse] = useState('')
  const [studyYear, setStudyYear] = useState('100 level')
  const [studyLevel, setStudyLevel] = useState('Undergraduate')
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [recoveryMode, setRecoveryMode] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (!user) { setIsAdmin(false); return }
    let active = true
    supabase.rpc('is_admin').then(({ data }) => {
      if (active) setIsAdmin(data === true)
    })
    return () => { active = false }
  }, [user])

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(event => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('reset')
        setRecoveryMode(true)
        setMessage('Choose a new password for your Knowmint account.')
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setErrorMessage('')
    setBusy(true)

    try {
      if (!isSupabaseConfigured) {
        throw new Error('Knowmint accounts are being configured. Please try again shortly.')
      }

      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            emailRedirectTo: window.location.origin + '/account',
            data: {
              full_name: fullName.trim(),
              institution: institution.trim(),
              course_or_field: course.trim(),
              study_year: studyYear,
              study_level: studyLevel,
            },
          },
        })
        if (error) throw error
        if (data.session) {
          setMessage('Your account has been created. You are now signed in.')
        } else {
          setMessage('Account created. Check your email and click the confirmation link before signing in.')
        }
      } else if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        })
        if (error) throw error
        setMessage('You are signed in. Your student workspace is ready.')
      } else if (recoveryMode) {
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
        setRecoveryMode(false)
        setPassword('')
        setMessage('Your password has been updated. You can now sign in with the new password.')
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
          redirectTo: window.location.origin + '/account',
        })
        if (error) throw error
        setMessage('If an account exists for that email, a password reset link has been sent.')
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <section className="account-page"><div className="account-card"><p>Checking your account…</p></div></section>

  if (user) {
    const displayName = String(user.user_metadata?.full_name || 'Knowmint member')
    return (
      <section className="account-page">
        <div className="account-card account-signed-in">
          {isAdmin ? <>
            <div className="founder-account-mark">K<span>✦</span></div>
            <div className="founder-account-label">♛ &nbsp; KNOWMINT FOUNDER</div>
            <h1>Welcome,<br /><em>{displayName.split(' ')[0]}.</em></h1>
            <p>You are signed in as <strong>{user.email}</strong>.</p>
            <div className="founder-account-badge"><span>✦</span> SUPER ADMINISTRATOR <small>FULL PLATFORM ACCESS</small></div>
            <a className="button button-dark founder-account-button" href="/admin">Enter Command Centre ↗</a>
            <a className="founder-student-link" href="/student-hub">Open student experience ↗</a>
          </> : <>
            <div className="eyebrow"><span /> YOUR KNOWMINT ACCOUNT</div>
            <h1>Welcome<br /><em>back.</em></h1>
            <p>You are signed in as <strong>{user.email}</strong>.</p>
            <a className="button button-dark" href="/student-hub">Open my student hub ↗</a>
          </>}
          <button className="account-secondary" onClick={async () => { await supabase.auth.signOut(); window.location.href = '/' }}>Sign out</button>
        </div>
      </section>
    )
  }

  return (
    <section className="account-page">
      <div className="account-intro">
        <div className="eyebrow"><span /> YOUR NEXT CHAPTER STARTS HERE</div>
        <h1>A space for<br /><em>your progress.</em></h1>
        <p>Create a free Knowmint account to keep your student profile, application tracker and learning progress in sync across devices.</p>
        <div className="account-benefits"><span>✓ Save applications online</span><span>✓ Keep your student profile</span><span>✓ Continue your skill challenges</span></div>
      </div>
      <div className="account-card">
        {!isSupabaseConfigured && <div className="account-alert">Account services are not connected yet. Please check back shortly.</div>}
        <div className="account-mode-switch">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setMessage(''); setErrorMessage('') }}>Sign in</button>
          <button className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setMessage(''); setErrorMessage('') }}>Create account</button>
        </div>
        <h2>{mode === 'signup' ? 'Create your account' : mode === 'reset' ? 'Reset your password' : 'Welcome back'}</h2>
        <p className="account-card-subtitle">{mode === 'signup' ? 'A few details to get your student workspace ready.' : mode === 'reset' ? recoveryMode ? 'Choose a new password for your account.' : 'We will email you a secure reset link.' : 'Sign in to continue where you left off.'}</p>
        <form onSubmit={handleSubmit}>
          {mode === 'signup' && <>
            <label>Full name<input required autoComplete="name" value={fullName} onChange={event => setFullName(event.target.value)} placeholder="Your full name" /></label>
            <label>Study level<select value={studyLevel} onChange={event => setStudyLevel(event.target.value)}><option>Undergraduate</option><option>Postgraduate</option></select></label>
            <label>Current year<select value={studyYear} onChange={event => setStudyYear(event.target.value)}><option>100 level</option><option>200 level</option><option>300 level</option><option>400 level</option><option>500 level or above</option><option>Graduate</option></select></label>
            <label>Course or field<input value={course} onChange={event => setCourse(event.target.value)} placeholder="e.g. Information Management" /></label>
            <label>Institution<input value={institution} onChange={event => setInstitution(event.target.value)} placeholder="Your school or institution" /></label>
          </>}
          <label>Email address<input required type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" /></label>
          {(mode !== 'reset' || recoveryMode) && <label>{recoveryMode ? 'New password' : 'Password'}<input required type="password" minLength={8} autoComplete={mode === 'signup' || recoveryMode ? 'new-password' : 'current-password'} value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" /></label>}
          {mode === 'login' && <button type="button" className="account-forgot" onClick={() => { setMode('reset'); setMessage(''); setErrorMessage('') }}>Forgot password?</button>}
          {message && <p className="account-success" role="status">{message}</p>}
          {errorMessage && <p className="account-error" role="alert">{errorMessage}</p>}
          <button className="button button-dark account-submit" type="submit" disabled={busy || !isSupabaseConfigured}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create free account' : mode === 'reset' ? recoveryMode ? 'Update password' : 'Send reset link' : 'Sign in'}</button>
        </form>
        {mode === 'reset' && <button className="account-secondary" onClick={() => setMode('login')}>← Back to sign in</button>}
        <small>Creating an account is separate from the Knowmint newsletter. You will not be subscribed to marketing emails automatically.</small>
      </div>
    </section>
  )
}
