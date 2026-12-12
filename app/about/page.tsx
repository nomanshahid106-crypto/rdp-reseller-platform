import Link from 'next/link';
import Reveal from '@/components/Reveal';
import { PageHero, SectionHeading, CtaBand } from '@/components/public';

const PRINCIPLES: [string, string][] = [
  ['Honest about how it works', 'We are a reseller, and we say so plainly: your RDP is purchased from a third-party supplier and delivered by our team. No pretend infrastructure, no inflated claims.'],
  ['Security before convenience', 'RDP passwords are encrypted at rest and shown only inside the owner\'s account. We never send credentials in plain email, and we never store card numbers.'],
  ['You can see your order', 'Every order moves through clear stages — Processing, Delayed if it takes longer, then Active — visible in your dashboard without contacting support.'],
  ['Straightforward pricing', 'Packages are priced in USD with the full specification listed up front. What you see on the package card is what you order.'],
];

const FLOW: [string, string][] = [
  ['You order & pay', 'Pick a package and complete checkout. Your order is only accepted once the payment is verified on our server — never on a screenshot or a browser redirect.'],
  ['We purchase your RDP', 'Our team buys the matching server from a third-party supplier and checks it before delivery. This manual step is why delivery is estimated at 30 minutes to 1 hour.'],
  ['Credentials land in your account', 'The IP, username and password are saved encrypted against your order. The moment they are added, your server shows as Active in your dashboard.'],
  ['You connect', 'Open Remote Desktop Connection on Windows, enter the details from your dashboard, and you are in. Support tickets are there if anything is off.'],
];

export default function Page() {
  return (
    <div>
      <PageHero
        eyebrow="About us"
        title="An RDP service that keeps it simple — and honest"
        sub="We operate an RDP resale service: you order through this website, your payment is verified server-side, and our team manually purchases and delivers your Remote Desktop from a third-party supplier."
      />

      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24 grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          <Reveal>
            <SectionHeading eyebrow="What we do" title="Remote Desktop, without the runaround" />
            <div className="mt-6 space-y-4 text-slate-500 leading-7">
              <p>
                Buying a Windows RDP usually means dealing with unfamiliar providers, unclear specifications
                and credentials sent over insecure channels. We built this platform to make that process
                orderly: clear packages, verified checkout, and delivery straight into your account.
              </p>
              <p>
                Because fulfilment is manual, a real person checks every server before it reaches you.
                If an order takes longer than the estimate, it is marked Delayed in your dashboard —
                you always know where things stand.
              </p>
            </div>
            <div className="mt-8 flex gap-3.5 flex-wrap">
              <Link href="/packages" className="btn-primary btn-pill">View Packages</Link>
              <Link href="/contact" className="btn-secondary btn-pill">Talk to Us</Link>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="card p-7 sm:p-8">
              <h2 className="text-ink font-bold text-lg">How fulfilment works</h2>
              <ol className="mt-6 space-y-6">
                {FLOW.map(([title, text], i) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex items-center justify-center w-9 h-9 rounded-full bg-navy text-white font-bold text-sm shrink-0">{i + 1}</span>
                    <span>
                      <span className="block text-ink font-semibold text-[15px]">{title}</span>
                      <span className="block text-slate-500 text-sm leading-6 mt-1">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-mist border-t border-[#e3e9f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
          <Reveal>
            <SectionHeading center eyebrow="Our principles" title="How we run this service" />
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-6 mt-14">
            {PRINCIPLES.map(([title, text], i) => (
              <Reveal key={title} delay={(i % 2) * 90}>
                <div className="card h-full p-7 transition duration-200 hover:-translate-y-1 hover:border-[#b9d4f2] hover:shadow-[0_20px_40px_-20px_rgba(15,122,229,0.35)]">
                  <span className="icon-chip" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-[20px] h-[20px]"><path d="M20 6 9 17l-5-5" /></svg>
                  </span>
                  <h3 className="text-ink font-bold text-[17px] mt-5">{title}</h3>
                  <p className="text-slate-500 text-sm mt-2 leading-6">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </div>
  );
}
