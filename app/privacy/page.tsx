import { LegalLayout } from '@/components/public';

export default function Page() {
  return (
    <LegalLayout
      eyebrow="Legal"
      title="Privacy Policy"
      sub="What information we collect, how your RDP credentials are protected, and how to reach us about your data."
      toc={[
        { id: 'what-we-collect', label: 'What we collect' },
        { id: 'credential-security', label: 'Credential security' },
        { id: 'sharing', label: 'Sharing of data' },
        { id: 'data-requests', label: 'Data requests' },
      ]}
    >
      <h2 id="what-we-collect">What we collect</h2>
      <p>
        We collect account, order and payment metadata (never card numbers or CVV).
      </p>

      <h2 id="credential-security">Credential security</h2>
      <p>RDP credentials are encrypted at rest.</p>

      <h2 id="sharing">Sharing of data</h2>
      <p>We do not sell personal data.</p>

      <h2 id="data-requests">Data requests</h2>
      <p>Contact us via the <a href="/contact">contact page</a> for data requests.</p>
    </LegalLayout>
  );
}
