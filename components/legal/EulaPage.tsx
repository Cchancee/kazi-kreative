import Link from 'next/link'
import {
  AlertTriangle,
  Ban,
  Bot,
  FileText,
  Gavel,
  Shield,
  Upload,
  UserCheck,
} from 'lucide-react'
import { LegalPageShell, LegalSection } from '@/components/legal/LegalScaffold'

const sectionLinks = [
  { id: 'acceptance', label: 'Acceptance' },
  { id: 'accounts', label: 'Accounts' },
  { id: 'use', label: 'Permitted Use' },
  { id: 'content', label: 'User Content' },
  { id: 'ai', label: 'AI Features' },
  { id: 'safety', label: 'Safety & Reports' },
  { id: 'termination', label: 'Termination' },
]

export function EulaPage() {
  return (
    <LegalPageShell
      title="End-User License Agreement (EULA)"
      summary="This agreement explains the rules for using Kazi Kreative, what you may upload, how AI-assisted features should be understood, and when we may restrict or remove access to protect the platform and its users."
      sectionLinks={sectionLinks}
      companionLinks={[{ href: '/privacy', label: 'Privacy Policy' }]}
    >
      <LegalSection
        id="acceptance"
        icon={<FileText className="h-5 w-5 text-primary" />}
        title="1. Acceptance and Scope"
      >
        <div className="space-y-3 text-sm font-semibold leading-relaxed text-muted-foreground">
          <p>
            By creating an account, signing in, uploading content, applying for jobs, sending
            messages, or otherwise using Kazi Kreative, you agree to this EULA. If you do not agree,
            you should stop using the platform.
          </p>
          <p>
            This agreement applies to the full Kazi experience, including learning tools, public
            portfolios, applications, messaging, moderation flows, and AI-assisted features. It
            works together with our <Link href="/privacy" className="font-extrabold text-primary hover:underline">Privacy Policy</Link>.
          </p>
        </div>
      </LegalSection>

      <LegalSection
        id="accounts"
        icon={<UserCheck className="h-5 w-5 text-primary" />}
        title="2. Accounts, Eligibility, and Access"
      >
        <ul className="list-disc space-y-2 pl-5 text-sm font-semibold text-muted-foreground">
          <li>You must provide accurate account information and keep it up to date.</li>
          <li>You are responsible for protecting your password and for activity carried out through your account.</li>
          <li>You may not impersonate another user, organisation, trainer, recruiter, or staff member.</li>
          <li>Role-based access is part of the platform design. Learner, trainer, recruiter, registrar, and admin privileges must not be bypassed or misused.</li>
          <li>If you are below the age at which you can lawfully consent on your own, you must use the platform only with appropriate guardian permission.</li>
        </ul>
      </LegalSection>

      <LegalSection
        id="use"
        icon={<Ban className="h-5 w-5 text-primary" />}
        title="3. Permitted Use and Platform Rules"
      >
        <ul className="list-disc space-y-2 pl-5 text-sm font-semibold text-muted-foreground">
          <li>Use Kazi Kreative only for lawful learning, portfolio, recruitment, and communication activities.</li>
          <li>Do not harass, threaten, bully, or deliberately mislead other users.</li>
          <li>Do not upload malware, spam, deceptive content, or files you do not have permission to share.</li>
          <li>Do not scrape data, probe other accounts, or attempt unauthorised access to the system.</li>
          <li>Do not misuse course, messaging, or application features to collect personal data outside their intended purpose.</li>
        </ul>
      </LegalSection>

      <LegalSection
        id="content"
        icon={<Upload className="h-5 w-5 text-secondary" />}
        title="4. Your Content, Uploads, and Portfolio License"
        accent="secondary"
      >
        <div className="space-y-3 text-sm font-semibold leading-relaxed text-muted-foreground">
          <p>
            You retain ownership of the original content you upload, but you confirm that the work is
            yours or that you have the necessary rights and permissions to use it.
          </p>
          <p>
            By uploading projects, media, evidence files, or job materials, you grant Kazi Kreative a
            non-exclusive license to host, process, display, and share that content as needed to run the
            service. That includes showing portfolio items on your profile, delivering files to intended
            recipients, and supporting moderation or safety review when necessary.
          </p>
          <p>
            Content that is plagiarised, unlawful, deceptive, abusive, or harmful may be removed, and
            repeated or serious violations may lead to suspension.
          </p>
        </div>
      </LegalSection>

      <LegalSection
        id="ai"
        icon={<Bot className="h-5 w-5 text-primary" />}
        title="5. AI-Assisted Features and Important Limitations"
      >
        <div className="space-y-3 text-sm font-semibold leading-relaxed text-muted-foreground">
          <p>
            Kazi Kreative may use automated tools to extract skills from text, analyse course content,
            recommend jobs or learning paths, and surface readiness or at-risk signals.
          </p>
          <p>
            These outputs are designed to support users and platform workflows, not to act as infallible
            judgments. They may be incomplete, biased, or wrong. You should not rely on them as the sole
            basis for high-stakes decisions such as employment, academic standing, or disciplinary action.
          </p>
          <p>
            We may review automated outputs, tune thresholds, or withdraw features where they create unfair
            or unsafe outcomes.
          </p>
        </div>
      </LegalSection>

      <LegalSection
        id="safety"
        icon={<AlertTriangle className="h-5 w-5 text-destructive" />}
        title="6. Safety, Reporting, and Enforcement"
        accent="destructive"
      >
        <div className="space-y-3 text-sm font-semibold leading-relaxed text-muted-foreground">
          <p>
            Users may report harmful content, harassment, plagiarism, or misuse of platform features.
            Reports should be truthful and submitted in good faith.
          </p>
          <p>
            We may review evidence, restrict content visibility, suspend accounts, or take other reasonable
            action to protect learners, trainers, recruiters, and the wider platform community.
          </p>
          <p>
            False reports, retaliation, or repeated abusive conduct may themselves be treated as violations
            of this agreement.
          </p>
        </div>
      </LegalSection>

      <LegalSection
        id="termination"
        icon={<Gavel className="h-5 w-5 text-primary" />}
        title="7. Suspension, Termination, and Updates"
      >
        <div className="space-y-3 text-sm font-semibold leading-relaxed text-muted-foreground">
          <p>
            We may suspend, limit, or terminate access where necessary to respond to security threats,
            unlawful use, repeated policy breaches, or risks to other users and system integrity.
          </p>
          <p>
            We may also update this EULA as the project evolves. When material changes are made, the updated
            version will be posted on this page. Continued use of the platform after those changes means you
            accept the revised terms.
          </p>
        </div>
      </LegalSection>

      <LegalSection
        id="contact"
        icon={<Shield className="h-5 w-5 text-primary" />}
        title="8. Contact and Questions"
      >
        <p className="text-sm font-semibold leading-relaxed text-muted-foreground">
          If you have concerns about these terms, about a suspension decision, or about how your content is
          being used on the platform, contact <span className="font-extrabold text-primary">support.kazikreative@gmail.com</span>.
        </p>
      </LegalSection>
    </LegalPageShell>
  )
}

export default EulaPage
