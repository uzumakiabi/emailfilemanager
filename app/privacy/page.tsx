import type { Metadata } from 'next'
import { LegalPage, LegalSection } from '@/components/legal-page'

export const metadata: Metadata = {
  title: 'Privacy Policy — Email File Manager',
  description:
    'How Email File Manager collects, uses, stores and protects your account data, connected mailbox tokens and activity history.',
}

const CONTACT_EMAIL = 'aantonioatanasov@gmail.com'

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="This policy explains what data Email File Manager collects, why we collect it, how long we keep it and the choices you have."
      updated="December 15, 2026"
    >
      <LegalSection title="1. Who we are">
        <p>
          Email File Manager (&ldquo;the Service&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is a web
          application that sends files as email attachments through your own Gmail or Microsoft
          mailbox and saves the replies back to your computer. The Service is operated by an
          independent developer, Antonio Atanasov, and is available at{' '}
          <a href="https://emailfilemanager-web-production.up.railway.app">
            emailfilemanager-web-production.up.railway.app
          </a>
          .
        </p>
        <p>
          For any privacy question or request, contact{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>

      <LegalSection title="2. Information we collect">
        <p>We collect only what the Service needs to work:</p>
        <ul>
          <li>
            <strong>Account data</strong> — your email address, an optional display name and your
            password. Passwords are stored only as a one-way bcrypt hash; we never store or see your
            plain password.
          </li>
          <li>
            <strong>Connected mailbox data</strong> — when you connect Google or Microsoft, we store
            the OAuth access token, refresh token, token expiry, the connected mailbox address and
            the scopes you granted. We never receive or store your mailbox password.
          </li>
          <li>
            <strong>Files you send</strong> — files are uploaded from your browser, attached to an
            outgoing message and handed to your mail provider. They are processed in memory for the
            duration of the request and are not kept on our servers afterwards.
          </li>
          <li>
            <strong>Settings</strong> — the recipient address, source and destination folder names,
            send delay and daily send cap you configure.
          </li>
          <li>
            <strong>Activity log</strong> — the action type, file name, recipient or sender, status,
            a short message and a timestamp, so you can review what the Service did.
          </li>
          <li>
            <strong>Technical data</strong> — a session cookie that keeps you signed in, plus
            standard server logs (IP address, user agent, timestamps) retained by our hosting
            provider for security and troubleshooting.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. How we use your information">
        <ul>
          <li>To create and secure your account and keep you signed in.</li>
          <li>To send the files you select to the recipient you configured, using your mailbox.</li>
          <li>To check for and download replies from that recipient.</li>
          <li>To show your activity history and apply the send delay and daily cap you set.</li>
          <li>To detect abuse, prevent spam and keep the Service reliable.</li>
          <li>To answer your support requests.</li>
        </ul>
        <p>
          We do not use your data for advertising, we do not sell it, and we do not use it to train
          machine-learning models.
        </p>
      </LegalSection>

      <LegalSection title="4. Legal bases (GDPR)">
        <p>
          Where the GDPR applies, we rely on: <strong>performance of a contract</strong> to provide
          the Service you signed up for; <strong>legitimate interests</strong> in securing the
          Service and preventing abuse; and <strong>your consent</strong> for connecting a mailbox,
          which you give through the Google or Microsoft consent screen and can withdraw at any time
          by disconnecting the account.
        </p>
      </LegalSection>

      <LegalSection title="5. Google and Microsoft user data">
        <p>
          Email File Manager requests access to Gmail or Microsoft Graph only to send messages with
          attachments and to read replies from the recipient you configured. Our use of information
          received from Google APIs adheres to the{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            target="_blank"
            rel="noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , including its Limited Use requirements.
        </p>
        <ul>
          <li>Mailbox data is used only to provide the sending and reply-collection features.</li>
          <li>It is not sold, rented or shared with advertisers or data brokers.</li>
          <li>It is not used for advertising, profiling or model training.</li>
          <li>
            No human reads your messages, except where you ask us to for support, or where it is
            strictly necessary for security, abuse investigation or to comply with the law.
          </li>
          <li>
            You can revoke access at any time from the Service (disconnect) or from your{' '}
            <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
              Google
            </a>{' '}
            or{' '}
            <a href="https://account.live.com/consent/Manage" target="_blank" rel="noreferrer">
              Microsoft
            </a>{' '}
            account settings.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Sharing and processors">
        <p>We do not sell your personal data. We share it only with:</p>
        <ul>
          <li>
            <strong>Google LLC and Microsoft Corporation</strong> — as your chosen mail provider,
            when the Service sends or reads messages on your behalf.
          </li>
          <li>
            <strong>Hosting and database providers</strong> — Railway (application hosting and
            managed PostgreSQL in the EU) processes account records, tokens and activity logs on our
            instructions.
          </li>
          <li>
            <strong>Authorities</strong> — where we are legally required to disclose, or where it is
            necessary to protect our rights or users&rsquo; safety.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="7. Retention">
        <ul>
          <li>Account data is kept while your account exists.</li>
          <li>
            OAuth tokens are kept until you disconnect the mailbox or delete your account, and are
            replaced when you reconnect.
          </li>
          <li>Activity log entries are kept until you delete your account.</li>
          <li>
            Deleting your account removes your user record together with its settings, connected
            accounts and activity logs.
          </li>
          <li>Hosting logs are retained for a short period by the provider for security purposes.</li>
        </ul>
      </LegalSection>

      <LegalSection title="8. Security">
        <p>
          Traffic is encrypted in transit with HTTPS. Passwords are hashed with bcrypt. OAuth tokens
          are stored server-side and never exposed to the browser. Access to production data is
          limited to the operator. No system is perfectly secure, so please use a unique password
          and tell us promptly if you suspect unauthorised access.
        </p>
      </LegalSection>

      <LegalSection title="9. Your rights">
        <p>
          Subject to applicable law, you may request access to your data, correction of inaccurate
          data, erasure, restriction of or objection to processing, and a portable copy of your data.
          You may also withdraw consent for a connected mailbox at any time. Write to{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we will respond within 30 days.
        </p>
        <p>
          If you are in North Macedonia you may lodge a complaint with the Agency for Personal Data
          Protection; if you are in the EU/EEA you may complain to your national supervisory
          authority.
        </p>
      </LegalSection>

      <LegalSection title="10. Cookies">
        <p>
          We use one essential cookie to keep you signed in (a NextAuth session cookie). We do not
          use advertising cookies, third-party trackers or analytics cookies. Blocking the session
          cookie prevents sign-in.
        </p>
      </LegalSection>

      <LegalSection title="11. International transfers">
        <p>
          Our application and database are hosted in the European Union. Google and Microsoft may
          process data outside the EEA under their own safeguards, such as the EU Standard
          Contractual Clauses.
        </p>
      </LegalSection>

      <LegalSection title="12. Children">
        <p>
          The Service is not intended for anyone under 16 and we do not knowingly collect data from
          children. If you believe a child has created an account, contact us and we will delete it.
        </p>
      </LegalSection>

      <LegalSection title="13. Changes to this policy">
        <p>
          We may update this policy as the Service changes. The &ldquo;Last updated&rdquo; date above
          always shows the current version, and material changes will be announced in the app.
        </p>
      </LegalSection>

      <LegalSection title="14. Contact">
        <p>
          Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> for any privacy request or
          question about this policy.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
