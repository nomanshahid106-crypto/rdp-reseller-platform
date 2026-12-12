import { LegalLayout } from '@/components/public';

export default function Page() {
  return (
    <LegalLayout
      eyebrow="Legal"
      title="Terms and Conditions"
      sub="The terms that apply when you order and use an RDP package from this website."
      toc={[
        { id: 'orders-and-delivery', label: 'Orders & delivery' },
        { id: 'acceptable-use', label: 'Acceptable use' },
        { id: 'account-suspension', label: 'Account suspension' },
        { id: 'related-policies', label: 'Related policies' },
      ]}
    >
      <h2 id="orders-and-delivery">Orders &amp; delivery</h2>
      <p>
        Orders are fulfilled manually after verified payment. Estimated delivery is 30 minutes to 1 hour
        but is not a guarantee.
      </p>

      <h2 id="acceptable-use">Acceptable use</h2>
      <p>You must not use RDP services for unlawful activity.</p>

      <h2 id="account-suspension">Account suspension</h2>
      <p>Accounts may be suspended for abuse or fraud.</p>

      <h2 id="related-policies">Related policies</h2>
      <p>
        Your use of this service is also covered by our <a href="/privacy">Privacy Policy</a> and{' '}
        <a href="/refund-policy">Refund Policy</a>.
      </p>
    </LegalLayout>
  );
}
