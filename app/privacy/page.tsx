import { LegalLayout } from "@/app/_components/LegalLayout";

export const metadata = {
  title: "Privacy Policy — ClinicalMatchMate",
};

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" lastUpdated="2026-05-12">
      <p>
        This policy describes what ClinicalMatchMate collects when you use the
        service, how we use it, and the choices you have. We designed the
        product to do clinical-trial prescreening with the minimum data
        necessary — we do not store Protected Health Information (PHI) and we
        do not sell user data.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Search inputs:</strong> the condition, age, sex, location, and
          (in clinician mode) medications or clinical notes you type into the
          intake form. Used only to perform the search.
        </li>
        <li>
          <strong>Account info:</strong> if you sign in, your email address. We
          use this to send the magic-link sign-in email and to associate match
          results with your account so you can return to them.
        </li>
        <li>
          <strong>Anonymized usage events:</strong> which steps of the search
          flow you reach (e.g. <code>search_started</code>,{" "}
          <code>results_viewed</code>, <code>cta_clicked</code>), the condition
          you searched (truncated to 100 characters), and a session identifier.
          No free-text intake values, no NCT IDs tied to your identity.
        </li>
      </ul>

      <h2>What we do NOT collect</h2>
      <ul>
        <li>We do not store Protected Health Information (PHI).</li>
        <li>We do not collect or store medical record numbers, insurance information, or biometric data.</li>
        <li>We do not sell or share your data with advertisers or data brokers.</li>
        <li>We do not contact trial sponsors on your behalf without your explicit consent.</li>
      </ul>

      <h2>How long we keep data</h2>
      <p>
        Search inputs entered into the form are held in your browser session
        and discarded when you close the tab. Match results stored to your
        account persist until you delete them or your account.
        Anonymized usage events are retained for 90 days for product
        improvement and then deleted.
      </p>

      <h2>Who can see your data</h2>
      <ul>
        <li><strong>You:</strong> always, via your account.</li>
        <li><strong>Our infrastructure providers:</strong> Supabase (database, auth), Anthropic (LLM reasoning over your search inputs to produce eligibility explanations), Vercel (hosting). All have signed data processing agreements with industry-standard security commitments.</li>
        <li><strong>No one else</strong> without your explicit consent.</li>
      </ul>

      <h2>Your rights</h2>
      <p>
        You can request export or deletion of your data at any time by emailing{" "}
        <a href="mailto:privacy@clinicalmatchmate.com">privacy@clinicalmatchmate.com</a>.
        We will respond within 30 days.
      </p>

      <h2>Cookies</h2>
      <p>
        We use only first-party functional cookies (sign-in session). We do not
        use third-party tracking or advertising cookies.
      </p>

      <h2>Children</h2>
      <p>
        ClinicalMatchMate is not directed to children under 13. We do not
        knowingly collect personal information from children. If you believe a
        child has provided information, email us at the address above and we
        will delete it.
      </p>

      <h2>Changes</h2>
      <p>
        We will post any changes to this policy at this URL and update the
        &quot;last updated&quot; date above.
      </p>

      <h2>Contact</h2>
      <p>
        Email: <a href="mailto:privacy@clinicalmatchmate.com">privacy@clinicalmatchmate.com</a>
      </p>
    </LegalLayout>
  );
}
