import type { Metadata } from 'next'
import { LegalPage, LegalSection } from '@/components/legal-page'

export const metadata: Metadata = {
  title: 'Terms of Service — Email File Manager',
  description:
    'The terms that govern your use of Email File Manager, including accounts, connected mailboxes, acceptable use, limits and liability.',
}

const CONTACT_EMAIL = 'aantonioatanasov@gmail.com'

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      description="These terms govern your use of Email File Manager. By creating an account or using the Service, you agree to them."
      updated="December 15, 2026"
    >
      <LegalSection title="1. Acceptance of these terms">
        <p>
          These Terms of Service (&ldquo;Terms&rdquo;) form a binding agreement between you and
          Antonio Atanasov, the operator of Email File Manager (&ldquo;the Service&rdquo;). By
          signing up, signing in or using the Service, you accept these Terms and our{' '}
          <a href="/privacy">Privacy Policy</a>. If you do not agree, do not use the Service.
        </p>
      </LegalSection>

      <LegalSection title="2. The Service">
        <p>
          Email File Manager lets you attach files in the browser, send them as email attachments
          through your own Gmail or Microsoft mailbox, and collect the replies from a recipient you
          configure so you can save the returned files to your computer. The Service acts only as a
          tool that operates your mailbox on your instructions; it is not an email provider and does
          not deliver mail itself.
        </p>
      </LegalSection>

      <LegalSection title="3. Your account">
        <ul>
          <li>You must provide a valid email address and keep your credentials accurate.</li>
          <li>
            You are responsible for keeping your password confidential and for all activity under
            your account.
          </li>
          <li>You must be at least 16 years old and legally able to enter this agreement.</li>
          <li>
            One account is for one person or one organisation. Do not share credentials or resell
            access.
          </li>
          <li>Tell us immediately if you suspect unauthorised use of your account.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Connected mailboxes">
        <ul>
          <li>
            You may connect a Google or Microsoft account. You confirm you are authorised to grant
            access to that mailbox.
          </li>
          <li>
            Your use of that mailbox remains subject to Google&rsquo;s and Microsoft&rsquo;s own
            terms, quotas and policies.
          </li>
          <li>
            Tokens can expire or be revoked, by you or by the provider. In that case sending and
            reply collection stop until you reconnect, and the Service will ask you to reconnect.
          </li>
          <li>You can disconnect a mailbox at any time from the app.</li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Acceptable use">
        <p>You agree not to use the Service to:</p>
        <ul>
          <li>Send unsolicited bulk email, spam, chain messages or phishing.</li>
          <li>Send content that is unlawful, infringing, malicious or contains malware.</li>
          <li>Impersonate another person or misrepresent your affiliation.</li>
          <li>Circumvent provider sending limits, quotas or anti-abuse controls.</li>
          <li>
            Probe, scan, overload or attempt to gain unauthorised access to the Service or other
            users&rsquo; data.
          </li>
          <li>Reverse engineer, copy or resell the Service except as permitted by law.</li>
        </ul>
        <p>
          We may suspend or terminate an account that violates these rules, and may report unlawful
          activity to the relevant authorities.
        </p>
      </LegalSection>

      <LegalSection title="6. Your content">
        <p>
          You keep all rights to the files and messages you process. You grant us a limited licence
          to handle that content solely to deliver it to your mail provider and to collect the
          replies, as described in the Privacy Policy. We do not claim ownership of your content and
          do not use it for any other purpose.
        </p>
        <p>
          You are solely responsible for having the right to send the files you upload and for the
          personal data of third parties contained in them.
        </p>
      </LegalSection>

      <LegalSection title="7. Limits and fair use">
        <ul>
          <li>Up to 100 files per send, with a maximum of 18 MB per file.</li>
          <li>A configurable delay between sends and a default daily cap of 400 sends per account.</li>
          <li>
            Additional limits apply from your mail provider (for example Gmail or Microsoft 365
            sending quotas and attachment size limits).
          </li>
          <li>
            We may change these limits to protect the Service and its providers, and will show the
            current values in the app.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="8. Availability and changes">
        <p>
          The Service is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. We
          do not guarantee uninterrupted or error-free operation, and we may modify, suspend or
          discontinue features at any time. Planned maintenance and provider outages may interrupt
          sending or reply collection.
        </p>
      </LegalSection>

      <LegalSection title="9. Disclaimer of warranties">
        <p>
          To the maximum extent permitted by law, we disclaim all warranties, express or implied,
          including merchantability, fitness for a particular purpose, non-infringement and
          uninterrupted availability. We do not warrant that a message will be delivered, that a
          reply will be received, or that a file will not be altered or rejected by a mail provider.
        </p>
      </LegalSection>

      <LegalSection title="10. Limitation of liability">
        <p>
          To the maximum extent permitted by law, we are not liable for indirect, incidental,
          special, consequential or punitive damages, nor for lost profits, lost data, lost files,
          missed deadlines or business interruption. Our total liability for any claim relating to
          the Service is limited to the amount you paid us in the twelve months before the claim, or
          EUR 50 if you paid nothing. Nothing in these Terms excludes liability that cannot be
          excluded by law.
        </p>
      </LegalSection>

      <LegalSection title="11. Indemnity">
        <p>
          You agree to indemnify and hold us harmless from claims, damages and costs arising from
          your content, your use of the Service in breach of these Terms, or your violation of
          another person&rsquo;s rights or of applicable law.
        </p>
      </LegalSection>

      <LegalSection title="12. Termination">
        <p>
          You may stop using the Service and delete your account at any time. We may suspend or
          terminate your access if you breach these Terms, if required by law, or if continuing
          would expose the Service or its providers to risk. On termination your right to use the
          Service ends and your data is handled as described in the Privacy Policy.
        </p>
      </LegalSection>

      <LegalSection title="13. Third-party services">
        <p>
          The Service depends on Google, Microsoft and our hosting provider. Their availability,
          terms and privacy practices are outside our control, and we are not responsible for their
          acts or omissions.
        </p>
      </LegalSection>

      <LegalSection title="14. Changes to these terms">
        <p>
          We may update these Terms as the Service evolves. The &ldquo;Last updated&rdquo; date above
          shows the current version. Material changes will be announced in the app, and continued use
          after a change means you accept the updated Terms.
        </p>
      </LegalSection>

      <LegalSection title="15. Governing law">
        <p>
          These Terms are governed by the laws of North Macedonia, without regard to conflict-of-law
          rules. The courts of Skopje have exclusive jurisdiction over disputes, without prejudice to
          mandatory consumer protections in your country of residence.
        </p>
      </LegalSection>

      <LegalSection title="16. Contact">
        <p>
          Questions about these Terms? Email{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
