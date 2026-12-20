import type { Metadata } from "next";
import { LegalPage, LegalSub, LegalTable, type LegalSection } from "@/components/landing/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy | PrepInMinutes",
  description: "What PrepInMinutes collects, why, and the choices you have.",
};

const privacy = <a href="mailto:privacy@prepinminutes.com">privacy@prepinminutes.com</a>;
const contact = <a href="mailto:contact@prepinminutes.com">contact@prepinminutes.com</a>;

const sections: LegalSection[] = [
  {
    title: "1. Who we are",
    content: (
      <>
        <p>
          PrepInMinutes is run by Saurav Kumar, an individual based in Bengaluru, India. If PrepInMinutes becomes a registered
          company, we will update this section. We decide how and why your personal data is used. That makes us the “Data
          Fiduciary” under India’s Digital Personal Data Protection Act, 2023 (DPDP Act), and the “controller” under the EU and
          UK GDPR.
        </p>
        <p>Grievance Officer and privacy contact: Saurav Kumar, {privacy}. A postal address for legal notices is available on request.</p>
        <p>You can reach us at this address from any country.</p>
      </>
    ),
  },
  {
    title: "2. Who can use PrepInMinutes",
    content: (
      <p>
        PrepInMinutes is only for people aged 18 or older. PrepInMinutes is not designed for or directed at anyone under 18, and
        we do not knowingly collect their personal data. By creating an account, you confirm that you are 18 or older. If we
        learn that an account belongs to someone under 18, we will delete it and its data. If you think a person under 18 has
        signed up, please email {privacy}.
      </p>
    ),
  },
  {
    title: "3. What we collect",
    content: (
      <>
        <LegalSub>Information you give us</LegalSub>
        <ul>
          <li>Account details: your name, email address and username. If you use a password, we store only a hashed version, never the password itself.</li>
          <li>Google sign-in: if you sign in with Google, we receive your Google profile name, email address and profile picture. We do not receive your Google password, and we cannot see your Gmail, Drive or contacts.</li>
          <li>Optional profile details: your target role, experience level and the settings you choose.</li>
          <li>Messages: what you write to us when you contact support or send feedback.</li>
        </ul>
        <LegalSub>Information created as you use the service</LegalSub>
        <ul>
          <li>Study data: the topics you open and finish, your study plan and your progress.</li>
        </ul>
        <LegalSub>Information collected automatically</LegalSub>
        <ul>
          <li>Technical data: IP address, browser and device type, date and time of requests, and error logs. Our servers and hosting provider collect this to run and secure the service.</li>
        </ul>
        <LegalSub>What we do not collect</LegalSub>
        <ul>
          <li>Payment details. PrepInMinutes is free and has no paid plans yet.</li>
          <li>Sensitive data such as health, religion or biometric data.</li>
          <li>Analytics or advertising data. We do not use analytics or advertising tools at this time.</li>
        </ul>
      </>
    ),
  },
  {
    title: "4. How we use your data, and why",
    content: (
      <>
        <LegalTable
          head={["What we do", "Data used", "Legal basis (EU and UK)"]}
          rows={[
            ["Create your account and sign you in", "Account details", "Contract (to provide the service you asked for)"],
            ["Save your progress and build your study plan", "Study data, optional profile details", "Contract"],
            ["Send sign-in codes, password resets and important service notices", "Email address", "Contract"],
            ["Keep the service secure, prevent abuse and fix errors", "Technical data", "Legitimate interests"],
            ["Improve lessons, using combined or anonymised data", "Study data, technical data", "Legitimate interests"],
            ["Meet legal obligations", "Only what the law requires", "Legal obligation"],
          ]}
        />
        <p>
          In India, we process your personal data with the consent you give when you create an account, and for the “legitimate
          uses” the DPDP Act allows, such as meeting legal obligations. You can withdraw your consent at any time, as easily as
          you gave it (see section 9). If you do, we will stop processing your data and close your account, because we cannot
          run the service without it.
        </p>
        <p>We do not:</p>
        <ul>
          <li>sell your personal data;</li>
          <li>use it for advertising or share it for cross-context behavioural advertising;</li>
          <li>make decisions about you by automated means that have legal or similarly significant effects. Your study plan is a suggestion that you can change.</li>
        </ul>
        <p>We send marketing emails only if you choose to receive them, and you can unsubscribe at any time.</p>
      </>
    ),
  },
  {
    title: "5. Who we share it with",
    content: (
      <>
        <p>
          We use these service providers to run PrepInMinutes. They process personal data only on our instructions, under
          contract, and only to provide their service to us:
        </p>
        <ul>
          <li>Google: sign-in with Google;</li>
          <li>Resend: sending emails such as verification codes and password resets;</li>
          <li>Cloudflare: hosting, content delivery and network security;</li>
          <li>Neon: our database.</li>
        </ul>
        <p>We may also share personal data:</p>
        <ul>
          <li>when the law requires it, or to respond to a valid legal request;</li>
          <li>to protect the rights, safety and security of our users, the public or PrepInMinutes;</li>
          <li>with a buyer or successor if PrepInMinutes is merged, sold or reorganised. We will tell you before your data becomes subject to a different privacy policy.</li>
        </ul>
        <p>
          Features and the data they use. This table shows which features are live. Before we switch on a new feature, we
          update this table to say what data it uses and who processes it, and we ask for your consent where the law requires
          it.
        </p>
        <LegalTable
          head={["Feature", "Status", "Data used", "Processed by"]}
          rows={[
            ["Account and sign-in", "Live", "Account details, technical data", "Google (if you use Google sign-in), Cloudflare, Neon"],
            ["Study progress and plans", "Live", "Study data, optional profile details", "Cloudflare, Neon"],
            ["Emails (codes, resets, notices)", "Live", "Name, email address", "Resend"],
            ["AI features", "Not live", "Described here before launch", "Named here before launch"],
            ["Resume upload", "Not live", "Described here before launch", "Named here before launch"],
            ["Voice features", "Not live", "Described here before launch", "Named here before launch"],
            ["Usage analytics", "Not live", "Described here before launch", "Named here before launch"],
            ["Paid plans", "Not live", "Described here before launch", "Named here before launch"],
          ]}
        />
      </>
    ),
  },
  {
    title: "6. Cookies and local storage",
    content: (
      <>
        <p>
          We use only essential cookies: to keep you signed in and to protect the service. Our sign-in cookies have names
          starting with “pim_” and last up to 7 days, or until you sign out. We also use your browser’s local storage to
          remember your progress and settings. We do not use advertising, tracking or analytics cookies. Cloudflare, our
          hosting provider, may also set security cookies that help block bots and attacks. If you block essential cookies,
          sign-in may not work.
        </p>
        <p>
          If we ever add non-essential cookies or analytics, we will update this policy first and ask for your consent where
          the law requires it.
        </p>
      </>
    ),
  },
  {
    title: "7. How long we keep your data",
    content: (
      <ul>
        <li>Account and study data: for as long as your account is active.</li>
        <li>After you ask us to delete your account: we delete or anonymise your personal data within 30 days. Copies in backups are removed as those backups are routinely replaced.</li>
        <li>Security and server logs: for as long as needed to keep the service secure, and for as long as the law requires.</li>
        <li>Legal needs: we keep some data longer only where the law requires it, or to establish or defend legal claims.</li>
      </ul>
    ),
  },
  {
    title: "8. International transfers",
    content: (
      <p>
        PrepInMinutes is operated from India and is used worldwide. Our providers may process your data in countries other than
        your own, including India, the United States and countries in the European Union. When we transfer data out of the EU,
        EEA or UK, we rely on contractual safeguards such as the European Commission’s Standard Contractual Clauses and the UK
        Addendum. You can ask us for more information about these safeguards.
      </p>
    ),
  },
  {
    title: "9. Your rights",
    content: (
      <>
        <p>Wherever you live, you can ask us to:</p>
        <ul>
          <li>give you access to your personal data and a summary of how we use it;</li>
          <li>correct, complete or update it;</li>
          <li>delete it;</li>
          <li>give you a copy in a common, machine-readable format;</li>
          <li>limit or object to how we use it;</li>
          <li>withdraw any consent you have given.</li>
        </ul>
        <p>
          How to ask: email {privacy} from the address linked to your account. Where the app offers a setting for a request,
          such as deleting your account, you can use that instead. We will reply within 30 days. If we need more time where
          the law allows, we will tell you why. We may ask you to confirm your identity first. Using your rights is free, and
          we will not treat you worse for using them.
        </p>
        <p>If you are in India, you can also:</p>
        <ul>
          <li>nominate another person to exercise your rights if you die or become unable to do so;</li>
          <li>raise a grievance with our Grievance Officer (see section 1). We will respond within 30 days. If you are not satisfied, you can complain to the Data Protection Board of India;</li>
          <li>ask to read this policy in English or in any language listed in the Eighth Schedule to the Constitution of India.</li>
        </ul>
        <p>
          If you are in the EU, EEA or UK, you can also complain to your local data protection authority. In the UK, this is
          the Information Commissioner’s Office (ICO).
        </p>
        <p>
          If you are in California or another US state with a privacy law, you can ask to know, access, correct or delete the
          personal data we hold about you. We do not sell or share personal data as those laws define it, and we do not use
          sensitive personal data. We honour Global Privacy Control (GPC) signals. You may use an authorised agent to make a
          request; we may ask them for proof of authority.
        </p>
      </>
    ),
  },
  {
    title: "10. Security",
    content: (
      <>
        <p>
          We protect your data with HTTPS encryption, hashed passwords, access controls and the security measures of our
          providers. No system is perfectly secure, so please use a strong, unique password. If you find a security issue in
          PrepInMinutes, please report it to {privacy}.
        </p>
        <p>
          If a personal data breach affects you, we will tell you and the relevant authorities, including the Data Protection
          Board of India, as the law requires.
        </p>
      </>
    ),
  },
  {
    title: "11. Changes to this policy",
    content: (
      <p>
        When we change this policy, we will post the new version here with a new date. If a change is important, we will tell
        you by email or in the app before it takes effect.
      </p>
    ),
  },
  {
    title: "12. Contact us",
    content: (
      <ul>
        <li>Privacy questions and requests: {privacy}</li>
        <li>Grievance Officer: Saurav Kumar, {privacy}</li>
        <li>Feedback and general questions: {contact}</li>
      </ul>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="20 December 2026"
      intro="PrepInMinutes (“we”, “us”, “our”) is an online service that helps you prepare for technical interviews. This policy explains what personal data we collect, why we use it, who we share it with, and the choices and rights you have. You can read it without signing in."
      sections={sections}
    />
  );
}
