import {
  Bot,
  Eye,
  FileText,
  Lock,
  Shield,
  Share2,
  UserRound,
  Users,
} from 'lucide-react'
import { LegalPageShell, LegalSection } from '@/components/legal/LegalScaffold'

const sectionLinks = [
  { id: 'collect', label: 'What We Collect' },
  { id: 'use', label: 'How We Use It' },
  { id: 'visibility', label: 'Public Visibility' },
  { id: 'sharing', label: 'Sharing' },
  { id: 'ai', label: 'AI Processing' },
  { id: 'security', label: 'Security & Retention' },
  { id: 'rights', label: 'Your Choices' },
  { id: 'children', label: 'Children' },
]

export function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      summary="This policy explains what personal data Kazi Kreative collects, why it is used, who may receive it, how public profile settings affect visibility, and what choices users have over their information."
      sectionLinks={sectionLinks}
      companionLinks={[{ href: '/eula', label: 'EULA' }]}
    >
      <LegalSection
        id="collect"
        icon={<FileText className="h-5 w-5 text-primary" />}
        title="1. What We Collect"
      >
        <ul className="list-disc space-y-2 pl-5 text-sm font-semibold text-muted-foreground">
          <li>Account details such as your name, email address, role, and profile photo.</li>
          <li>Profile and portfolio data such as biography text, skills, links, uploaded images, projects, and public-profile settings.</li>
          <li>Learning data such as course enrolment, progress, quiz scores, activity history, and completion records.</li>
          <li>Application and recruitment data such as resumes, cover letters, phone numbers, addresses, and uploaded supporting files.</li>
          <li>Messages, moderation reports, and evidence files submitted through reporting or support flows.</li>
          <li>Technical and usage data such as sign-in state, cookie-consent choices, and platform interaction logs needed to operate and secure the service.</li>
        </ul>
      </LegalSection>

      <LegalSection
        id="use"
        icon={<UserRound className="h-5 w-5 text-primary" />}
        title="2. How We Use Personal Data"
      >
        <ul className="list-disc space-y-2 pl-5 text-sm font-semibold text-muted-foreground">
          <li>To create and manage accounts, authenticate users, and support role-based access.</li>
          <li>To deliver courses, track progress, manage applications, and enable messaging between intended participants.</li>
          <li>To display portfolio content and public-profile information according to the visibility settings you choose.</li>
          <li>To review role requests, investigate reports, prevent misuse, and maintain platform security.</li>
          <li>To generate product insights and improve the relevance of learning, job, and content recommendations.</li>
        </ul>
      </LegalSection>

      <LegalSection
        id="visibility"
        icon={<Eye className="h-5 w-5 text-secondary" />}
        title="3. Public Profiles and Visibility Choices"
        accent="secondary"
      >
        <div className="space-y-3 text-sm font-semibold leading-relaxed text-muted-foreground">
          <p>
            Some profile information is designed to be shareable so learners can showcase work to trainers,
            recruiters, and other visitors. You can control important visibility settings such as whether to
            show projects, skills, or email on your public profile.
          </p>
          <p>
            Please avoid publishing sensitive information you do not want other users or the wider internet to
            see. If you add contact details to a project or profile, that information may become visible to
            others depending on your settings.
          </p>
        </div>
      </LegalSection>

      <LegalSection
        id="sharing"
        icon={<Share2 className="h-5 w-5 text-primary" />}
        title="4. Who We Share Data With"
      >
        <div className="space-y-3 text-sm font-semibold leading-relaxed text-muted-foreground">
          <p>
            We share data only where it is needed to run the platform, fulfil a user action, or respond to
            safety and governance needs. For example, trainers may see course-related learner activity, recruiters
            may see submitted application materials, and registrars or admins may review reports or role requests.
          </p>
          <p>
            We may also use service providers for authentication, database hosting, media storage, and approved
            AI or machine-learning processing. In the current project setup, that may include tools such as Firebase,
            Cloudinary, and external model or embedding providers used for text analysis.
          </p>
          <p>We do not sell personal data.</p>
        </div>
      </LegalSection>

      <LegalSection
        id="ai"
        icon={<Bot className="h-5 w-5 text-primary" />}
        title="5. AI, Analytics, and Automated Signals"
      >
        <div className="space-y-3 text-sm font-semibold leading-relaxed text-muted-foreground">
          <p>
            Some features may analyse user text or activity to extract skills, recommend courses or jobs, and
            generate readiness or risk signals. This may involve sending limited text inputs to approved processing
            services.
          </p>
          <p>
            These outputs are intended to support the platform experience and should not be treated as perfect or
            final judgments. If you believe an automated output is inaccurate or unfair, contact us so it can be
            reviewed.
          </p>
        </div>
      </LegalSection>

      <LegalSection
        id="security"
        icon={<Lock className="h-5 w-5 text-primary" />}
        title="6. Security, Storage, and Retention"
      >
        <div className="space-y-3 text-sm font-semibold leading-relaxed text-muted-foreground">
          <p>
            We use access controls, role separation, logs, and service-provider safeguards to help protect the
            information stored in Kazi Kreative. No online platform can promise absolute security, but we aim to
            limit access to people and systems that need it for legitimate platform operations.
          </p>
          <p>
            We keep information for as long as it is reasonably needed to operate the service, support academic
            project goals, investigate misuse, comply with applicable obligations, or resolve disputes. Data that
            is no longer needed should be deleted, de-identified, or archived under appropriate controls.
          </p>
        </div>
      </LegalSection>

      <LegalSection
        id="rights"
        icon={<Users className="h-5 w-5 text-primary" />}
        title="7. Your Choices and Rights"
      >
        <ul className="list-disc space-y-2 pl-5 text-sm font-semibold text-muted-foreground">
          <li>You can update profile information and adjust public-profile visibility settings from your account.</li>
          <li>You can choose whether to upload optional information such as portfolio items, project links, or report evidence.</li>
          <li>You may request correction, deletion, or review of personal data and automated outputs where applicable.</li>
          <li>You can withdraw optional consent-based uses by contacting the project team, although some core processing is necessary for the service to function.</li>
        </ul>
      </LegalSection>

      <LegalSection
        id="children"
        icon={<Shield className="h-5 w-5 text-destructive" />}
        title="8. Children, Sensitive Situations, and Updates"
        accent="destructive"
      >
        <div className="space-y-3 text-sm font-semibold leading-relaxed text-muted-foreground">
          <p>
            If the platform is used by younger learners, additional consent and protection steps may be required.
            Users should not upload unnecessary sensitive data about themselves or about other people without proper
            permission.
          </p>
          <p>
            We may update this Privacy Policy as the project evolves. The latest version will be published on this
            page with a revised date.
          </p>
        </div>
      </LegalSection>
    </LegalPageShell>
  )
}

export default PrivacyPolicyPage
