import { useEffect, useMemo, useState } from 'react'
import { useAuth } from './lib/AuthContext'
import { supabase } from './lib/supabase'

type Opportunity = {
  id: string
  type: string
  title: string
  provider: string
  summary: string
  level: string
  deadline: string
  deadlineSort: string
  status: string
  url: string
  note: string
}

type StudentProfile = {
  studyLevel: string
  year: string
  field: string
  institution: string
  interests: string
}

type TrackedApplication = {
  opportunityId: string
  status: string
  nextStep: string
  updatedAt: string
}

type ApplicationRow = {
  opportunity_id: string | null
  status: string
  next_step: string
  updated_at: string
}

const emptyProfile: StudentProfile = {
  studyLevel: 'Undergraduate',
  year: '100 level',
  field: '',
  institution: '',
  interests: 'Scholarships, internships and digital skills',
}

const stages = ['Interested', 'Preparing', 'Submitted', 'Interview / assessment', 'Outcome received']

const challenges = [
  { id: 'cv-refresh', title: 'Build your first professional CV', category: 'CAREER READINESS', time: '60–90 minutes', task: 'Create a one-page CV with your education, relevant skills, projects, volunteering and contact details. Be honest about your experience.', outcome: 'A clean CV saved as a PDF.' },
  { id: 'excel-tracker', title: 'Create a useful spreadsheet', category: 'DIGITAL SKILLS', time: '45–60 minutes', task: 'Build a student expense tracker with categories, dates, amounts and a total. Use fictional data and practise SUM and simple sorting.', outcome: 'A working spreadsheet with at least 10 sample entries.' },
  { id: 'research-check', title: 'Verify an opportunity before applying', category: 'OPPORTUNITY LITERACY', time: '30–45 minutes', task: 'Choose a scholarship or internship from an official provider. Identify its eligibility rules, required documents, deadline and official application page.', outcome: 'A one-page opportunity verification checklist.' },
  { id: 'portfolio-project', title: 'Publish one small portfolio project', category: 'PRACTICAL EXPERIENCE', time: '2–3 hours', task: 'Create a small project that demonstrates a skill: a design sample, short research brief, simple webpage, spreadsheet or presentation.', outcome: 'A finished project with a short explanation of the problem and what you learned.' },
]

function readStored<T extends object>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key)
    return value ? { ...fallback, ...JSON.parse(value) } : fallback
  } catch {
    return fallback
  }
}

function readArray<T>(key: string): T[] {
  try {
    const value = window.localStorage.getItem(key)
    const parsed = value ? JSON.parse(value) : []
    return Array.isArray(parsed) ? parsed as T[] : []
  } catch {
    return []
  }
}

export default function StudentSuccessHub({ opportunities }: { opportunities: Opportunity[] }) {
  const { user } = useAuth()
  const userId = user?.id ?? ''
  const [profile, setProfile] = useState<StudentProfile>(() => readStored('knowmint-hub-profile-v1', emptyProfile))
  const [profileSaved, setProfileSaved] = useState(false)
  const [tracked, setTracked] = useState<TrackedApplication[]>(() => readArray<TrackedApplication>('knowmint-hub-tracker-v1'))
  const [completed, setCompleted] = useState<string[]>(() => readArray<string>('knowmint-hub-challenges-v1'))
  const [activeTab, setActiveTab] = useState('matches')
  const [challengeNotes, setChallengeNotes] = useState<Record<string, string>>(() => readStored('knowmint-hub-challenge-notes-v1', {} as Record<string, string>))
  const [cloudReady, setCloudReady] = useState(false)
  const [cloudStatus, setCloudStatus] = useState('Your progress is saved in this browser on this device.')

  useEffect(() => { window.localStorage.setItem('knowmint-hub-tracker-v1', JSON.stringify(tracked)) }, [tracked])
  useEffect(() => { window.localStorage.setItem('knowmint-hub-challenges-v1', JSON.stringify(completed)) }, [completed])
  useEffect(() => { window.localStorage.setItem('knowmint-hub-challenge-notes-v1', JSON.stringify(challengeNotes)) }, [challengeNotes])

  useEffect(() => {
    if (!user) {
      setCloudReady(false)
      setCloudStatus('Sign in to sync your student progress across devices.')
      return
    }

    let cancelled = false
    async function loadStudentWorkspace() {
      setCloudReady(false)
      setCloudStatus('Connecting your student workspace…')
      try {
        const [profileResult, applicationsResult, challengesResult] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
          supabase.from('applications').select('opportunity_id,status,next_step,updated_at').eq('user_id', userId),
          supabase.from('challenge_progress').select('challenge_id,completed,notes').eq('user_id', userId),
        ])
        if (profileResult.error) throw profileResult.error
        if (applicationsResult.error) throw applicationsResult.error
        if (challengesResult.error) throw challengesResult.error
        if (cancelled) return

        const savedLocalProfile = window.localStorage.getItem('knowmint-hub-profile-v1')
        const localProfile = readStored('knowmint-hub-profile-v1', emptyProfile)
        const remoteProfile = profileResult.data
        if (remoteProfile) {
          const remoteHasDetails = Boolean(remoteProfile.course_or_field || remoteProfile.institution || remoteProfile.full_name)
          if (savedLocalProfile && !remoteHasDetails) {
            await supabase.from('profiles').update({
              study_level: localProfile.studyLevel,
              study_year: localProfile.year,
              course_or_field: localProfile.field,
              institution: localProfile.institution,
              interests: localProfile.interests,
            }).eq('id', userId)
            setProfile(localProfile)
          } else {
            setProfile({
              studyLevel: remoteProfile.study_level || localProfile.studyLevel || 'Undergraduate',
              year: remoteProfile.study_year || localProfile.year || '100 level',
              field: remoteProfile.course_or_field || localProfile.field || '',
              institution: remoteProfile.institution || localProfile.institution || '',
              interests: remoteProfile.interests || localProfile.interests || emptyProfile.interests,
            })
          }
        }

        if (applicationsResult.data?.length) {
          const remoteTracked = (applicationsResult.data as ApplicationRow[]).filter(row => row.opportunity_id).map(row => ({
            opportunityId: row.opportunity_id as string,
            status: row.status,
            nextStep: row.next_step || '',
            updatedAt: row.updated_at || new Date().toISOString(),
          }))
          const remoteIds = new Set(remoteTracked.map(item => item.opportunityId))
          const localOnly = readArray<TrackedApplication>('knowmint-hub-tracker-v1').filter(item => !remoteIds.has(item.opportunityId))
          setTracked([...remoteTracked, ...localOnly])
        } else {
          const localApplications = readArray<TrackedApplication>('knowmint-hub-tracker-v1')
          const imports = localApplications.map(item => {
            const opportunity = opportunities.find(entry => entry.id === item.opportunityId)
            return opportunity ? {
              user_id: userId,
              opportunity_id: item.opportunityId,
              opportunity_title: opportunity.title,
              provider: opportunity.provider,
              opportunity_url: opportunity.url,
              opportunity_type: opportunity.type,
              deadline: /^\d{4}-\d{2}-\d{2}$/.test(opportunity.deadlineSort) ? opportunity.deadlineSort : null,
              status: item.status,
              next_step: item.nextStep,
              updated_at: item.updatedAt,
            } : null
          }).filter((row): row is NonNullable<typeof row> => row !== null)
          if (imports.length) {
            const { error } = await supabase.from('applications').upsert(imports, { onConflict: 'user_id,opportunity_id' })
            if (error) throw error
          }
        }

        if (challengesResult.data?.length) {
          const localCompleted = readArray<string>('knowmint-hub-challenges-v1')
          const remoteCompleted = challengesResult.data.filter(row => row.completed).map(row => row.challenge_id)
          setCompleted([...new Set([...remoteCompleted, ...localCompleted])])
          const localNotes = readStored('knowmint-hub-challenge-notes-v1', {} as Record<string, string>)
          const remoteNotes = Object.fromEntries(challengesResult.data.map(row => [row.challenge_id, row.notes || '']))
          setChallengeNotes({ ...localNotes, ...Object.fromEntries(Object.entries(remoteNotes).filter(([, value]) => Boolean(value))) as Record<string, string> })
        } else {
          const localCompleted = readArray<string>('knowmint-hub-challenges-v1')
          const localNotes = readStored('knowmint-hub-challenge-notes-v1', {} as Record<string, string>)
          const challengeIds = new Set([...localCompleted, ...Object.keys(localNotes).filter(key => localNotes[key])])
          const imports = [...challengeIds].map(challengeId => ({
            user_id: userId,
            challenge_id: challengeId,
            completed: localCompleted.includes(challengeId),
            notes: localNotes[challengeId] || '',
          }))
          if (imports.length) {
            const { error } = await supabase.from('challenge_progress').upsert(imports, { onConflict: 'user_id,challenge_id' })
            if (error) throw error
          }
        }

        if (!cancelled) {
          setCloudReady(true)
          setCloudStatus('Your student workspace is connected and syncing online.')
        }
      } catch (error) {
        console.error('Student workspace sync failed:', error)
        if (!cancelled) setCloudStatus('We could not connect your cloud workspace. Your existing browser data is still preserved.')
      }
    }

    void loadStudentWorkspace()
    return () => { cancelled = true }
  }, [user?.id])

  useEffect(() => {
    if (!user || !cloudReady || !tracked.length) return
    const records = tracked.map(item => {
      const opportunity = opportunities.find(entry => entry.id === item.opportunityId)
      return opportunity ? {
        user_id: userId,
        opportunity_id: item.opportunityId,
        opportunity_title: opportunity.title,
        provider: opportunity.provider,
        opportunity_url: opportunity.url,
        opportunity_type: opportunity.type,
        deadline: /^\d{4}-\d{2}-\d{2}$/.test(opportunity.deadlineSort) ? opportunity.deadlineSort : null,
        status: item.status,
        next_step: item.nextStep,
        updated_at: item.updatedAt,
      } : null
    }).filter((record): record is NonNullable<typeof record> => record !== null)
    if (records.length) void supabase.from('applications').upsert(records, { onConflict: 'user_id,opportunity_id' }).then(({ error }) => {
      if (error) { console.error('Application sync failed:', error); setCloudStatus('Some application changes could not sync. Please refresh and try again.') }
    })
  }, [tracked, user?.id, cloudReady, opportunities])

  useEffect(() => {
    if (!user || !cloudReady) return
    const records = challenges.map(challenge => ({
      user_id: userId,
      challenge_id: challenge.id,
      completed: completed.includes(challenge.id),
      notes: challengeNotes[challenge.id] || '',
    }))
    void supabase.from('challenge_progress').upsert(records, { onConflict: 'user_id,challenge_id' }).then(({ error }) => {
      if (error) { console.error('Challenge progress sync failed:', error); setCloudStatus('Some challenge changes could not sync. Please refresh and try again.') }
    })
  }, [completed, challengeNotes, user?.id, cloudReady])

  const matchedOpportunities = useMemo(() => opportunities.filter(item => {
    if (profile.studyLevel === 'Postgraduate') return /postgraduate|master|phd|doctoral/i.test(item.level)
    if (!/undergraduate|100l|200l/i.test(item.level)) return false
    const yearNumber = Number.parseInt(profile.year, 10)
    const yearRange = item.level.match(/(\d{3})L\D+(\d{3})L/i)
    if (yearRange && yearNumber && (yearNumber < Number(yearRange[1]) || yearNumber > Number(yearRange[2]))) return false
    if (yearNumber === 100 && /not for fresh students/i.test(item.level)) return false
    return true
  }), [opportunities, profile.studyLevel, profile.year])

  const trackedIds = new Set(tracked.map(item => item.opportunityId))
  const completedCount = completed.length

  function updateProfile<K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) {
    setProfile(current => ({ ...current, [key]: value }))
    setProfileSaved(false)
  }

  function trackOpportunity(id: string) {
    if (trackedIds.has(id)) {
      setActiveTab('tracker')
      return
    }
    setTracked(current => [...current, { opportunityId: id, status: 'Interested', nextStep: 'Read the official eligibility requirements', updatedAt: new Date().toISOString() }])
    if (user?.id) {
      const opportunity = opportunities.find(item => item.id === id)
      void supabase.from('student_activity_events').insert({ user_id: user.id, event_type: 'application_tracked', item_type: 'application', item_id: id, item_title: opportunity?.title || id })
    }
    setActiveTab('tracker')
  }

  function updateApplication(id: string, key: 'status' | 'nextStep', value: string) {
    setTracked(current => current.map(item => item.opportunityId === id ? { ...item, [key]: value, updatedAt: new Date().toISOString() } : item))
    if (user?.id && key === 'status') {
      const opportunity = opportunities.find(item => item.id === id)
      void supabase.from('student_activity_events').insert({ user_id: user.id, event_type: 'application_stage_updated', item_type: 'application', item_id: id, item_title: opportunity?.title || id })
    }
  }

  function removeTracked(id: string) {
    setTracked(current => current.filter(item => item.opportunityId !== id))
    if (user && cloudReady) void supabase.from('applications').delete().eq('user_id', userId).eq('opportunity_id', id)
  }

  async function saveProfile() {
    window.localStorage.setItem('knowmint-hub-profile-v1', JSON.stringify(profile))
    if (user && cloudReady) {
      const { error } = await supabase.from('profiles').update({
        study_level: profile.studyLevel,
        study_year: profile.year,
        course_or_field: profile.field,
        institution: profile.institution,
        interests: profile.interests,
        updated_at: new Date().toISOString(),
      }).eq('id', userId)
      if (error) { setCloudStatus('Your profile could not sync. Please try saving again.'); setProfileSaved(false); return }
      setCloudStatus('Your profile is saved to your Knowmint account.')
    }
    setProfileSaved(true)
  }

  function toggleChallenge(id: string) {
    const isCompleted = completed.includes(id)
    setCompleted(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
    if (!isCompleted && user?.id) {
      const challenge = challenges.find(item => item.id === id)
      void supabase.from('student_activity_events').insert({ user_id: user.id, event_type: 'challenge_completed', item_type: 'challenge', item_id: id, item_title: challenge?.title || id })
    }
  }

  const selectedTracked = tracked.map(item => ({ ...item, opportunity: opportunities.find(opportunity => opportunity.id === item.opportunityId) })).filter(item => item.opportunity)

  return (
    <section className="hub-page">
      <div className="hub-hero">
        <div className="hub-hero-copy">
          <div className="eyebrow light"><span /> THE KNOWMINT STUDENT SUCCESS HUB</div>
          <h1>Your next opportunity<br /><em>starts with a plan.</em></h1>
          <p>Find opportunities that fit your goals, prepare stronger applications, build practical skills and keep track of your progress — all in one place.</p>
          <a className="hub-primary-button" href="#hub-workspace">Open my student dashboard <span>↓</span></a>
        </div>
        <div className="hub-stat-panel">
          <div><strong>{matchedOpportunities.length}</strong><span>potential opportunity matches</span></div>
          <div><strong>{tracked.length}</strong><span>opportunities you're tracking</span></div>
          <div><strong>{completedCount}/{challenges.length}</strong><span>skill challenges completed</span></div>
        </div>
      </div>

      <div className="hub-page-inner" id="hub-workspace">
        <div className="hub-sync-banner"><span>{cloudStatus}</span>{!user && <a href="/account">Sign in or create a free account ↗</a>}</div>
        <div className="hub-tabs" role="tablist" aria-label="Student success hub sections">
          <button className={activeTab === 'matches' ? 'active' : ''} onClick={() => setActiveTab('matches')}>Opportunity match</button>
          <button className={activeTab === 'tracker' ? 'active' : ''} onClick={() => setActiveTab('tracker')}>Application tracker <span>{tracked.length}</span></button>
          <button className={activeTab === 'challenges' ? 'active' : ''} onClick={() => setActiveTab('challenges')}>Skill challenges</button>
          <button className={activeTab === 'community' ? 'active' : ''} onClick={() => setActiveTab('community')}>Stories & community</button>
        </div>

        {activeTab === 'matches' && <div className="hub-content">
          <div className="hub-section-heading">
            <div><div className="eyebrow"><span /> PERSONALISE YOUR DISCOVERY</div><h2>Tell us a little<br /><em>about your goals.</em></h2></div>
            <p>Study level and year filter the current listings. Your course, institution and interests help you organise your goals, but are not yet used as eligibility filters. A match is a starting point, not a guarantee of eligibility or selection.</p>
          </div>
          <div className="hub-profile-layout">
            <form className="hub-profile-form" onSubmit={event => { event.preventDefault(); void saveProfile() }}>
              <label>Study level
                <select value={profile.studyLevel} onChange={event => updateProfile('studyLevel', event.target.value)}>
                  <option>Undergraduate</option><option>Postgraduate</option>
                </select>
              </label>
              <label>Current year
                <select value={profile.year} onChange={event => updateProfile('year', event.target.value)}>
                  <option>100 level</option><option>200 level</option><option>300 level</option><option>400 level</option><option>500 level or above</option><option>Graduate</option>
                </select>
              </label>
              <label>Course or field of study
                <input value={profile.field} onChange={event => updateProfile('field', event.target.value)} placeholder="e.g. Information Management" />
              </label>
              <label>Institution
                <input value={profile.institution} onChange={event => updateProfile('institution', event.target.value)} placeholder="Your university or institution" />
              </label>
              <label>What are you interested in?
                <input value={profile.interests} onChange={event => updateProfile('interests', event.target.value)} placeholder="Scholarships, internships, technology..." />
              </label>
              <button className="hub-save-button" type="submit">{profileSaved ? 'Profile saved ✓' : 'Save my profile'}</button>
              <small>Your profile is saved to your Knowmint account when signed in. Without an account, it stays in this browser on this device.</small>
            </form>
            <div className="hub-match-panel">
              <div className="hub-match-panel-top"><span>YOUR CURRENT DISCOVERY</span><b>{matchedOpportunities.length} POTENTIAL MATCHES</b></div>
              <h3>Opportunities to explore</h3>
              <p>Based on your selected study level. Check every official requirement before applying.</p>
              {matchedOpportunities.length ? matchedOpportunities.map(item => <article className="hub-match-card" key={item.id}>
                <div className="hub-match-card-meta"><span>{item.type}</span><span className={item.status === 'Closing soon' ? 'closing' : ''}>{item.status}</span></div>
                <h4>{item.title}</h4><p className="hub-provider">{item.provider}</p><p>{item.summary}</p>
                <div className="hub-match-facts"><span><b>STUDY LEVEL</b>{item.level}</span><span><b>DEADLINE</b>{item.deadline}</span></div>
                <div className="hub-match-actions">
                  <a href={item.url} target="_blank" rel="noreferrer">Official source ↗</a>
                  <button onClick={() => trackOpportunity(item.id)}>{trackedIds.has(item.id) ? 'View in tracker' : 'Track this opportunity +'}</button>
                </div>
                <details className="hub-eligibility"><summary>Read eligibility notes</summary><p>{item.note}</p></details>
              </article>) : <div className="hub-empty"><h3>No current matches for this study level</h3><p>Try changing your study level or check the full opportunities directory for other listings.</p><a href="/#opportunities">Browse all opportunities ↗</a></div>}
              <p className="hub-disclaimer">Knowmint displays potential matches based on the listing's stated study level. It does not yet verify your grades, age, nationality or other individual eligibility details.</p>
            </div>
          </div>
        </div>}

        {activeTab === 'tracker' && <div className="hub-content">
          <div className="hub-section-heading">
            <div><div className="eyebrow"><span /> KEEP MOVING FORWARD</div><h2>Your application<br /><em>tracker.</em></h2></div>
            <p>Save an opportunity, record what stage you're at and write down the next action. Your tracker syncs to your Knowmint account when you are signed in.</p>
          </div>
          {selectedTracked.length ? <div className="hub-tracker-list">{selectedTracked.map(item => <article className="hub-tracker-card" key={item.opportunityId}>
            <div className="hub-tracker-title"><div><span>{item.opportunity?.type}</span><h3>{item.opportunity?.title}</h3><p>{item.opportunity?.provider}</p></div><button onClick={() => removeTracked(item.opportunityId)} aria-label="Remove from tracker">Remove</button></div>
            <div className="hub-tracker-controls">
              <label>Application stage<select value={item.status} onChange={event => updateApplication(item.opportunityId, 'status', event.target.value)}>{stages.map(stage => <option key={stage}>{stage}</option>)}</select></label>
              <label>My next step<input value={item.nextStep} onChange={event => updateApplication(item.opportunityId, 'nextStep', event.target.value)} /></label>
            </div>
            <div className="hub-tracker-footer"><span>Last updated {new Date(item.updatedAt).toLocaleDateString()}</span><a href={item.opportunity?.url} target="_blank" rel="noreferrer">Open official source ↗</a></div>
          </article>)}</div> : <div className="hub-empty"><h3>Your tracker is ready when you are.</h3><p>Go to Opportunity Match, find a relevant listing and select “Track this opportunity”. It will appear here so you can manage your next steps.</p><button onClick={() => setActiveTab('matches')}>Find opportunities ↗</button></div>}
        </div>}

        {activeTab === 'challenges' && <div className="hub-content">
          <div className="hub-section-heading">
            <div><div className="eyebrow"><span /> LEARN BY DOING</div><h2>Small challenges.<br /><em>Real progress.</em></h2></div>
            <p>Choose a practical task, finish it and keep a note of what you created. These projects can become the first pieces of your portfolio.</p>
          </div>
          <div className="hub-challenge-grid">{challenges.map((challenge, index) => <article className="hub-challenge-card" key={challenge.id}>
            <div className="hub-challenge-top"><span>0{index + 1}</span><b>{challenge.category}</b></div>
            <h3>{challenge.title}</h3><p className="hub-challenge-time">{challenge.time}</p><p>{challenge.task}</p>
            <div className="hub-challenge-outcome"><b>YOUR FINISHED RESULT</b>{challenge.outcome}</div>
            <label className="hub-notes-label">What did you create or learn?
              <textarea value={challengeNotes[challenge.id] || ''} onChange={event => setChallengeNotes(current => ({ ...current, [challenge.id]: event.target.value }))} placeholder="Add a short note about your project..." />
            </label>
            <button className={completed.includes(challenge.id) ? 'hub-complete-button done' : 'hub-complete-button'} onClick={() => toggleChallenge(challenge.id)}>{completed.includes(challenge.id) ? 'Completed ✓ — mark incomplete' : 'Mark challenge complete'}</button>
          </article>)}</div>
          <p className="hub-local-note">When signed in, challenge progress and project notes sync to your Knowmint account. Without an account, they remain in this browser. They are not public portfolio entries.</p>
        </div>}

        {activeTab === 'community' && <div className="hub-content">
          <div className="hub-section-heading">
            <div><div className="eyebrow"><span /> STUDENTS LEARNING FROM STUDENTS</div><h2>Real journeys.<br /><em>Useful lessons.</em></h2></div>
            <p>Knowmint wants to make student experience visible: the decisions, setbacks, practical steps and lessons behind real progress.</p>
          </div>
          <div className="hub-community-grid">
            <article className="hub-community-card hub-community-feature">
              <span className="hub-community-icon">✦</span><div className="eyebrow">STUDENT SUCCESS STORIES</div>
              <h3>We want the honest story behind the achievement.</h3>
              <p>Tell us how you found a scholarship, secured an internship, learned a skill, started a project or recovered from an academic setback. Useful stories explain the steps, not just the final result.</p>
              <a href="mailto:hello@knowmint.com?subject=Knowmint%20Student%20Story&body=My%20story%3A%0A%0AWhat%20I%20was%20trying%20to%20achieve%3A%0A%0AThe%20steps%20I%20took%3A%0A%0AWhat%20worked%3A%0A%0AWhat%20I%20would%20do%20differently%3A%0A%0AResources%20or%20links%3A">Share your story by email ↗</a>
            </article>
            <article className="hub-community-card">
              <span className="hub-community-icon">↗</span><div className="eyebrow">PEER LEARNING</div>
              <h3>Learn from the process, not only the result.</h3>
              <p>We will review submitted stories before publishing. Names and identifying details will only be included with the contributor's permission. We will not publish unverified claims as fact.</p>
              <a href="/contact">Suggest a student resource ↗</a>
            </article>
            <article className="hub-community-card">
              <span className="hub-community-icon">＋</span><div className="eyebrow">BUILD WITH US</div>
              <h3>Help shape the student community.</h3>
              <p>Suggest a challenge, share a useful opportunity source or tell us what students at your institution need most.</p>
              <a href="mailto:hello@knowmint.com?subject=Knowmint%20Community%20Suggestion">Send a suggestion ↗</a>
            </article>
          </div>
          <div className="hub-community-note"><b>Transparency matters.</b> There are no fabricated testimonials or invented success stories on this page. Student submissions will be reviewed before appearing publicly. A public discussion forum is future development work. Student accounts support personal profiles, application tracking and skill progress.</div>
        </div>}
      </div>
    </section>
  )
}
