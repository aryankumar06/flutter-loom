import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowUpRight,
  Compass,
  Hash,
  Mail,
  MessageSquare,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { SubpageHero } from '@/components/layout/SubpageHero';
import { siteConfig } from '@/lib/config/site';

export const metadata: Metadata = {
  title: 'Community',
  description:
    'Connect with Flutter Loom contributors on GitHub Discussions, preview upcoming Discord and Slack chat spaces, and reach our team.',
  alternates: { canonical: '/community' },
  openGraph: {
    title: 'Community | Flutter Loom',
    description:
      'Connect with Flutter Loom contributors on GitHub Discussions, preview upcoming Discord and Slack chat spaces, and reach our team.',
    url: '/community',
  },
};

const UPCOMING_CHAT_SPACES = [
  {
    name: 'Discord Server',
    status: 'Live',
    href: siteConfig.discordUrl,
    ctaLabel: 'Join Discord',
    description:
      'Real-time community hangout for Flutter UI creators, shader experiments, component feedback loops, and CLI troubleshooting.',
    channels: ['#announcements', '#component-showcase', '#shader-lab', '#cli-support'],
    note: 'Open now for component creators, UI feedback, and Flutter Loom support.',
  },
  {
    name: 'Slack Workspace',
    status: 'Planned',
    href: null,
    ctaLabel: null,
    description:
      'Async engineering workspace for registry maintainers, design-system teams, and studio contributors shipping production Flutter kits.',
    channels: ['#general', '#registry-maintainers', '#release-ops', '#design-systems'],
    note: 'Designed for contributor coordination and long-form engineering threads alongside GitHub PR reviews.',
  },
] as const;

const ACTIVE_SPACES = [
  {
    title: 'GitHub Discussions',
    subtitle: 'Active now · Q&A, show & tell, and ideas',
    href: siteConfig.discussionsUrl,
    icon: 'discussions',
  },
  {
    title: 'Propose a Component',
    subtitle: 'Pitch widgets before opening a PR',
    href: `${siteConfig.githubUrl}/issues/new/choose`,
    icon: 'propose',
  },
  {
    title: 'Public Roadmap',
    subtitle: 'Track upcoming CLI & registry milestones',
    href: `${siteConfig.githubUrl}/blob/main/ROADMAP.md`,
    icon: 'roadmap',
  },
  {
    title: 'Code of Conduct',
    subtitle: 'Standards for an open, welcoming community',
    href: `${siteConfig.githubUrl}/blob/main/CODE_OF_CONDUCT.md`,
    icon: 'conduct',
  },
] as const;

function SpaceIcon({ icon }: { icon: (typeof ACTIVE_SPACES)[number]['icon'] }) {
  switch (icon) {
    case 'discussions':
      return <MessagesSquare size={16} strokeWidth={1.7} className="text-[#083da9]" />;
    case 'propose':
      return <Sparkles size={16} strokeWidth={1.7} className="text-[#083da9]" />;
    case 'roadmap':
      return <Compass size={16} strokeWidth={1.7} className="text-[#083da9]" />;
    case 'conduct':
      return <ShieldCheck size={16} strokeWidth={1.7} className="text-[#083da9]" />;
  }
}

export default function CommunityPage() {
  return (
    <main className="subpage-shell">
      <SubpageHero
        kicker="Developer Network"
        title="Flutter Loom"
        emphasis="Community."
        description="A home for Flutter UI engineers, shader authors, and design-system builders. Join our Discord server and GitHub Discussions today while we prepare Slack."
      />

      <div className="subpage-container space-y-10">
        {/* Active GitHub community entry points */}
        <section
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          aria-label="Active community channels"
        >
          {ACTIVE_SPACES.map((space) => (
            <a
              key={space.title}
              href={space.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col justify-between rounded-lg border border-border bg-background p-4 transition-colors hover:border-[#083da9]/50"
            >
              <div className="flex items-center justify-between">
                <SpaceIcon icon={space.icon} />
                <ArrowUpRight size={14} strokeWidth={1.7} className="text-muted-foreground" />
              </div>
              <div className="mt-4">
                <p className="text-sm font-semibold text-foreground">{space.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{space.subtitle}</p>
              </div>
            </a>
          ))}
        </section>

        {/* Real-time community hubs: Discord & Slack */}
        <section className="space-y-4 border-t border-border pt-8" aria-label="Chat spaces">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Real-Time Spaces
              </p>
              <h2 className="mt-1 text-lg font-semibold text-foreground">
                Discord &amp; Slack
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 font-mono text-[11px] text-muted-foreground">
              <Users size={12} className="text-[#083da9]" />
              Discord live · Slack planned
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {UPCOMING_CHAT_SPACES.map((hub) => (
              <article
                key={hub.name}
                className="flex flex-col justify-between rounded-lg border border-border bg-background p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2">
                      <MessageSquare size={16} strokeWidth={1.7} className="text-[#083da9]" />
                      <h3 className="text-base font-semibold text-foreground">{hub.name}</h3>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                        hub.href
                          ? 'border-[#083da9]/30 bg-[#083da9]/10 text-[#083da9]'
                          : 'border-border text-muted-foreground'
                      }`}
                    >
                      {hub.status}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {hub.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {hub.channels.map((channel) => (
                      <span
                        key={channel}
                        className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        <Hash size={10} />
                        {channel.replace(/^#/, '')}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                  <p className="text-xs leading-relaxed text-muted-foreground">{hub.note}</p>
                  {hub.href && hub.ctaLabel && (
                    <a
                      href={hub.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="empty-state-primary shrink-0"
                    >
                      <span>{hub.ctaLabel}</span>
                      <ArrowUpRight size={13} strokeWidth={1.7} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Business & Partnerships Contact */}
        <section
          className="rounded-lg border border-border bg-background p-6"
          aria-label="Business and maintainer contact"
        >
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Contact &amp; Partnerships
              </p>
              <h2 className="text-lg font-semibold text-foreground">
                Partner, sponsor, or reach the team
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                For business inquiries, sponsorships, custom registry integrations, or team
                collaborations, email{' '}
                <a
                  href={`mailto:${siteConfig.contactEmail}?subject=Flutter%20Loom%20Business%20Inquiry`}
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {siteConfig.contactEmail}
                </a>
                . For direct maintainer messages, use{' '}
                <a
                  href={`mailto:${siteConfig.creatorEmail}?subject=Flutter%20Loom%20Inquiry`}
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {siteConfig.creatorEmail}
                </a>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=Flutter%20Loom%20Business%20Inquiry`}
                className="empty-state-primary"
              >
                <Mail size={14} strokeWidth={1.8} />
                <span>{siteConfig.contactEmail}</span>
              </a>
              <Link href="/contribute" className="empty-state-btn">
                <span>Submit a component</span>
                <ArrowUpRight size={14} strokeWidth={1.7} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
