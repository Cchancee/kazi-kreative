import Link from 'next/link'
import { ChevronLeft, FileText } from 'lucide-react'

export const LEGAL_LAST_UPDATED = 'March 2026'

interface SectionLink {
  id: string
  label: string
}

interface CompanionLink {
  href: string
  label: string
}

export function LegalPageShell({
  title,
  summary,
  sectionLinks = [],
  companionLinks = [],
  children,
}: {
  title: string
  summary: string
  sectionLinks?: SectionLink[]
  companionLinks?: CompanionLink[]
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background font-['Nunito',sans-serif]">
      <div className="sticky top-0 z-10 border-b-2 border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-5 py-4">
          <Link
            href="/"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-muted transition-colors"
            aria-label="Go back home"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-black text-foreground">{title}</h1>
            <p className="text-xs font-bold text-muted-foreground">Last updated: {LEGAL_LAST_UPDATED}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-5 py-8">
        <div className="rounded-3xl border-2 border-border bg-card p-6 shadow-[0_4px_0_hsl(var(--border))]">
          <div className="mb-3 flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-primary/80">Legal Overview</p>
              <p className="mt-1 text-sm font-semibold leading-relaxed text-muted-foreground">{summary}</p>
            </div>
          </div>

          {(sectionLinks.length > 0 || companionLinks.length > 0) && (
            <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-border/80 bg-muted/30 p-4">
              {sectionLinks.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-black uppercase tracking-[0.16em] text-muted-foreground">
                    Major Clauses
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sectionLinks.map((link) => (
                      <a
                        key={link.id}
                        href={`#${link.id}`}
                        className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-extrabold text-foreground hover:border-primary/40 hover:text-primary transition-colors"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {companionLinks.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-black uppercase tracking-[0.16em] text-muted-foreground">
                    Related Pages
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {companionLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-extrabold text-primary hover:bg-primary/15 transition-colors"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {children}

        <div className="rounded-3xl border-2 border-primary/20 bg-primary/5 p-6 text-center">
          <p className="text-sm font-bold text-muted-foreground">
            Questions about these terms?{' '}
            <span className="font-extrabold text-primary">support.kazikreative@gmail.com</span>
          </p>
        </div>
      </div>
    </div>
  )
}

export function LegalSection({
  id,
  icon,
  title,
  children,
  accent = 'primary',
}: {
  id: string
  icon: React.ReactNode
  title: string
  children: React.ReactNode
  accent?: 'primary' | 'secondary' | 'destructive'
}) {
  const bg: Record<'primary' | 'secondary' | 'destructive', string> = {
    primary: 'bg-primary/10',
    secondary: 'bg-secondary/10',
    destructive: 'bg-destructive/10',
  }

  return (
    <section
      id={id}
      className="scroll-mt-24 rounded-3xl border-2 border-border bg-card p-6 shadow-[0_4px_0_hsl(var(--border))]"
    >
      <div className="mb-4 flex items-start gap-3">
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${bg[accent]}`}>
          {icon}
        </div>
        <h2 className="pt-1 text-base font-black text-foreground">{title}</h2>
      </div>
      {children}
    </section>
  )
}
