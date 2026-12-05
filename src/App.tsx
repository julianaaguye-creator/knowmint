import { useState, type FormEvent } from 'react'

const categories = [
  { icon: '✦', title: 'Scholarships', detail: 'Find funding for your next step.', tone: 'mint' },
  { icon: '▤', title: 'Education', detail: 'Learn smarter, at every level.', tone: 'lavender' },
  { icon: '⌘', title: 'Technology', detail: 'Understand the tools shaping tomorrow.', tone: 'blue' },
  { icon: '◷', title: 'Productivity', detail: 'Make your time and energy count.', tone: 'peach' },
  { icon: '⌁', title: 'Digital skills', detail: 'Build skills the world needs.', tone: 'yellow' },
  { icon: '₦', title: 'Student finance', detail: 'Make better money decisions.', tone: 'pink' },
]

const opportunities = [
  { id: 'totalenergies-undergraduate', type: 'Scholarship', title: 'NNPC Limited / TotalEnergies National Merit Scholarship', provider: 'NNPC Limited / TotalEnergies Upstream Nigeria', summary: 'Annual scholarship grant for eligible first-year and second-year full-time Nigerian undergraduates, in any course of study.', level: 'Undergraduate · 100L–200L', deadline: '7 December 2026', deadlineSort: '2026-12-07', status: 'Closing soon', url: 'https://csr-ngscholarship.totalenergies.com/scholarships/nmss', note: 'Eligibility: Nigerian, full-time student at an NUC-accredited university; UTME score of at least 200. 200L applicants need a CGPA of at least 2.5/5.0. 300L+ and current recipients of similar oil-and-gas awards are not eligible. Applications are free. The official portal confirms an annual grant but does not state the ₦250,000 amount.' },
  { id: 'femi-bewaji', type: 'Scholarship', title: 'Femi Bewaji Foundation Undergraduate Scholarship', provider: 'Femi Bewaji Foundation', summary: 'Tuition and compulsory-fee support for eligible Nigerian undergraduates at public universities, with an internship opportunity.', level: 'Undergraduate · Not for fresh students', deadline: '8 January 2027', deadlineSort: '2027-01-08', status: 'Open', url: 'https://www.femibewajifoundation.org/programs/undergraduate', note: 'Applicants must be aged 15–24, have completed at least one academic session, meet the CGPA threshold and demonstrate financial need.' },
  { id: 'totalenergies-international', type: 'Scholarship', title: 'NNPC Limited / TotalEnergies International Scholarship', provider: 'NNPC Limited / TotalEnergies', summary: 'Full-board scholarship opportunity for young Nigerian graduates pursuing a master’s degree in France.', level: 'Postgraduate · Master’s', deadline: '31 January 2027', deadlineSort: '2027-01-31', status: 'Open', url: 'https://csr-ngscholarship.totalenergies.com/scholarships/', note: 'Check the official portal for the full programme requirements and application instructions.' },
]


const articles = [
  { id: 'scholarship-ready', category: 'SCHOLARSHIP GUIDE', readTime: '5 MIN READ', title: 'How to prepare a strong scholarship application', excerpt: 'A practical starting point for finding suitable scholarships, organising your documents and submitting carefully.', sections: [
    { heading: 'Start with scholarships that fit you', body: 'Do not apply simply because a scholarship is available. Read the eligibility rules first. Check the country, course, study level, academic results, age limits and any financial-need conditions. A good match is more valuable than sending many unsuitable applications.' },
    { heading: 'Create a simple application folder', body: 'Keep clear digital copies of documents commonly requested, such as your admission letter, student identification, academic records, identification document and a recent photograph. Requirements differ, so only submit what the provider asks for. Use clear file names and check that scans are readable.' },
    { heading: 'Write a focused personal statement', body: 'Explain what you are studying, what you hope to achieve and why the scholarship matters. Use specific examples from your education, responsibilities, projects or community involvement. Be honest, avoid copied statements and follow the word limit.' },
    { heading: 'Check everything before submitting', body: 'Review the application for spelling mistakes, missing fields and incorrect contact details. Submit before the deadline rather than waiting until the final hours. Save the confirmation email or application reference if one is provided.' },
    { heading: 'Protect yourself from scholarship scams', body: 'Use the provider’s official website to confirm the opportunity. Be cautious if someone demands a payment to guarantee selection, asks for your password or pressures you to send sensitive information through an unofficial channel. A listing on Knowmint is a starting point; the provider’s instructions are final.' }
  ]},
  { id: 'digital-skills-start', category: 'DIGITAL SKILLS', readTime: '4 MIN READ', title: 'Five digital skills students can start learning for free', excerpt: 'Build useful abilities with a computer or phone, a steady routine and free learning resources.', sections: [
    { heading: '1. Spreadsheets and data basics', body: 'Learn how to organise information in rows and columns, use simple formulas, sort data and create charts. These skills are useful for school projects, budgets, research and many workplaces.' },
    { heading: '2. Clear writing and communication', body: 'Practise writing professional emails, short reports and clear explanations. Learn to structure a message, check grammar and adapt your tone to the person receiving it.' },
    { heading: '3. Research and information literacy', body: 'Learn to find reliable sources, compare claims, check publication dates and identify the original source of information. This is especially important when researching scholarships, health information or academic topics.' },
    { heading: '4. Design fundamentals', body: 'Try creating simple presentations, posters and social graphics. Focus on readable typography, spacing, contrast and a clear message before learning complex design techniques.' },
    { heading: '5. AI literacy', body: 'Learn how to ask clear questions of AI tools, verify their answers and protect personal information. Treat AI as an assistant for brainstorming and learning, not as a replacement for your own judgement.' },
    { heading: 'Make learning consistent', body: 'Choose one skill and practise for 20 to 30 minutes on most days. Complete a small project, such as a personal budget spreadsheet or a one-page presentation, so you have something concrete to show.' }
  ]},
  { id: 'student-budget', category: 'STUDENT FINANCE', readTime: '4 MIN READ', title: 'A simple way to manage money as a student', excerpt: 'A realistic budgeting routine to help you understand what comes in, what goes out and what needs attention.', sections: [
    { heading: 'Know what money you have', body: 'List the money you expect to receive, such as allowances, income from work or support for school expenses. Do not budget money that has not been confirmed.' },
    { heading: 'Separate needs from wants', body: 'Start with essential costs: food, transport, accommodation, data, school materials and other commitments. Then decide what is available for optional spending. The aim is not to remove every enjoyment; it is to make spending intentional.' },
    { heading: 'Track small expenses', body: 'For two weeks, write down every expense, even small purchases. A notes app or spreadsheet is enough. Reviewing the list can reveal patterns that are easy to miss when spending from memory.' },
    { heading: 'Plan for irregular costs', body: 'Some expenses do not happen every week, such as textbooks, project materials, exam fees or travel. Estimate them early and set aside a little at a time when possible.' },
    { heading: 'Build a small buffer', body: 'If your income allows it, keep a modest amount separate for unexpected needs. Start small and avoid borrowing simply to maintain a savings target. Your budget should reflect your actual circumstances.' }
  ]}
]

function Arrow() {
  return <span aria-hidden="true">↗</span>
}

export default function App() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [opportunitySearch, setOpportunitySearch] = useState('')
  const [opportunityType, setOpportunityType] = useState('All')
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(null)
  const selectedOpportunity = opportunities.find(item => item.id === selectedOpportunityId)
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null)
  const selectedArticle = articles.find(item => item.id === selectedArticleId)

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (email.trim()) setSubscribed(true)
  }

  return (
    <div className="site-shell">
      <div className="announcement"><span className="announcement-dot" /> A clearer path to what’s next. <a href="#explore">Explore Knowmint <Arrow /></a></div>
      <header className="header">
        <a className="brand" href="#" aria-label="Knowmint home">
          <span className="brand-mark"><span>K</span><i>✦</i></span>
          <span className="brand-name">knowmint<span>.</span></span>
        </a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? '✕' : '☰'}</button>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          <a href="#explore" onClick={() => setMenuOpen(false)}>Explore</a>
          <a href="#opportunities" onClick={() => setMenuOpen(false)}>Opportunities</a>
          <a href="#knowledge" onClick={() => setMenuOpen(false)}>Knowledge</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
        </nav>
        <a className="header-cta" href="#newsletter">Stay in the loop <Arrow /></a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span /> YOUR NEXT CHAPTER STARTS HERE</div>
            <h1>Make your curiosity<br />go <span>further.</span></h1>
            <p className="hero-lede">A world of knowledge, opportunities and practical resources — thoughtfully brought together to help you move forward.</p>
            <div className="hero-actions">
              <a className="button button-dark" href="#explore">Explore Knowmint <Arrow /></a>
              <a className="text-link" href="#about">Get to know us <span>→</span></a>
            </div>
            <div className="hero-note"><div className="avatar-stack"><span>✦</span><span>↗</span><span>＋</span></div><p>For curious minds and ambitious students.</p></div>
          </div>
          <div className="hero-art" aria-label="Illustration of a book and growing ideas">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <div className="art-spark spark-one">✦</div><div className="art-spark spark-two">✧</div>
            <div className="art-card card-back"><span>IDEAS</span><b>↗</b></div>
            <div className="art-book"><div className="book-page page-left"><span>KNOW</span><i /></div><div className="book-page page-right"><strong>YOUR<br />POTENTIAL</strong><small>is limitless.</small><i /></div></div>
            <div className="art-pill">LEARN <span>·</span> DISCOVER <span>·</span> GROW</div>
            <div className="art-sticker">A little<br />curiosity<br /><b>goes far.</b></div>
          </div>
          <div className="hero-bottom"><span>01 / A SPACE TO GROW</span><span>SCROLL TO DISCOVER ↓</span></div>
        </section>

        <section className="intro-strip" id="about">
          <p>THE WORLD IS FULL OF POSSIBILITIES.</p>
          <h2>Finding your way through them<br /><em>shouldn’t feel overwhelming.</em></h2>
          <span className="intro-spark">✳</span>
        </section>

        <section className="section explore-section" id="explore">
          <div className="section-heading">
            <div><div className="eyebrow"><span /> THE KNOWMINT UNIVERSE</div><h2>Find what moves<br /><em>you forward.</em></h2></div>
            <p>From the classroom to your career and everything in between, start with what interests you.</p>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => <a className="category-card" href="#resources" key={category.title}>
              <div className={'category-icon ' + category.tone}>{category.icon}</div>
              <span className="category-number">0{index + 1}</span>
              <h3>{category.title}</h3><p>{category.detail}</p><span className="category-arrow">↗</span>
            </a>)}
          </div>
        </section>

        <section className="opportunity-section" id="opportunities">
          <div className="section opportunity-inner">
            <div className="section-heading opportunity-heading">
              <div><div className="eyebrow light"><span /> OPEN A NEW DOOR</div><h2>Good things happen<br />when you <em>look closer.</em></h2></div>
              <p>Ideas, guides and opportunities worth knowing about. Your next discovery might be right here.</p>
            </div>
            <div className="directory-intro">
              <p>Explore opportunities selected for Nigerian students, including international programmes open to Nigerians.</p>
              <span>Listings are checked against the provider’s published information. Always read the official requirements before applying.</span>
            </div>
            {selectedOpportunity ? <div className="opportunity-detail">
              <button className="detail-back" onClick={() => setSelectedOpportunityId(null)}>← Back to all opportunities</button>
              <div className="detail-heading"><span className="directory-type">{selectedOpportunity.type}</span><span className={selectedOpportunity.status === 'Closing soon' ? 'directory-status closing' : 'directory-status'}>{selectedOpportunity.status}</span></div>
              <h3>{selectedOpportunity.title}</h3><p className="detail-provider">{selectedOpportunity.provider}</p>
              <p className="detail-lede">{selectedOpportunity.summary}</p>
              <div className="detail-facts"><div><b>STUDY LEVEL</b>{selectedOpportunity.level}</div><div><b>APPLICATION DEADLINE</b>{selectedOpportunity.deadline}</div><div><b>APPLICATION FEE</b>{selectedOpportunity.id === 'totalenergies-undergraduate' ? 'Free' : 'Check official instructions'}</div></div>
              <div className="detail-content-grid">
                <div className="detail-main">
                  <section><h4>About this opportunity</h4><p>{selectedOpportunity.id === 'totalenergies-undergraduate' ? 'The NNPC Limited / TotalEnergies National Merit Scholarship supports eligible Nigerian undergraduates studying full-time at recognised Nigerian universities. It is intended for qualified students in their first or second year.' : selectedOpportunity.summary}</p></section>
                  <section><h4>Who can apply?</h4>{selectedOpportunity.id === 'totalenergies-undergraduate' ? <ul><li>Must be a Nigerian citizen.</li><li>Must be a full-time undergraduate at an NUC-accredited university.</li><li>Must be in 100 level or 200 level and meet the academic requirements.</li><li>Applicants in 300 level and above are not eligible.</li><li>Current recipients of a similar oil-and-gas industry scholarship are not eligible.</li></ul> : <p>{selectedOpportunity.note}</p>}</section>
                  {selectedOpportunity.id === 'totalenergies-undergraduate' && <section><h4>Academic requirements</h4><ul><li>100-level applicants: UTME score of at least 200.</li><li>200-level applicants: minimum CGPA of 2.5 on a 5.0 scale.</li></ul></section>}
                  <section><h4>Benefits and funding</h4><p>{selectedOpportunity.id === 'totalenergies-undergraduate' ? 'The official portal describes the award as an annual grant. The ₦250,000 amount circulating in some announcements is not confirmed on the official portal, so we are not presenting it as verified.' : 'Please consult the provider’s official programme information for the confirmed award value and coverage.'}</p></section>
                  <section><h4>How to apply</h4><ol><li>Read the eligibility conditions carefully.</li><li>Prepare the information and documents requested by the provider.</li><li>Open the official application portal using the button below.</li><li>Complete the application and submit it according to the provider’s instructions.</li></ol></section>
                </div>
                <aside className="detail-sidebar"><h4>Important information</h4><p><b>Deadline</b><br />{selectedOpportunity.deadline}</p><p><b>Provider</b><br />{selectedOpportunity.provider}</p><p><b>Official source</b><br />{selectedOpportunity.id === 'totalenergies-undergraduate' ? 'NNPC Limited / TotalEnergies scholarship portal' : 'Provider website'}</p><p className="detail-disclaimer">Knowmint summarises opportunity information to help students. Always confirm current requirements and submission instructions on the official website.</p><a className="detail-apply" href={selectedOpportunity.url} target="_blank" rel="noreferrer">Go to official application <Arrow /></a></aside>
              </div>
            </div> : <>
              <div className="directory-controls">
                <label className="directory-search"><span>⌕</span><input value={opportunitySearch} onChange={event => setOpportunitySearch(event.target.value)} placeholder="Search scholarships, providers or study levels…" aria-label="Search opportunities" /></label>
                <div className="directory-filters" aria-label="Filter opportunity type">
                  {['All', 'Scholarship', 'Bursary', 'Internship', 'Grant', 'Competition'].map(type => <button key={type} className={opportunityType === type ? 'filter-chip active' : 'filter-chip'} onClick={() => setOpportunityType(type)}>{type}</button>)}
                </div>
              </div>
              <div className="directory-results">
                {opportunities.filter(item => (opportunityType === 'All' || item.type === opportunityType) && (item.title + ' ' + item.provider + ' ' + item.level + ' ' + item.summary).toLowerCase().includes(opportunitySearch.toLowerCase())).map(item => <article className="directory-card" key={item.id}>
                  <div className="directory-card-top"><span className="directory-type">{item.type}</span><span className={item.status === 'Closing soon' ? 'directory-status closing' : 'directory-status'}>{item.status}</span></div>
                  <h3>{item.title}</h3><p className="directory-provider">{item.provider}</p><p className="directory-summary">{item.summary}</p>
                  <div className="directory-meta"><span><b>LEVEL</b>{item.level}</span><span><b>DEADLINE</b>{item.deadline}</span></div>
                  <p className="directory-note">{item.note}</p>
                  <button className="directory-apply" onClick={() => { setSelectedOpportunityId(item.id); window.scrollTo({ top: document.getElementById('opportunities')?.offsetTop ?? 0, behavior: 'smooth' }) }}>Read full details <Arrow /></button>
                </article>)}
                {opportunities.filter(item => (opportunityType === 'All' || item.type === opportunityType) && (item.title + ' ' + item.provider + ' ' + item.level + ' ' + item.summary).toLowerCase().includes(opportunitySearch.toLowerCase())).length === 0 && <p className="directory-empty">No opportunities match that search. Try another keyword or filter.</p>}
              </div>
            </>}
            <p className="coming-note">Knowmint is growing its directory. More verified opportunities will be added.</p>
          </div>
        </section>


        <section className="section knowledge-section" id="knowledge">
          <div className="section-heading">
            <div><div className="eyebrow"><span /> THE KNOWMINT LIBRARY</div><h2>Knowledge worth<br /><em>taking with you.</em></h2></div>
            <p>Practical guides to help you learn, make informed decisions and take your next step with confidence.</p>
          </div>
          {selectedArticle ? <article className="article-reader">
            <button className="detail-back" onClick={() => setSelectedArticleId(null)}>← Back to all articles</button>
            <div className="article-reader-meta"><span>{selectedArticle.category}</span><span>{selectedArticle.readTime}</span></div>
            <h3>{selectedArticle.title}</h3><p className="article-reader-intro">{selectedArticle.excerpt}</p>
            <div className="article-reader-body">{selectedArticle.sections.map((part,index) => <section key={part.heading}><h4>{part.heading}</h4><p>{part.body}</p></section>)}</div>
            <div className="article-reader-footer">KNOWMINT · LEARN. DISCOVER. GROW.</div>
          </article> : <div className="article-grid">
            {articles.map((article,index) => <article className="article-card" key={article.id}>
              <div className={'article-art article-art-'+(index+1)}><span>{index===0?'✦':index===1?'⌘':'₦'}</span><b>{index===0?'BE READY':index===1?'BUILD SKILLS':'SPEND WISELY'}</b><i>KNOWMINT NOTES</i></div>
              <div className="article-card-meta"><span>{article.category}</span><span>{article.readTime}</span></div>
              <h3>{article.title}</h3><p>{article.excerpt}</p>
              <button className="article-read" onClick={() => {setSelectedArticleId(article.id); window.scrollTo({top:document.getElementById('knowledge')?.offsetTop ?? 0,behavior:'smooth'})}}>Read article <Arrow /></button>
            </article>)}
          </div>}
          <p className="knowledge-note">Fresh, practical guides for students and curious minds. More articles will be added as the library grows.</p>
        </section>

        <section className="section resources-section" id="resources">
          <div className="resource-visual"><div className="resource-note note-one">STAY<br />CURIOUS <span>✳</span></div><div className="resource-note note-two">MAKE<br />IT COUNT <span>↗</span></div><div className="resource-circle"><span>KM</span><b>KNOWLEDGE<br />IN MOTION</b></div></div>
          <div className="resource-copy"><div className="eyebrow"><span /> A BETTER WAY TO BEGIN</div><h2>Less searching.<br /><em>More discovering.</em></h2><p>Knowmint is being built to make useful information easier to find and easier to act on. No noise for the sake of noise — just a place to learn something, find an opportunity and take your next step.</p><a className="button button-outline" href="#newsletter">Be part of the journey <Arrow /></a></div>
        </section>

        <section className="newsletter-section" id="newsletter">
          <div className="newsletter-decoration">✳</div>
          <div className="newsletter-content"><div className="eyebrow light"><span /> A NOTE WORTH OPENING</div><h2>Stay curious.<br /><em>Stay in the know.</em></h2><p>Get thoughtful updates on opportunities, useful resources and ideas to help you grow.</p>
            {subscribed ? <div className="success-message">You're on the list. Watch this space! ✦</div> : <form className="newsletter-form" onSubmit={handleSubscribe}><label className="sr-only" htmlFor="email">Your email address</label><input id="email" type="email" placeholder="Enter your email address" value={email} onChange={event => setEmail(event.target.value)} required /><button type="submit">Keep me posted <Arrow /></button></form>}
            <small>No spam. Just useful things, occasionally.</small>
          </div>
          <div className="newsletter-side"><span>KNOWMINT</span><b>Learn.<br />Discover.<br />Grow.</b><i>✦</i></div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark"><span>K</span><i>✦</i></span><span className="brand-name">knowmint<span>.</span></span></a>
        <p>A little knowledge can take you a long way.</p>
        <div className="footer-links"><a href="#explore">Explore</a><a href="#opportunities">Opportunities</a><a href="#knowledge">Knowledge</a><a href="#about">About</a><a href="mailto:hello@knowmint.com">Contact</a></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Knowmint. All rights reserved.</span><span>MADE FOR THE CURIOUS <b>✳</b></span></div>
      </footer>
    </div>
  )
}