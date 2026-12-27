import { createFileRoute, Link } from '@tanstack/react-router'
import { useRef, type CSSProperties } from 'react'
import { Hero3D } from '../components/site/Hero3D'
import { ProjectsStrip } from '../components/site/ProjectsStrip'
import { Glyph, SiteShell } from '../components/site/SiteShell'
import siteCss from '../components/site/site.css?url'
import { useSiteMotion } from '../components/site/useSiteMotion'
import { GROUPS, TOOLS, availabilityLabel } from '../lib/site/catalog'
import { useQuantIdSession } from '../lib/quantid/useQuantIdSession'

/** Video and Photo editors, shown only to a signed-in visitor. */
function SignedInLaunchers() {
  const session = useQuantIdSession()
  if (!session) return null
  return (
    <section className="qc-section" data-reveal aria-label="Your editors">
      <p className="qc-kicker">Editors</p>
      <h2>Open an editor.</h2>
      <div className="qc-actions">
        <a href="/apps/video/" className="qc-button">
          Video Editor
        </a>
        <a href="/apps/photo/" className="qc-button qc-button-quiet">
          Photo Editor
        </a>
      </div>
    </section>
  )
}

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'QuantCooks: creative tools by Quantrinity' },
      {
        name: 'description',
        content:
          'Video, picture, design, office and 3D tools under one QuantID. See what runs in your browser today.',
      },
    ],
    links: [{ rel: 'stylesheet', href: siteCss }],
  }),
  component: HomePage,
})

function HomePage() {
  const root = useRef<HTMLDivElement>(null)
  useSiteMotion(root)

  return (
    <SiteShell>
      <div ref={root}>
        <section className="qc-hero">
          <div>
            <h1>
              One kitchen for <em>everything you make.</em>
            </h1>
            <p>
              {TOOLS.length} creative tools from Quantrinity, one QuantID. The video editor runs in
              your browser today. Each tool page says what else is ready.
            </p>
            <div className="qc-actions">
              <Link to="/editor" className="qc-button">
                Open the video editor
              </Link>
              <a href="#tools" className="qc-button qc-button-quiet">
                See all tools
              </a>
            </div>
          </div>
          <Hero3D />
        </section>

        <section id="tools" className="qc-section">
          <div data-reveal>
            <p className="qc-kicker">The tools</p>
            <h2>Pick your station.</h2>
            <p className="qc-lead">
              A tool shows a browser or download button only when that build exists.
            </p>
          </div>
          {GROUPS.map((group) => (
            <div className="qc-group" key={group} data-reveal>
              <h3>{group}</h3>
              <ul className="qc-grid">
                {TOOLS.filter((tool) => tool.group === group).map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      to="/$tool"
                      params={{ tool: tool.slug }}
                      className="qc-card"
                      data-tilt
                      style={{ '--tone': tool.color } as CSSProperties}
                    >
                      <span className="qc-art">
                        <Glyph tool={tool} />
                      </span>
                      <span className="qc-body">
                        <strong>{tool.name}</strong>
                        <span className="qc-job">{tool.job}</span>
                        <span className="qc-about">{tool.about}</span>
                        <span className={tool.web ? 'qc-status qc-status-on' : 'qc-status'}>
                          {availabilityLabel(tool)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <SignedInLaunchers />

        <ProjectsStrip />

        <section className="qc-section" data-reveal>
          <p className="qc-kicker">How it works</p>
          <h2>Plain about what is ready.</h2>
          <div className="qc-facts">
            <div>
              <h3>One sign-in</h3>
              <p>Sign in with QuantID, the same account you use for QuantMail.</p>
            </div>
            <div>
              <h3>A link for every tool</h3>
              <p>
                Each tool has its own address, such as /film or /photo, that you can bookmark or
                share.
              </p>
            </div>
            <div>
              <h3>No pretend buttons</h3>
              <p>If there is no browser or desktop build, the page says it is not available.</p>
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  )
}
