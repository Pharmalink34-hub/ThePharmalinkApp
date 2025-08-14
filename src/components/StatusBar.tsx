
"use client";

import { useState, useEffect } from 'react';
import { Wifi, Battery } from 'lucide-react';

export function StatusBar() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      // Format time to be non-military (e.g., 3:30 PM)
      const hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const formattedHours = hours % 12 === 0 ? 12 : hours % 12;
      setTime(`${formattedHours}:${minutes} ${ampm}`);
    };

    updateClock();
    const timerId = setInterval(updateClock, 1000 * 30); // Update every 30 seconds

    return () => clearInterval(timerId);
  }, []);

  return (
    <div className="flex justify-between items-center px-4 py-1 bg-background text-foreground text-xs font-semibold font-mono sticky top-0 z-20">
      <span>{time}</span>
      <div className="flex items-center gap-2">
        <Wifi className="h-4 w-4" />
        <div className="flex items-center gap-0.5">
            <span>100%</span>
            <Battery className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
