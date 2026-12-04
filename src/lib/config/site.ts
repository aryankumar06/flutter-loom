export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export const siteConfig = {
  name: 'Flutter Loom',
  creator: 'Aryan Kumar',
  tagline: 'Beautiful Flutter components. Built by developers.',
  description:
    'Open-source Flutter UI component discovery platform. Explore animations, effects, shaders, and Material 3 widgets with copyable Dart code and agent prompts.',
  url: 'https://flutterloom.in',
  registryUrl: 'https://flutterloom.in/r',
  contactEmail: 'contact@flutterloom.in',
  creatorEmail: 'workingforaryan@gmail.com',
  githubUrl: 'https://github.com/aryankumar06/flutter-loom',
  discussionsUrl: 'https://github.com/aryankumar06/flutter-loom/discussions',
  discordUrl: 'https://discord.gg/qBGhmg2N',
  issuesUrl: 'https://github.com/aryankumar06/flutter-loom/issues',
  navLinks: [
    { label: 'Explore', href: '/explore' },
    { label: 'Community', href: '/community' },
    { label: 'Documentation', href: '/docs' },
    { label: 'Contribute', href: '/contribute' },
    {
      label: 'GitHub',
      href: 'https://github.com/aryankumar06/flutter-loom',
      external: true,
    },
  ] satisfies NavItem[],
  footerLinks: {
    platform: [
      { label: 'Explore components', href: '/explore' },
      { label: 'Community', href: '/community' },
      { label: 'Documentation', href: '/docs' },
      { label: 'Contribute', href: '/contribute' },
    ] satisfies NavItem[],
    community: [
      {
        label: 'Discord community',
        href: 'https://discord.gg/qBGhmg2N',
        external: true,
      },
      {
        label: 'GitHub repository',
        href: 'https://github.com/aryankumar06/flutter-loom',
        external: true,
      },
      {
        label: 'GitHub Discussions',
        href: 'https://github.com/aryankumar06/flutter-loom/discussions',
        external: true,
      },
      {
        label: 'Open an issue',
        href: 'https://github.com/aryankumar06/flutter-loom/issues',
        external: true,
      },
    ] satisfies NavItem[],
  },
} as const;
