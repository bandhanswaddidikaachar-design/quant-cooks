import { requireSignIn } from '../lib/auth/gate'
import { useEffect, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  Copy,
  Film,
  FolderKanban,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  createProjectFromTemplate,
  deleteProject,
  duplicateProject,
  listProjects,
  type QuantCooksProjectRecord,
} from '../lib/storage/projects'
import { QuantIdAuthControl } from '../components/auth/QuantIdAuthControl'

export const Route = createFileRoute('/projects')({
  beforeLoad: ({ location }) => requireSignIn(location.href),
  component: ProjectsHub,
})

const STARTER_BLUEPRINTS = [
  {
    id: 'youtube',
    title: 'YouTube 4K Cut',
    badge: '16:9 UHD',
    description: 'Clean widescreen multi-track timeline tuned for narration, B-roll, and WebM export.',
    accent: '#1D9BF0',
  },
  {
    id: 'shorts',
    title: 'Shorts / Reels 9:16',
    badge: '9:16 Vertical',
    description: 'Portrait safe-zone cut with kinetic hook captions and rapid punch-in transforms.',
    accent: '#FF6B35',
  },
  {
    id: 'podcast',
    title: 'Podcast Split Studio',
    badge: 'Audio + Video',
    description: 'Primary dialogue stems paired with BGM ducking and multi-track caption lane.',
    accent: '#00BA7C',
  },
  {
    id: 'cinema',
    title: 'Cinema Grade 4K',
    badge: 'Film Horizon',
    description: 'Deep Obsidian grade canvas ready for lower thirds, LUT transforms, and sound design.',
    accent: '#A855F7',
  },
] as const

function ProjectsHub() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState<QuantCooksProjectRecord[]>([])

  useEffect(() => {
    setProjects(listProjects())
  }, [])

  const launchTemplate = (templateId: string) => {
    const created = createProjectFromTemplate(templateId)
    void navigate({
      to: '/editor',
      search: { project: created.id } as any,
    })
  }

  const handleDuplicate = (id: string) => {
    duplicateProject(id)
    setProjects(listProjects())
  }

  const handleDelete = (id: string) => {
    deleteProject(id)
    setProjects(listProjects())
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#EFF3F4] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[#2F3336] bg-[#000000]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              aria-label="Back to QuantCooks Home"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[#2F3336] bg-[#16181C] text-[#EFF3F4] hover:border-[#FF6B35]/60 sm:h-9 sm:min-h-0 sm:w-9 sm:min-w-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-[#1D9BF0] shrink-0" />
                <h1 className="truncate text-sm sm:text-base font-bold tracking-tight">QuantCooks Projects</h1>
              </div>
              <p className="hidden sm:block text-[11px] font-mono text-[#71767B]">
                Local persistent NLE workspaces · Instant launch &amp; WebM export
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <QuantIdAuthControl />
            <Link
              to="/create"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#2F3336] bg-[#16181C] px-3.5 text-xs font-medium text-[#EFF3F4] hover:border-[#FF6B35]/60 sm:min-h-9"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FF6B35]" />
              <span>AI Studio</span>
            </Link>
            <button
              type="button"
              onClick={() => launchTemplate('youtube')}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#FF6B35] px-4 text-xs font-semibold text-white hover:bg-[#ff7b4b] sm:min-h-9"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Project</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-10 px-4 py-8 sm:px-6">
        <section aria-labelledby="saved-projects-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="saved-projects-heading" className="text-lg font-bold text-[#EFF3F4]">
                Your Saved Projects
              </h2>
              <p className="text-xs text-[#71767B]">
                Every edit in QuantCooks Editor is autosaved to this browser ({projects.length} saved).
              </p>
            </div>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#2F3336] bg-[#16181C]/60 p-8 text-center space-y-3">
              <Film className="mx-auto h-7 w-7 text-[#71767B]" />
              <div className="text-sm font-semibold text-[#EFF3F4]">No saved projects yet</div>
              <p className="mx-auto max-w-md text-xs text-[#71767B]">
                Launch one of the production blueprints below or generate a shot plan in AI Studio to create your first autosaved timeline.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => launchTemplate('youtube')}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#FF6B35] px-5 text-xs font-semibold text-white hover:bg-[#ff7b4b]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create First Project</span>
                </button>
                <Link
                  to="/create"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#2F3336] bg-[#202327] px-5 text-xs font-medium text-[#EFF3F4]"
                >
                  <Sparkles className="h-4 w-4 text-[#FF6B35]" />
                  <span>Open AI Studio</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((proj) => (
                <article
                  key={proj.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#2F3336] bg-[#16181C] p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-[#2F3336] bg-[#0B0D0E] px-2.5 py-0.5 font-mono text-[10px] text-[#FF6B35]">
                        {proj.aspect} · {proj.fps}fps
                      </span>
                      <span className="font-mono text-[10px] text-[#71767B]">
                        {proj.clips.length} clips
                      </span>
                    </div>
                    <h3 className="truncate text-base font-bold text-[#EFF3F4]">{proj.title}</h3>
                    <p className="font-mono text-[11px] text-[#71767B]">
                      Updated {new Date(proj.updatedAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#2F3336]/70 pt-3">
                    <Link
                      to="/editor"
                      search={{ project: proj.id } as any}
                      className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[#FF6B35] px-3 text-xs font-semibold text-white hover:bg-[#ff7b4b] sm:min-h-9"
                    >
                      Open Timeline
                    </Link>
                    <button
                      type="button"
                      aria-label={`Duplicate ${proj.title}`}
                      onClick={() => handleDuplicate(proj.id)}
                      className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#2F3336] bg-[#202327] text-[#EFF3F4] hover:border-[#3E4247] sm:min-h-9 sm:min-w-9"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${proj.title}`}
                      onClick={() => handleDelete(proj.id)}
                      className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#2F3336] bg-[#202327] text-[#F91880] hover:border-[#F91880]/60 sm:min-h-9 sm:min-w-9"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="starter-templates-heading" className="space-y-4">
          <div>
            <h2 id="starter-templates-heading" className="text-lg font-bold text-[#EFF3F4]">
              Starter Blueprints
            </h2>
            <p className="text-xs text-[#71767B]">
              Create a new persisted project from a pre-configured multi-track layout.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STARTER_BLUEPRINTS.map((bp) => (
              <div
                key={bp.id}
                className="flex flex-col justify-between rounded-2xl border border-[#2F3336] bg-[#16181C] p-5"
              >
                <div className="space-y-2">
                  <span
                    className="inline-block rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase"
                    style={{ backgroundColor: `${bp.accent}18`, color: bp.accent }}
                  >
                    {bp.badge}
                  </span>
                  <h3 className="text-base font-bold text-[#EFF3F4]">{bp.title}</h3>
                  <p className="text-xs leading-relaxed text-[#71767B]">{bp.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => launchTemplate(bp.id)}
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[#2F3336] bg-[#202327] px-3 text-xs font-semibold text-[#EFF3F4] hover:border-[#FF6B35] sm:min-h-9"
                >
                  Use Blueprint
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
