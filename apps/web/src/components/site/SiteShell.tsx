import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { Tool } from '../../lib/site/catalog'
import { QuantIdAuthControl } from '../auth/QuantIdAuthControl'

export function Mark() {
  return (
    <svg className="qc-mark" viewBox="0 0 400 400" aria-hidden="true">
      <path
        fillRule="evenodd"
        fill="currentColor"
        d="M400 117V283L283 400H117L0 283V117L117 0H283ZM100 100V300H300V100Z"
      />
    </svg>
  )
}

export function Glyph({ tool }: { tool: Tool }) {
  return (
    <svg
      className="qc-glyph"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={tool.glyph} />
    </svg>
  )
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="qc-site">
      <a className="qc-skip" href="#main">
        Skip to content
      </a>
      <header className="qc-header">
        <Link to="/" className="qc-brand" aria-label="QuantCooks home">
          <Mark />
          <span>QuantCooks</span>
        </Link>
        <nav aria-label="Main">
          <a href="/#tools">Tools</a>
          <a href="/#your-projects">Projects</a>
        </nav>
        <QuantIdAuthControl />
      </header>
      <main id="main">{children}</main>
      <footer className="qc-footer">
        <span className="qc-brand">
          <Mark />
          <span>QuantCooks</span>
        </span>
        <p>Creative tools by Quantrinity.</p>
      </footer>
    </div>
  )
}
