import { LegalLayout } from '@/components/public';

export default function Page() {
  return (
    <LegalLayout
      eyebrow="Legal"
      title="Refund Policy"
      sub="When refunds apply, how they are processed, and the limits that apply to delivered services."
      toc={[
        { id: 'undelivered-orders', label: 'Undelivered orders' },
        { id: 'how-refunds-work', label: 'How refunds work' },
        { id: 'delivered-services', label: 'Delivered services' },
      ]}
    >
      <h2 id="undelivered-orders">Undelivered orders</h2>
      <p>If we cannot deliver an RDP, you are eligible for a refund.</p>

      <h2 id="how-refunds-work">How refunds work</h2>
      <p>Refunds are recorded by admin and confirmed by email.</p>

      <h2 id="delivered-services">Delivered services</h2>
      <p>
        Delivered and used services may not be refundable except where required by law or where
        the service is materially faulty and cannot be replaced.
      </p>
    </LegalLayout>
  );
}
