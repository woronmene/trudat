'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { HelpCircle } from 'lucide-react';
import { HelpCenter } from './HelpCenter';

interface HelpButtonProps {
  variant?: 'default' | 'outline' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  showText?: boolean;
}

export function HelpButton({ 
  variant = 'ghost', 
  size = 'default',
  className = '',
  showText = true 
}: HelpButtonProps) {
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setIsHelpOpen(true)}
        className={className}
      >
        <HelpCircle className="w-4 h-4" />
        {showText && <span className="ml-2">Help</span>}
      </Button>

      <HelpCenter 
        isOpen={isHelpOpen} 
        onClose={() => setIsHelpOpen(false)} 
      />
    </>
  );
}
