import {
  BRAND, CLOSING, CONTACT_EMAIL, CONTACT_PHONE, INDUSTRIES, MORE_PROJECTS, NAV, PROJECTS, SCREENS_NOTE, SERVICES,
} from '../content.js'
import Fox from '../Fox.jsx'
import Wordmark from '../Wordmark.jsx'
import Folder from './Folder.jsx'

const YEAR = new Date().getFullYear()

const Tags = ({ items, className = 'tags' }) => (
  <ul className={className}>{items.map((tag) => <li key={tag}>{tag}</li>)}</ul>
)

const Project = ({ title, body, tags, screens }) => (
  <article className="case">
    <div className="case__text">
      <h3 className="serif">{title}</h3>
      <div>
        <Tags items={tags} className="case__tags" />
        <p>{body}</p>
      </div>
    </div>
    <Folder set={screens} title={title} />
  </article>
)

export function Work() {
  return (
    <section className="work" id="work">
      <h2>Selected engineering projects</h2>
      <p className="work__note">{SCREENS_NOTE}</p>
      {PROJECTS.map((project) => <Project key={project.title} {...project} />)}
      <ul className="rows">
        {MORE_PROJECTS.map(({ title, status, body, tags }) => (
          <li className="row" key={title}>
            <h3>{title}{status && <span>{status}</span>}</h3>
            <p>{body}</p>
            <Tags items={tags} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Industries() {
  return (
    <section className="industries">
      <h2>Where it gets used</h2>
      <p className="serif">
        {INDUSTRIES.map((name) => <span key={name}>{name}</span>)}
      </p>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="footer" id="contact" data-dark="yes">
      <div className="footer__cta">
        <h2 className="serif">{CLOSING.title}</h2>
        <p>{CLOSING.body}</p>
        {CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>}
        {CONTACT_PHONE && <a href={`tel:${CONTACT_PHONE.replace(/[^+\d]/g, '')}`}>{CONTACT_PHONE}</a>}
        {!CONTACT_EMAIL && import.meta.env.DEV && (
          <p className="footer__todo">
            Only visible in development: set CONTACT_EMAIL and CONTACT_PHONE in src/content.js to show them here.
          </p>
        )}
      </div>
      <Wordmark><Fox /></Wordmark>
      <div className="footer__links">
        <div>
          <h3>Site</h3>
          {NAV.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        </div>
        {SERVICES.map(({ name, tags }) => (
          <div key={name}>
            <h3>{name}</h3>
            {tags.slice(0, 5).map((tag) => <span key={tag}>{tag}</span>)}
          </div>
        ))}
      </div>
      <small>© {YEAR} {BRAND.legal}, {BRAND.location}</small>
    </footer>
  )
}
