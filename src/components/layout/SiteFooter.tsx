import Link from 'next/link';
import { ArrowUpRight, Mail } from 'lucide-react';
import { siteConfig } from '@/lib/config/site';

export function SiteFooter() {
  return (
    <footer className="site-footer" id="developer-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <Link href="/" className="site-footer-name">
            {siteConfig.name}
          </Link>
          <p className="site-footer-copy">
            Open-source Flutter component registry and discovery platform for Material 3
            architecture, interactive widgets, and developer tooling.
          </p>
          <p className="mt-3 inline-flex items-center gap-2 text-xs text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>All registry systems normal</span>
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <a
              href={`mailto:${siteConfig.contactEmail}?subject=Flutter%20Loom%20Business%20Inquiry`}
              className="empty-state-primary"
            >
              <Mail size={13} strokeWidth={1.8} />
              <span>Business contact</span>
            </a>
            <Link href="/community" className="empty-state-btn">
              <span>Join Community</span>
              <ArrowUpRight size={12} strokeWidth={1.7} />
            </Link>
          </div>
        </div>

        <div className="site-footer-cols">
          <div>
            <p className="site-footer-heading">Platform</p>
            <ul>
              {siteConfig.footerLinks.platform.map((item) => (
                <li key={item.label}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="site-footer-heading">Community &amp; Contact</p>
            <ul>
              {siteConfig.footerLinks.community.map((item) => (
                <li key={item.label}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    {item.label}
                    <ArrowUpRight size={12} strokeWidth={1.7} />
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={`mailto:${siteConfig.contactEmail}?subject=Flutter%20Loom%20Business%20Inquiry`}
                >
                  {siteConfig.contactEmail}
                </a>
              </li>
              <li>
                <a href={`mailto:${siteConfig.creatorEmail}?subject=Flutter%20Loom%20Inquiry`}>
                  {siteConfig.creatorEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="site-footer-bottom">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <span>© 2026 {siteConfig.name}</span>
          <a
            href={`mailto:${siteConfig.contactEmail}?subject=Flutter%20Loom%20Business%20Inquiry`}
            className="hover:underline"
          >
            {siteConfig.contactEmail}
          </a>
        </div>
        <span>
          Maintained by{' '}
          <a
            href="https://github.com/aryankumar06"
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:underline"
          >
            {siteConfig.creator}
          </a>
        </span>
      </div>

      <div className="site-footer-wordmark-wrap" aria-hidden="true">
        <span className="site-footer-wordmark">{siteConfig.name}</span>
      </div>
    </footer>
  );
}
