import { LegalPage, type LegalSection } from './LegalPage';

const SECTIONS: LegalSection[] = [
  { title: 'Demo status', body: 'ReliefLink is a demo. It takes no payments, distributes no aid, and passes requests to nobody. The terms below show what a live service would publish, and have not been reviewed by a lawyer.' },
  { title: 'Acceptance of terms', body: 'By accessing and using the ReliefLink platform, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.' },
  { title: 'User accounts', body: 'When creating an account, you agree to:', points: ['Provide accurate, current, and complete information', 'Maintain the security of your password and account', 'Accept responsibility for all activities under your account', 'Notify us immediately of any unauthorized use'] },
  { title: 'Donation terms', body: 'All donations made through our platform are:', points: ['Final and non-refundable unless required by law', 'Processed securely through blockchain technology', 'Tax-deductible to the extent allowed by law', 'Distributed according to our allocation policies', 'Tracked transparently on the blockchain'] },
  { title: 'Prohibited uses', body: 'You may not use our platform to:', points: ['Violate any applicable laws or regulations', 'Transmit harmful or malicious code', 'Attempt to gain unauthorized access to our systems', 'Interfere with the proper functioning of the platform', 'Impersonate another person or entity', 'Submit false or misleading information'] },
  { title: 'Limitation of liability', body: 'ReliefLink shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your use of the platform.' },
  { title: 'Modifications', body: 'We reserve the right to modify these terms at any time. We will notify users of any material changes via email or through the platform. Your continued use of the service after such modifications constitutes acceptance of the updated terms.' },
];

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service" intro="Please read these terms before using the platform." updated="Last updated December 2026" sections={SECTIONS}>
      <h2 className="text-xl">Questions about these terms</h2>
      <p className="mt-1">Write to <a className="link" href="mailto:legal@relieflink.org">legal@relieflink.org</a> or call +91 9876543210.</p>
    </LegalPage>
  );
}
