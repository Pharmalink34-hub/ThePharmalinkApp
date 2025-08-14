
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

type FontSize = 'text-sm' | 'text-base' | 'text-lg';

interface FontSizeContextType {
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
}

const FontSizeContext = createContext<FontSizeContextType | undefined>(undefined);

export const FontSizeProvider = ({ children }: { children: ReactNode }) => {
  const [fontSize, setFontSizeState] = useState<FontSize>('text-base');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const storedFontSize = localStorage.getItem('fontSize') as FontSize | null;
    if (storedFontSize) {
      setFontSizeState(storedFontSize);
    }
    setIsMounted(true);
  }, []);
  
  const setFontSize = useCallback((size: FontSize) => {
    localStorage.setItem('fontSize', size);
    setFontSizeState(size);
  }, []);

  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <FontSizeContext.Provider value={{ fontSize, setFontSize }}>
      {children}
    </FontSizeContext.Provider>
  );
};

export const useFontSize = (): FontSizeContextType => {
  const context = useContext(FontSizeContext);
  if (context === undefined) {
    throw new Error('useFontSize must be used within a FontSizeProvider');
  }
  return context;
};
