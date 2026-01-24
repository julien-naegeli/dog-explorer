'use client';

import { useEffect, useState } from 'react';
import {
  motion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { cn } from '@/lib/utils';

type SlidingNumberProps = {
  value: number;
  padStart?: boolean;
  decimalSeparator?: string;
  className?: string;
  suffix?: string;
  prefix?: string;
};

// Simple animated number display that doesn't use react-use-measure
export function SlidingNumber({
  value,
  padStart = false,
  className,
  suffix,
  prefix,
}: SlidingNumberProps) {
  const springValue = useSpring(0, {
    stiffness: 100,
    damping: 30,
    mass: 1,
  });

  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    springValue.set(value);
    const unsubscribe = springValue.on('change', (latest) => {
      setDisplayValue(Math.round(latest));
    });
    return unsubscribe;
  }, [springValue, value]);

  const formattedValue = padStart && displayValue < 10 
    ? `0${displayValue}` 
    : displayValue.toString();

  return (
    <span className={cn('inline-flex items-center font-mono tabular-nums', className)}>
      {prefix && <span>{prefix}</span>}
      <motion.span
        key={displayValue}
        initial={{ opacity: 0.5, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {formattedValue}
      </motion.span>
      {suffix && <span className="ml-0.5">{suffix}</span>}
    </span>
  );
}

// Simpler counter that animates from 0 to target
export function AnimatedCounter({
  value,
  className,
  suffix,
  prefix,
}: {
  value: number;
  className?: string;
  suffix?: string;
  prefix?: string;
}) {
  const springValue = useSpring(0, {
    stiffness: 100,
    damping: 30,
    mass: 1,
  });

  const displayValue = useTransform(springValue, (current) => 
    Math.round(current)
  );

  const [currentValue, setCurrentValue] = useState(0);

  useEffect(() => {
    springValue.set(value);
    const unsubscribe = displayValue.on('change', (latest) => {
      setCurrentValue(latest);
    });
    return unsubscribe;
  }, [springValue, displayValue, value]);

  return (
    <span className={cn('inline-flex items-center', className)}>
      {prefix}
      <span>{currentValue}</span>
      {suffix}
    </span>
  );
}

export default SlidingNumber;
