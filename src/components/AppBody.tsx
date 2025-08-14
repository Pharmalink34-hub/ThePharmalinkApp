
"use client";

import { useFontSize } from "@/context/FontSizeContext";
import { cn } from "@/lib/utils";

export function AppBody({ children }: { children: React.ReactNode }) {
  const { fontSize } = useFontSize();

  return (
    <div className={cn('font-body antialiased', fontSize)}>
        {children}
    </div>
  );
}
