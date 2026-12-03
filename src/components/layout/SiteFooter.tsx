"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Github, Mail } from 'lucide-react';
import { siteConfig } from '@/lib/config/site';

export function SiteFooter() {
  const pathname = usePathname();
  const isHome = pathname === '/';

  return (
    <footer
      className={`site-footer ${isHome ? '' : 'subpage-theme-dark site-footer-subpage'}`}
      id="developer-footer"
    >
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <Link href="/" className="site-footer-name">
            {siteConfig.name}
          </Link>
          <p className="site-footer-copy">
            Open-source Flutter component registry and discovery platform built by{' '}
            <strong className="font-medium text-foreground">{siteConfig.creator}</strong>.
          </p>
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">
            Flutter UI &amp; design systems developer focused on Material 3 architecture,
            interactive widgets, and developer tooling.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <a
              href="mailto:workingforaryan@gmail.com?subject=Flutter%20Loom%20Inquiry"
              className="empty-state-primary"
            >
              <Mail size={13} strokeWidth={1.8} />
              <span>Contact us</span>
            </a>
            <a
              href="https://github.com/aryankumar06"
              target="_blank"
              rel="noopener noreferrer"
              className="empty-state-btn"
              aria-label="Aryan Kumar on GitHub"
            >
              <Github size={13} strokeWidth={1.8} />
              <span>@aryankumar06</span>
              <ArrowUpRight size={12} strokeWidth={1.7} />
            </a>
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
            <p className="site-footer-heading">Developer &amp; Socials</p>
            <ul>
              <li>
                <a
                  href="https://github.com/aryankumar06"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub profile
                  <ArrowUpRight size={12} strokeWidth={1.7} />
                </a>
              </li>
              {siteConfig.footerLinks.community.map((item) => (
                <li key={item.label}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    {item.label}
                    <ArrowUpRight size={12} strokeWidth={1.7} />
                  </a>
                </li>
              ))}
              <li>
                <a href="mailto:workingforaryan@gmail.com?subject=Flutter%20Loom%20Inquiry">
                  workingforaryan@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="site-footer-bottom">
        <span>{siteConfig.name}</span>
        <span>Built by {siteConfig.creator}</span>
      </div>
    </footer>
  );
}
