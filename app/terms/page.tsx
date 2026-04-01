'use client'

import Link from 'next/link'
import { ChevronLeft, AlertTriangle, Shield, FileText, Scale, Eye, Upload, Ban } from 'lucide-react'

const LAST_UPDATED = 'March 2026'

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      {/* Header */}
      <div className="border-b-2 border-border bg-card sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center gap-3">
          <Link href="/">
            <button className="p-2 rounded-xl hover:bg-muted transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
          </Link>
          <div>
            <h1 className="text-xl font-black">Terms &amp; Conditions</h1>
            <p className="text-xs text-muted-foreground font-bold">Last updated: {LAST_UPDATED}</p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 py-8 space-y-6">

        {/* Intro */}
        <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] p-6">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-lg font-black pt-1">Welcome to Kazi Kreative</h2>
          </div>
          <p className="text-sm text-muted-foreground font-semibold leading-relaxed">
            These Terms &amp; Conditions govern your use of the Kazi Kreative platform — including
            learning, portfolio building, job applications, and all other features. By creating an
            account or using any part of the platform you agree to be bound by these terms. Please
            read them carefully.
          </p>
        </div>

        {/* Section 1 — Account & Eligibility */}
        <Section icon={<Shield className="w-5 h-5 text-primary" />} title="1. Account &amp; Eligibility">
          <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground font-semibold">
            <li>You must be at least 13 years old to create an account.</li>
            <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
            <li>One person may not maintain more than one account without prior written consent.</li>
            <li>
              You agree to provide accurate, current, and complete information when registering and
              to keep that information up to date.
            </li>
            <li>
              Kazi Kreative reserves the right to suspend or terminate accounts that violate these
              terms.
            </li>
          </ul>
        </Section>

        {/* Section 2 — Portfolio & Project Uploads */}
        <Section icon={<Upload className="w-5 h-5 text-secondary" />} title="2. Portfolio &amp; Project Uploads" accent="secondary">
          <div className="space-y-3 text-sm text-muted-foreground font-semibold">
            <p>
              When you upload a project to your portfolio you confirm and agree that:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-foreground">The work is yours.</strong> You are the original
                author, creator, or a legitimate contributor to every project you submit.
              </li>
              <li>
                You hold all necessary rights, licenses, or permissions for any third-party content
                included in your project (images, code, assets, etc.).
              </li>
              <li>
                Your project does not infringe any copyright, trademark, patent, trade secret, or
                other intellectual property right of any third party.
              </li>
              <li>
                You grant Kazi Kreative a non-exclusive, worldwide, royalty-free licence to display
                and promote your portfolio content on the platform.
              </li>
              <li>
                You may remove your portfolio content at any time; removal does not retroactively
                withdraw the licence for content already displayed.
              </li>
            </ul>
          </div>
        </Section>

        {/* Section 3 — Academic Dishonesty & Plagiarism */}
        <Section icon={<AlertTriangle className="w-5 h-5 text-destructive" />} title="3. Plagiarism &amp; Academic Dishonesty" accent="destructive">
          <div className="space-y-3 text-sm text-muted-foreground font-semibold">
            <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-4">
              <p className="text-destructive font-extrabold text-sm mb-2">Zero-Tolerance Policy</p>
              <p>
                Submitting someone else&apos;s work — in whole or in part — as your own is a serious
                violation of these terms and of basic professional ethics. This includes, but is not
                limited to:
              </p>
            </div>
            <ul className="list-disc pl-5 space-y-2">
              <li>Uploading a project created by another person without proper attribution.</li>
              <li>
                Copying open-source or publicly available work and presenting it as original
                personal work.
              </li>
              <li>Misrepresenting group or collaborative work as solely your own.</li>
              <li>Falsifying project descriptions, links, or associated skills.</li>
            </ul>

            <p className="font-extrabold text-foreground mt-2">Penalties for plagiarism include:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-foreground">Immediate removal</strong> of the infringing
                portfolio content without notice.
              </li>
              <li>
                <strong className="text-foreground">Temporary suspension</strong> of your account
                for a period determined by severity (typically 7–30 days for a first offence).
              </li>
              <li>
                <strong className="text-foreground">Permanent ban</strong> from the platform for
                repeated or egregious violations.
              </li>
              <li>
                Notification to relevant educational institutions or employers if the violation is
                part of a formal programme.
              </li>
              <li>
                Potential legal action if the infringement causes measurable harm to the original
                rights holder.
              </li>
            </ul>
            <p>
              If you believe someone has uploaded your work without permission, please contact us
              immediately at{' '}
              <span className="text-primary font-extrabold">support.kazikreative@gmail.com</span> with
              evidence of original authorship.
            </p>
          </div>
        </Section>

        {/* Section 4 — Acceptable Use */}
        <Section icon={<Ban className="w-5 h-5 text-primary" />} title="4. Acceptable Use">
          <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground font-semibold">
            <li>You may not use the platform for any unlawful purpose.</li>
            <li>You may not harass, threaten, or harm other users.</li>
            <li>You may not upload malicious code, spam, or deceptive content.</li>
            <li>You may not scrape, crawl, or harvest data from the platform without permission.</li>
            <li>
              You may not impersonate another person, company, or Kazi Kreative staff member.
            </li>
            <li>
              You may not attempt to gain unauthorised access to any part of the platform or
              another user&apos;s account.
            </li>
          </ul>
        </Section>

        {/* Section 5 — Privacy */}
        <Section icon={<Eye className="w-5 h-5 text-primary" />} title="5. Privacy &amp; Public Profiles">
          <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground font-semibold">
            <li>
              Your public profile is visible to all users of the platform and, depending on your
              settings, to the general internet.
            </li>
            <li>
              You control what information appears on your public profile via the privacy settings
              in your account.
            </li>
            <li>
              Contact information you choose to include in a &quot;physical project&quot; listing is
              visible to other users — only share details you are comfortable making public.
            </li>
            <li>
              We collect and process personal data as described in our Privacy Policy. By using the
              platform you consent to that processing.
            </li>
          </ul>
        </Section>

        {/* Section 6 — Intellectual Property */}
        <Section icon={<Scale className="w-5 h-5 text-primary" />} title="6. Intellectual Property">
          <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground font-semibold">
            <li>
              The Kazi Kreative name, logo, and platform design are the exclusive property of Kazi
              Kreative and may not be reproduced without written permission.
            </li>
            <li>Course content created by trainers remains the intellectual property of those trainers.</li>
            <li>
              Learners may use course content for personal learning only and may not redistribute
              or resell it.
            </li>
          </ul>
        </Section>

        {/* Section 7 — Changes & Governing Law */}
        <Section icon={<FileText className="w-5 h-5 text-primary" />} title="7. Changes to These Terms">
          <p className="text-sm text-muted-foreground font-semibold leading-relaxed">
            Kazi Kreative reserves the right to update these Terms &amp; Conditions at any time.
            Significant changes will be communicated via email or an in-app notification. Continued
            use of the platform after changes are posted constitutes your acceptance of the revised
            terms. These terms are governed by applicable law and any disputes will be resolved in
            the appropriate jurisdiction.
          </p>
        </Section>

        {/* Contact */}
        <div className="bg-primary/5 border-2 border-primary/20 rounded-3xl p-6 text-center">
          <p className="text-sm font-bold text-muted-foreground">
            Questions about these terms?{' '}
            <span className="text-primary font-extrabold">support.kazikreative@gmail.com</span>
          </p>
        </div>
      </div>
    </div>
  )
}

function Section({
  icon,
  title,
  children,
  accent = 'primary',
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
  accent?: 'primary' | 'secondary' | 'destructive'
}) {
  const bg: Record<string, string> = {
    primary: 'bg-primary/10',
    secondary: 'bg-secondary/10',
    destructive: 'bg-destructive/10',
  }
  return (
    <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] p-6">
      <div className="flex items-start gap-3 mb-4">
        <div className={`w-9 h-9 rounded-xl ${bg[accent]} flex items-center justify-center shrink-0`}>
          {icon}
        </div>
        <h2
          className="text-base font-black pt-1"
          dangerouslySetInnerHTML={{ __html: title }}
        />
      </div>
      {children}
    </div>
  )
}
