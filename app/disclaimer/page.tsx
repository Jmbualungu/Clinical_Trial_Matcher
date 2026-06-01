import { LegalLayout } from "@/app/_components/LegalLayout";

export const metadata = {
  title: "Medical Disclaimer — ClinicalMatchMate",
};

export default function DisclaimerPage() {
  return (
    <LegalLayout title="Medical Disclaimer" lastUpdated="2026-05-12">
      <p>
        ClinicalMatchMate provides plain-language information about clinical
        trials. The output of this service is{" "}
        <strong>not medical advice</strong> and is not intended to diagnose,
        treat, cure, or prevent any condition.
      </p>

      <h2>What we do</h2>
      <ul>
        <li>
          We compare the information you provide against publicly available
          clinical trial eligibility criteria sourced from{" "}
          <a
            href="https://clinicaltrials.gov"
            target="_blank"
            rel="noopener noreferrer"
          >
            ClinicalTrials.gov
          </a>{" "}
          (via the CTTI/AACT mirror).
        </li>
        <li>
          We generate plain-language summaries highlighting which trials may be{" "}
          <em>potentially relevant</em> to your situation and which appear to
          exclude you based on a criterion you mentioned.
        </li>
        <li>
          We always recommend that you discuss the results with a healthcare
          professional and verify trial information directly with the trial
          team.
        </li>
      </ul>

      <h2>What we do NOT do</h2>
      <ul>
        <li>
          We do not make eligibility determinations. Final eligibility is
          determined by the study team after a screening process that this
          service cannot replicate.
        </li>
        <li>
          We do not enroll patients in trials, contact trial sponsors on your
          behalf, or guarantee enrollment.
        </li>
        <li>
          We do not provide medical diagnosis, treatment recommendations, drug
          interaction checks, or any other clinical service.
        </li>
        <li>
          We do not replace your healthcare provider, study coordinator, or any
          other licensed professional.
        </li>
      </ul>

      <h2>AI limitations</h2>
      <p>
        ClinicalMatchMate uses large language models to interpret eligibility
        criteria and produce plain-language summaries. LLMs can make mistakes,
        including missing criteria, misreading hedging language, or producing
        confident-sounding text that is incorrect. Multiple deterministic
        safety checks are layered on top of the AI output (forbidden-phrase
        filtering, mandatory hedge phrases, hard-exclusion overrides) but no
        AI system is perfect. <strong>Treat every result as a starting point
        for a conversation with a clinical professional</strong>, not a final
        answer.
      </p>

      <h2>If you think you may qualify for a trial</h2>
      <ol className="list-decimal ml-6 space-y-1 my-3">
        <li>
          Open the ClinicalTrials.gov link on the trial card and read the full
          protocol details.
        </li>
        <li>
          Contact the trial coordinator listed on ClinicalTrials.gov. They will
          walk you through a real screening.
        </li>
        <li>
          Discuss participation with your usual healthcare provider — they may
          have relevant context about your medical history that affects
          eligibility.
        </li>
      </ol>

      <h2>If you are in a medical emergency</h2>
      <p>
        Do not use ClinicalMatchMate. Call your local emergency number (911 in
        the United States) or go to the nearest emergency room.
      </p>

      <h2>Contact</h2>
      <p>
        Email: <a href="mailto:hello@clinicalmatchmate.com">hello@clinicalmatchmate.com</a>
      </p>
    </LegalLayout>
  );
}
