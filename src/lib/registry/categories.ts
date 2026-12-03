import type { ComponentCategoryId, ComponentCategoryMeta } from '@/types/component';

export const componentCategories: ComponentCategoryMeta[] = [
  {
    id: 'screens',
    name: 'Screens',
    description: 'Complete reusable mobile screens including Inbox UI, feeds, and auth flows.',
    iconName: 'smartphone',
    subcategories: ['Inbox UI'],
  },
  {
    id: '3d-depth',
    name: '3D & Depth',
    description: 'Perspective transforms, parallax stacks, and layered elevation widgets.',
    iconName: 'box',
  },
  {
    id: 'animations',
    name: 'Animations',
    description: 'Implicit transitions, custom curves, and physics-driven motion.',
    iconName: 'sparkles',
  },
  {
    id: 'glass-materials',
    name: 'Glass & Materials',
    description: 'Backdrop blur surfaces, tinted overlays, and Material 3 themes.',
    iconName: 'layers',
  },
  {
    id: 'background-effects',
    name: 'Background Effects',
    description: 'CustomPainter meshes, fragment shaders, and atmospheric gradients.',
    iconName: 'waves',
  },
  {
    id: 'cards',
    name: 'Cards',
    description: 'Structured surfaces for profiles, metrics, media, and previews.',
    iconName: 'credit-card',
  },
  {
    id: 'navigation',
    name: 'Navigation',
    description: 'Adaptive rails, bottom bars, drawers, and gesture-driven routes.',
    iconName: 'compass',
  },
  {
    id: 'buttons-controls',
    name: 'Buttons & Controls',
    description: 'Sliders, toggles, segmented pills, and tactile action buttons.',
    iconName: 'mouse-pointer-click',
  },
  {
    id: 'creative-interactions',
    name: 'Creative Interactions',
    description: 'Drag-to-trigger controls, haptic gestures, and playful micro-interactions.',
    iconName: 'hand',
  },
];

export function getCategoryMeta(id: ComponentCategoryId): ComponentCategoryMeta | undefined {
  return componentCategories.find((category) => category.id === id);
}
