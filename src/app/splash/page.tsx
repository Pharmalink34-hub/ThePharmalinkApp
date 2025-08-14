
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PharmaLinkLogo } from '@/components/icons';

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/walkthrough');
    }, 3000); // 3 seconds

    return () => clearTimeout(timer); // Cleanup timer on component unmount
  }, [router]);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-primary overflow-hidden">
        {/* Decorative SVG Shapes */}
        <svg className="absolute top-0 left-0 w-full h-full text-primary-foreground/10" width="100%" height="100%" id="svg-background">
            <defs>
                <pattern id="p" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(45) scale(1)">
                    <g fill="currentColor" fontFamily="sans-serif" fontWeight="bold" fontSize="24">
                        <path d="M0 10 L10 0 L40 30 L70 0 L80 10 L50 40 L80 70 L70 80 L40 50 L10 80 L0 70 L30 40 z" />
                        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fill="currentColor" dy=".1em">P</text>
                    </g>
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#p)" opacity="0.2" />
        </svg>

        <div className="z-10 flex flex-col items-center justify-center text-center">
             <div className="flex items-center gap-3">
                <PharmaLinkLogo className="h-12 w-12 text-primary-foreground" />
                <h1 className="text-5xl font-bold text-primary-foreground">PharmaLink</h1>
            </div>
            <p className="text-lg text-primary-foreground/90 mt-2">Your Health Companion</p>
        </div>
    </div>
  );
}
