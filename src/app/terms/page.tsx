import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/landing/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service | PrepInMinutes",
  description: "The rules for using PrepInMinutes.",
};

const privacy = <a href="mailto:privacy@prepinminutes.com">privacy@prepinminutes.com</a>;
const contact = <a href="mailto:contact@prepinminutes.com">contact@prepinminutes.com</a>;

const sections: LegalSection[] = [
  {
    title: "1. The service",
    content: (
      <p>
        PrepInMinutes helps you prepare for technical interviews with lessons, topics and study plans. This is an early version
        of the service. We are actively improving it, so features may be added, changed or removed. Some features, such as AI
        tools, resume upload and voice, are not available yet. If we decide to close PrepInMinutes, we will give you reasonable
        notice and a chance to request a copy of your data.
      </p>
    ),
  },
  {
    title: "2. Who can use it",
    content: (
      <>
        <p>You may use PrepInMinutes only if:</p>
        <ul>
          <li>you are 18 or older;</li>
          <li>you can form a binding contract where you live; and</li>
          <li>you are not barred from using the service under applicable law, including sanctions laws.</li>
        </ul>
      </>
    ),
  },
  {
    title: "3. Your account",
    content: (
      <ul>
        <li>Give accurate information and keep it up to date.</li>
        <li>Keep your sign-in details secure and do not share your account. One account is for one person.</li>
        <li>You are responsible for what happens under your account.</li>
        <li>Tell us at {contact} if you think someone has accessed your account without permission.</li>
      </ul>
    ),
  },
  {
    title: "4. Acceptable use",
    content: (
      <>
        <p>When using PrepInMinutes, you must not:</p>
        <ul>
          <li>copy, scrape, download in bulk, resell or republish our lessons or questions;</li>
          <li>use our content to build a competing product, or to train or improve an AI model;</li>
          <li>use bots, scripts or other automated tools to access the service, except a standard web browser;</li>
          <li>try to break, overload, probe or get around the security of the service, or reverse engineer it;</li>
          <li>upload malware or anything harmful;</li>
          <li>impersonate anyone or misrepresent who you are;</li>
          <li>use the service for anything illegal, or to harm or harass others.</li>
        </ul>
      </>
    ),
  },
  {
    title: "5. Our content",
    content: (
      <p>
        The lessons, questions, study plans, software, design and brand of PrepInMinutes belong to us or our licensors. While
        you follow these Terms, we give you a personal, non-exclusive, non-transferable and revocable licence to use them for
        your own interview preparation. All other rights are reserved.
      </p>
    ),
  },
  {
    title: "6. Your data and feedback",
    content: (
      <p>
        Your personal data stays yours. Our <a href="/privacy-policy">Privacy Policy</a> explains how we handle it. If you send
        us ideas, suggestions or feedback, we may use them to improve PrepInMinutes without any obligation to you.
      </p>
    ),
  },
  {
    title: "7. Price",
    content: (
      <p>
        PrepInMinutes is currently free. If we introduce paid plans, we will publish their prices and terms first. We will never
        charge you unless you choose a paid plan and agree to its terms.
      </p>
    ),
  },
  {
    title: "8. No guarantee of results",
    content: (
      <p>
        PrepInMinutes is an educational tool. We do not guarantee that you will get an interview, pass an interview or receive a
        job offer. Our content may contain mistakes or become outdated. It is not professional career, legal or financial
        advice. Use your own judgement.
      </p>
    ),
  },
  {
    title: "9. Third-party services",
    content: (
      <p>
        Some parts of PrepInMinutes rely on other companies’ services, such as Sign in with Google. Your use of those services is
        also covered by their own terms and privacy policies. We are not responsible for third-party services or websites that
        we do not control, including sites we link to.
      </p>
    ),
  },
  {
    title: "10. Availability and disclaimer",
    content: (
      <p>
        We work hard to keep PrepInMinutes running well, but we provide it “as is” and “as available”. To the extent the law
        allows, we make no promises that it will always be available, error-free or secure, or that it will meet your particular
        needs.
      </p>
    ),
  },
  {
    title: "11. Limitation of liability",
    content: (
      <>
        <p>To the extent the law allows:</p>
        <ul>
          <li>we are not liable for indirect, incidental, special or consequential losses, or for lost profits, lost opportunities or lost data;</li>
          <li>our total liability to you for all claims about PrepInMinutes is limited to INR 5,000 or the amount you paid us in the 12 months before the claim, whichever is greater.</li>
        </ul>
        <p>
          Nothing in these Terms limits liability that cannot be limited by law, such as liability for fraud, or for death or
          personal injury caused by negligence. Nothing in these Terms affects your rights as a consumer under the laws of your
          country.
        </p>
      </>
    ),
  },
  {
    title: "12. Responsibility for misuse",
    content: (
      <p>
        If you break these Terms or the law and that causes a claim against us by someone else, you agree to cover our
        reasonable losses and costs from that claim, to the extent the law allows.
      </p>
    ),
  },
  {
    title: "13. Suspension and ending your account",
    content: (
      <ul>
        <li>You can stop using PrepInMinutes at any time. To delete your account, email {privacy}, or use the in-app option where one is available.</li>
        <li>We may suspend or close your account if you seriously or repeatedly break these Terms, if the law requires it, or to protect users or the service. Where reasonable, we will tell you first and explain why.</li>
        <li>Sections 5, 6, 8, 10, 11, 12, 15 and 16 continue to apply after your account ends.</li>
      </ul>
    ),
  },
  {
    title: "14. Changes to these Terms",
    content: (
      <p>
        We may update these Terms as PrepInMinutes grows. We will post the new version here with a new date. For important
        changes, we will tell you by email or in the app at least 15 days before they take effect. If you keep using
        PrepInMinutes after that, the new Terms apply. If you do not agree, you can delete your account.
      </p>
    ),
  },
  {
    title: "15. Governing law and disputes",
    content: (
      <ul>
        <li>If you have a problem, please contact us first at {contact}. We will try to resolve it within 30 days.</li>
        <li>These Terms are governed by the laws of India. Subject to the next point, the courts at Bengaluru, India have jurisdiction.</li>
        <li>If you use PrepInMinutes as a consumer and live in the EU, the UK or another country with mandatory consumer-protection laws, you keep the protection of those laws and may bring a claim in the courts where you live.</li>
      </ul>
    ),
  },
  {
    title: "16. General",
    content: (
      <ul>
        <li>These Terms and our Privacy Policy are the whole agreement between you and us about PrepInMinutes.</li>
        <li>If any part of these Terms is found to be unenforceable, the rest still applies.</li>
        <li>If we do not enforce a right straight away, we do not give it up. We are not responsible for delays or failures caused by events beyond our reasonable control, such as outages at our providers, natural disasters or government action.</li>
        <li>We may transfer these Terms to a successor if PrepInMinutes is merged, sold or reorganised. You may not transfer them without our written consent.</li>
        <li>If we translate these Terms, the English version applies if there is any conflict.</li>
      </ul>
    ),
  },
  {
    title: "17. Contact us",
    content: (
      <ul>
        <li>General questions: {contact}</li>
        <li>Privacy questions: {privacy}</li>
        <li>Operator: Saurav Kumar, Bengaluru, India. A postal address for legal notices is available on request.</li>
      </ul>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="20 December 2026"
      intro="These Terms of Service (“Terms”) are an agreement between you and Saurav Kumar, an individual based in Bengaluru, India, who runs PrepInMinutes (“PrepInMinutes”, “we”, “us”). They cover your use of the PrepInMinutes website and service. By creating an account or using PrepInMinutes, you confirm that you are 18 or older, agree to these Terms and confirm that you have read our Privacy Policy. If you do not agree, please do not use PrepInMinutes."
      sections={sections}
    />
  );
}
