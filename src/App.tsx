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
  { tag: 'SCHOLARSHIP', title: 'Your next opportunity could change everything.', copy: 'Explore funding opportunities and take the next step with confidence.', meta: 'Funding & education', icon: '✦' },
  { tag: 'DIGITAL SKILLS', title: 'Skills that turn curiosity into capability.', copy: 'Discover practical ways to build relevant skills for a changing world.', meta: 'Learn & build', icon: '⌘' },
  { tag: 'STUDENT LIFE', title: 'Make your student years count.', copy: 'Useful ideas for managing your time, money and learning journey.', meta: 'Student resources', icon: '↗' },
]

function Arrow() {
  return <span aria-hidden="true">↗</span>
}

export default function App() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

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
          <a href="#resources" onClick={() => setMenuOpen(false)}>Resources</a>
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
            <div className="opportunity-grid">
              {opportunities.map((item, index) => <article className={'opportunity-card opportunity-' + index} key={item.tag}>
                <div className="opportunity-top"><span>{item.tag}</span><b>{item.icon}</b></div>
                <div><h3>{item.title}</h3><p>{item.copy}</p></div>
                <div className="opportunity-bottom"><span>{item.meta}</span><a href="#resources" aria-label={'Explore ' + item.tag}>↗</a></div>
              </article>)}
            </div>
            <p className="coming-note">A growing library of useful discoveries. More coming soon.</p>
          </div>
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
        <div className="footer-links"><a href="#explore">Explore</a><a href="#opportunities">Opportunities</a><a href="#about">About</a><a href="mailto:hello@knowmint.com">Contact</a></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Knowmint. All rights reserved.</span><span>MADE FOR THE CURIOUS <b>✳</b></span></div>
      </footer>
    </div>
  )
}