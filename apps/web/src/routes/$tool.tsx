import { createFileRoute, Link, notFound, redirect } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { Glyph, SiteShell } from '../components/site/SiteShell'
import siteCss from '../components/site/site.css?url'
import { requireSignIn } from '../lib/auth/gate'
import { ALIASES, PLATFORMS, TOOLS, findTool } from '../lib/site/catalog'

export const Route = createFileRoute('/$tool')({
  beforeLoad: async ({ params, location }) => {
    if (Object.hasOwn(ALIASES, params.tool)) {
      throw redirect({ to: '/$tool', params: { tool: ALIASES[params.tool] } })
    }
    if (!findTool(params.tool)) throw notFound()
    await requireSignIn(location.href)
  },
  head: ({ params }) => {
    const tool = findTool(params.tool)
    return {
      meta: tool
        ? [{ title: `${tool.name} | QuantCooks` }, { name: 'description', content: tool.about }]
        : [{ title: 'Page not found | QuantCooks' }],
      links: [{ rel: 'stylesheet', href: siteCss }],
    }
  },
  component: ToolPage,
  notFoundComponent: MissingPage,
})

function MissingPage() {
  return (
    <SiteShell>
      <div className="qc-tool">
        <h1>No tool at this address.</h1>
        <p className="qc-lead">
          <Link to="/">See all tools</Link>
        </p>
      </div>
    </SiteShell>
  )
}

function ToolPage() {
  const { tool: slug } = Route.useParams()
  const tool = findTool(slug)
  if (!tool) return <MissingPage />

  const index = TOOLS.indexOf(tool)
  const previous = TOOLS[(index + TOOLS.length - 1) % TOOLS.length]
  const next = TOOLS[(index + 1) % TOOLS.length]

  return (
    <SiteShell>
      <article className="qc-tool" style={{ '--tone': tool.color } as CSSProperties}>
        <Link to="/">← All tools</Link>
        <div className="qc-art">
          <Glyph tool={tool} />
        </div>
        <p className="qc-kicker">{tool.job}</p>
        <h1>{tool.name}</h1>
        <p className="qc-lead">{tool.about}</p>

        <ul className="qc-platforms" aria-label={`Where ${tool.name} runs`}>
          <li>
            <span>Browser</span>
            {tool.web ? (
              <a className="qc-button" href={tool.web}>
                Open in browser
              </a>
            ) : (
              <span>Not available yet</span>
            )}
          </li>
          {PLATFORMS.map(({ id, label }) => (
            <li key={id}>
              <span>{label}</span>
              {tool.downloads[id] ? (
                <a className="qc-button qc-button-quiet" href={tool.downloads[id]}>
                  Download
                </a>
              ) : (
                <span>Not available</span>
              )}
            </li>
          ))}
        </ul>
        {tool.webNote && <p className="qc-lead">{tool.webNote}</p>}

        <nav className="qc-siblings" aria-label="Other tools">
          <Link to="/$tool" params={{ tool: previous.slug }}>
            ← {previous.name}
          </Link>
          <Link to="/$tool" params={{ tool: next.slug }}>
            {next.name} →
          </Link>
        </nav>
      </article>
    </SiteShell>
  )
}
