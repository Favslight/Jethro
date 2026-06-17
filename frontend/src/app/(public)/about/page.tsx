import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Coins,
  Globe2,
  Network,
  ShoppingBag,
} from 'lucide-react';

const focusAreas = [
  {
    title: 'Artificial Intelligence',
    text: 'Advocating for locally owned AI systems, builder communities, automation, and practical AI products for African markets.',
    icon: Bot,
  },
  {
    title: 'Digital Commerce',
    text: 'Building smart commerce platforms and connected marketplaces that support modern African business activity.',
    icon: ShoppingBag,
  },
  {
    title: 'Blockchain Infrastructure',
    text: 'Exploring exchange, network, and digital financial systems for a more participatory technology economy.',
    icon: Network,
  },
  {
    title: 'Fintech & Wealth Systems',
    text: 'Developing digital finance ideas and financial technology products designed around African realities.',
    icon: Coins,
  },
];

const platforms = [
  'CBrilliance Exchange',
  'CBrixi',
  'CBC Network',
  'CWealth Flow',
  'AfrESH',
  'GeniusWav',
  'Joscity',
  'Popswit',
];

const workImages = {
  founder: '/about/jethro-studio-full.jpeg',
  company: '/about/jethro-panel.jpeg',
  advocacy: '/about/jethro-speaking-bw.jpeg',
  community: '/about/jethro-cbc-event.jpeg',
};

export default function AboutPage() {
  return (
    <div className="bg-[#f7f9f8] text-navy-950 dark:bg-[#050b12]">
      <section className="relative overflow-hidden bg-[#050b12] py-20 text-white md:py-28">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(6,182,212,0.34),transparent_38%),linear-gradient(145deg,transparent_38%,rgba(124,58,237,0.2)_100%),radial-gradient(circle_at_78%_14%,rgba(47,154,134,0.22),transparent_32%)]" />
        <div className="absolute inset-0 opacity-[0.14] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:56px_56px]" />
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.26em] text-cyan-100">
              About Jethro Mark Da&apos;ar
            </p>
            <h1 className="mt-5 max-w-4xl font-serif text-4xl font-bold leading-tight md:text-6xl">
              Technology entrepreneur, AI advocate, and ecosystem builder.
            </h1>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-white/74 md:text-base">
              Jethro Mark Da&apos;ar, often referred to as JMD, is a Nigerian technology entrepreneur and innovator focused on artificial intelligence, blockchain, fintech, digital commerce, and technology-driven economic development across Africa.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm rounded-sm border border-white/15 bg-white/10 p-2 shadow-2xl shadow-black/25 backdrop-blur-md">
              <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-white/10">
                <Image
                  src="/jethro-boss.jpg"
                  alt="Portrait of Jethro Mark Da'ar"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 380px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden py-20 md:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_20%,rgba(6,182,212,0.13),transparent_30%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-sm border border-navy-100 bg-white p-2 shadow-executive dark:border-white/10 dark:bg-white/8">
                <Image
                  src={workImages.founder}
                  alt="Studio portrait of Jethro Mark Da'ar"
                  fill
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover object-top p-2"
                />
              </div>
            </div>

            <div className="space-y-6 lg:col-span-7">
              <div>
                <span className="inline-flex rounded-full bg-cyan-50 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-200">
                  CBRILLIANCE AI-TECHS LTD
                </span>
                <h2 className="mt-5 font-serif text-3xl font-bold leading-tight md:text-5xl">
                  Building interconnected platforms for African digital growth.
                </h2>
              </div>

              <div className="space-y-5 text-sm leading-7 text-navy-500 md:text-base">
                <p>
                  He is the founder and driving force behind CBRILLIANCE AI-TECHS LTD, a company developing AI-powered platforms, smart commerce systems, blockchain infrastructure, automation solutions, and digital financial products for African markets.
                </p>
                <p>
                  According to reports, the company&apos;s ecosystem includes initiatives such as CBrilliance Exchange, CBrixi, CBC Network, CWealth Flow, and other interconnected digital platforms.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                {platforms.map((platform) => (
                  <div
                    key={platform}
                    className="rounded-sm border border-navy-100 bg-white px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest text-navy-700 shadow-executive"
                  >
                    {platform}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 text-sm leading-7 text-navy-500 md:text-base lg:col-span-5">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-gold-700">
                Public Conversations
              </p>
              <h3 className="font-serif text-2xl font-bold leading-tight text-navy-950 md:text-3xl">
                Connecting the business work with real rooms, panels, and builders.
              </h3>
              <p>
                His work moves between product building, ecosystem conversations, and public advocacy, bringing the company&apos;s platforms into practical discussions about technology ownership and African innovation.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-navy-100 bg-white p-2 shadow-executive dark:border-white/10 dark:bg-white/8">
                <Image
                  src={workImages.company}
                  alt="Jethro Mark Da'ar speaking on a technology panel"
                  fill
                  sizes="(max-width: 1024px) 100vw, 360px"
                  className="object-cover object-center p-2"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-navy-100 bg-white p-2 shadow-executive dark:border-white/10 dark:bg-white/8">
                <Image
                  src={workImages.advocacy}
                  alt="Jethro Mark Da'ar addressing an audience"
                  fill
                  sizes="(max-width: 1024px) 100vw, 360px"
                  className="object-cover object-center p-2"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 dark:bg-[#071411]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-gold-700">
              Technology Focus
            </p>
            <h2 className="mt-4 font-serif text-3xl font-bold md:text-5xl">
              Building, not just consuming, emerging technology.
            </h2>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-7">
              {focusAreas.map((area) => {
                const Icon = area.icon;
                return (
                  <article key={area.title} className="rounded-sm border border-navy-100 bg-[#fbfcfb] p-6 transition-executive hover:-translate-y-1 hover:border-cyan-400/50 dark:border-white/10 dark:bg-white/7">
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-sm bg-[linear-gradient(135deg,#06b6d4,#2f9a86,#7c3aed)] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-serif text-lg font-bold">{area.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-navy-500">{area.text}</p>
                  </article>
                );
              })}
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-navy-100 bg-[#fbfcfb] p-2 shadow-executive dark:border-white/10 dark:bg-white/8">
                <Image
                  src={workImages.community}
                  alt="Jethro Mark Da'ar representing CBrilliance work at an event"
                  fill
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-cover object-center p-2"
                />
              </div>
              <p className="mt-4 text-sm leading-6 text-navy-500">
                The focus areas are presented through work already visible in his public-facing ecosystem: events, platforms, builder communities, and digital finance conversations.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-navy-950 py-20 text-white md:py-28">
        <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(6,182,212,0.28),transparent_45%),radial-gradient(circle_at_18%_12%,rgba(124,58,237,0.2),transparent_32%)]" />
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm rounded-sm border border-white/15 bg-white/10 p-2 shadow-2xl shadow-black/25 backdrop-blur-md">
              <div className="relative aspect-[9/14] overflow-hidden rounded-sm bg-white/10">
                <Image
                  src="/jethro-nab.jpg"
                  alt="Jethro Mark Da'ar representing Nigerian AI Builders"
                  fill
                  sizes="(max-width: 1024px) 100vw, 380px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-cyan-100">
              Nigerian AI Builders
            </p>
            <h2 className="mt-5 max-w-4xl font-serif text-3xl font-bold leading-tight md:text-5xl">
              Supporting developers, innovators, and entrepreneurs building AI solutions from Africa.
            </h2>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-white/72 md:text-base">
              Beyond business, Jethro advocates for Africa to become a builder, not just a consumer, of emerging technologies. His work emphasizes local ownership of AI infrastructure, digital finance systems, and future digital economies capable of serving African realities and opportunities.
            </p>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/72 md:text-base">
              He is also the CEO of Nigerian AI Builders (NAB), an initiative aimed at supporting developers, innovators, and entrepreneurs interested in building AI solutions from Africa.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-cyan-700 dark:text-cyan-300">
              Schedule
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold">Ready to request time?</h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/book"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-[linear-gradient(135deg,#06b6d4,#2f9a86)] px-6 py-3 text-xs font-bold uppercase tracking-widest text-white transition-executive hover:-translate-y-0.5"
            >
              Book Appointment
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-navy-200 bg-white px-6 py-3 text-xs font-bold uppercase tracking-widest text-navy-950 transition-executive hover:border-cyan-400 hover:text-cyan-700 dark:border-white/10 dark:bg-white/8 dark:text-white"
            >
              <Globe2 className="h-4 w-4" />
              Back Home
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
