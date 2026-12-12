import Link from 'next/link';
import Reveal from '@/components/Reveal';
import { PageHero, FaqList, CtaBand } from '@/components/public';

const FAQS: [string, string][] = [
  ['How long does delivery take?', 'Estimated 30 minutes to 1 hour after verified payment. Fulfilment is manual, so delays can occasionally occur — if that happens, your order is marked Delayed with an update in your dashboard.'],
  ['Where do I find my RDP details?', 'In your dashboard, as soon as the status becomes Active. For your security, passwords are never sent in plain email — you log in to your account to view them.'],
  ['How do I connect?', 'On Windows, open Remote Desktop Connection (mstsc), enter the IP/hostname from your dashboard, then the username and password shown with your order.'],
  ['What operating system do the servers run?', 'Windows Server — the exact version is listed on each package before you order, along with the location, RAM, CPU and storage.'],
  ['Which payment gateway do you use?', 'Checkout currently runs in sandbox mode. A live gateway will only be enabled after merchant approval and eligibility confirmation for this business category.'],
  ['How do I renew my RDP?', 'Use the Renew button next to your server in the dashboard, or order the same package again. Your new order goes through the same verified checkout and manual delivery.'],
  ['How do I get support?', 'Customers can open a support request from inside the dashboard, tied to their account. If you do not have an account yet, use the contact page.'],
  ['Can I get a refund?', 'If we cannot deliver your RDP, you are eligible for a refund. See our Refund Policy for the full details.'],
];

export default function Page() {
  return (
    <div>
      <PageHero
        eyebrow="FAQs"
        title="Frequently asked questions"
        sub="Delivery times, credentials, connecting, payments and refunds — the essentials, answered plainly."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="grid lg:grid-cols-[1fr_1.5fr] gap-10 lg:gap-16 items-start">
          <Reveal>
            <div className="card p-7">
              <span className="icon-chip" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-[22px] h-[22px]"><path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" strokeWidth="2.6" /></svg>
              </span>
              <h2 className="text-ink font-bold text-lg mt-5">Still need help?</h2>
              <p className="text-slate-500 text-sm leading-6 mt-2">
                Customers get the fastest help through a support request inside the dashboard.
                Everyone else can reach us through the contact page.
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <Link href="/login" className="btn-primary btn-pill w-full">Log in for Support</Link>
                <Link href="/contact" className="btn-secondary btn-pill w-full">Contact Us</Link>
              </div>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <FaqList faqs={FAQS} />
          </Reveal>
        </div>
      </div>
      <CtaBand title="Ready when you are" sub="Pick a package, check out securely, and your RDP will be prepared by our team." />
    </div>
  );
}
