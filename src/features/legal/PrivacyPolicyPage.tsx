import type { Repositories } from '@/services/repositories';
import { useRepositories } from '@/services/RepositoriesProvider';
import { LegalPage, type LegalSection } from './LegalPage';

const NEVER_KEPT = 'Card numbers, ID numbers and uploaded documents are never sent or saved. The sections below describe how a live service would work.';

const STORED: Record<Repositories['storage'], LegalSection> = {
  browser: {
    title: 'What this demo stores',
    body: `This version of ReliefLink has no server. What you enter stays in this browser until you clear its storage. Passwords are not kept at all. ${NEVER_KEPT}`,
  },
  server: {
    title: 'What this demo stores',
    body: `Your account, profile, donations, requests for help and messages to support are saved on the ReliefLink server. Your password is saved only in a scrambled form that can't be turned back. One cookie keeps you signed in. Deleting your account from the Security tab of your profile removes your personal data. Sample accounts are removed after a week. ${NEVER_KEPT}`,
  },
};

const SECTIONS: LegalSection[] = [
  {
    title: 'Information we collect',
    body: 'We collect information you give us when you create an account, donate, or contact us for support. This includes:',
    points: ['Personal identification information (name, email address, phone number)', 'Payment information (processed securely through our payment partners)', 'Donation history and preferences', 'Communication preferences and support interactions'],
  },
  {
    title: 'How we use your information',
    body: 'We use the information we collect to:',
    points: ['Process donations and provide tax receipts', 'Send updates about campaigns and impact reports', 'Provide customer support and respond to inquiries', 'Improve our services and user experience', 'Comply with legal obligations and prevent fraud'],
  },
  {
    title: 'Information sharing',
    body: 'We do not sell, trade, or otherwise transfer your personal information to third parties except:',
    points: ['With your explicit consent', 'To trusted service providers who assist in operating our platform', 'When required by law or to protect our rights', 'In connection with a business transfer or merger'],
  },
  {
    title: 'Data security',
    body: 'A live service would protect your personal information with:',
    points: ['Blockchain technology for transparent and secure transactions', 'End-to-end encryption for sensitive data', 'Regular security audits and vulnerability assessments', 'Secure data centers with 24/7 monitoring', 'Employee training on data protection best practices'],
  },
  {
    title: 'Your rights',
    body: 'You have the right to:',
    points: ['Access and review your personal information', 'Correct inaccurate or incomplete data', 'Delete your account and associated data', 'Opt out of marketing communications', 'Request data portability', 'File a complaint with regulatory authorities'],
  },
];

export default function PrivacyPolicyPage() {
  const { storage } = useRepositories();
  return (
    <LegalPage title="Privacy policy" intro="What we collect, how it is used, and how it is protected." updated="Last updated December 2026" sections={[STORED[storage], ...SECTIONS]}>
      <h2 className="text-xl">Contact us</h2>
      <p className="mt-1">Questions about this policy? Write to <a className="link" href="mailto:privacy@relieflink.org">privacy@relieflink.org</a> or call +91 9876543210.</p>
    </LegalPage>
  );
}
