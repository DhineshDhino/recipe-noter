'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import WhatToCookModal from '@/components/WhatToCookModal';

export default function WhatToCookPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <WhatToCookModal isOpen onClose={() => router.push('/')} />
    </div>
  );
}
