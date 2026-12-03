import {
  Box,
  Compass,
  CreditCard,
  Hand,
  Layers,
  MousePointerClick,
  Smartphone,
  Sparkles,
  Waves,
} from 'lucide-react';
import type { ComponentCategoryMeta } from '@/types/component';

export function CategoryIcon({
  name,
  size = 16,
  className,
}: {
  name: ComponentCategoryMeta['iconName'];
  size?: number;
  className?: string;
}) {
  switch (name) {
    case 'smartphone':
      return <Smartphone size={size} strokeWidth={1.6} className={className} />;
    case 'box':
      return <Box size={size} strokeWidth={1.6} className={className} />;
    case 'sparkles':
      return <Sparkles size={size} strokeWidth={1.6} className={className} />;
    case 'layers':
      return <Layers size={size} strokeWidth={1.6} className={className} />;
    case 'waves':
      return <Waves size={size} strokeWidth={1.6} className={className} />;
    case 'credit-card':
      return <CreditCard size={size} strokeWidth={1.6} className={className} />;
    case 'compass':
      return <Compass size={size} strokeWidth={1.6} className={className} />;
    case 'mouse-pointer-click':
      return <MousePointerClick size={size} strokeWidth={1.6} className={className} />;
    case 'hand':
      return <Hand size={size} strokeWidth={1.6} className={className} />;
  }
}
