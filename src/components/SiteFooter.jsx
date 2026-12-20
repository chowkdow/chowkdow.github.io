import { EMAIL, LINKEDIN_URL, RESUME_URL, SHOW_RESUME } from '../contact.js'
import { SectionLink } from './Header.jsx'
import GrassFooter from './GrassFooter.jsx'
import FooterSky from './FooterSky.jsx'
import './SiteFooter.css'

// the bottom of every page: my name, the pages and how to reach me, in a
// band of the hero's sky and clouds - then the hero's grass along the bottom
export default function SiteFooter() {
  return (
    <footer className="site-footer">
      {/* the sky, behind everything */}
      <FooterSky />
      <div className="site-footer__inner">
        <div className="site-footer__me">
          {/* my name as it is at the top of the home page: big, with its
              full stop (the hero's own classes, HeroScene.css) */}
          <p className="home-intro__name" aria-label="Jennifer Yi">
            <span aria-hidden="true">
              Jennifer Yi<span className="home-intro__dot" />
            </span>
          </p>
        </div>

        <nav className="site-footer__pages" aria-label="Footer">
          <SectionLink id="work" className="site-footer__muted site-footer__link">
            Work
          </SectionLink>
          <SectionLink id="playground" className="site-footer__muted site-footer__link">
            Playground
          </SectionLink>
          <SectionLink id="about" className="site-footer__muted site-footer__link">
            About
          </SectionLink>
        </nav>

        <div className="site-footer__reach">
          <p className="site-footer__muted">Say hello!</p>
          <div className="site-footer__links">
            <a href={LINKEDIN_URL} className="site-footer__muted site-footer__link" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={`mailto:${EMAIL}`} className="site-footer__muted site-footer__link">
              Email
            </a>
            {SHOW_RESUME && (
              <a href={RESUME_URL} className="site-footer__muted site-footer__link" target="_blank" rel="noopener noreferrer">
                Resume
              </a>
            )}
          </div>
        </div>
      </div>

      {/* the grass, along the very bottom */}
      <div className="site-footer__grass" aria-hidden="true">
        <GrassFooter />
      </div>
    </footer>
  )
}
