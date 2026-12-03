'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

const sizeClasses = {
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-7xl',
  xl: 'max-w-[90rem]',
  full: 'max-w-full',
};

export function Container({ children, className, size = 'lg' }: ContainerProps) {
  return (
    <div className={cn('mx-auto px-4 sm:px-6 lg:px-8', sizeClasses[size], className)}>
      {children}
    </div>
  );
}

export function Section({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('py-8 sm:py-12 lg:py-16', className)}>
      {children}
    </section>
  );
}

export function Card({ children, className, pressed = false, style }: { children: React.ReactNode; className?: string; pressed?: boolean; style?: React.CSSProperties }) {
  return (
    <div className={cn(
      'bg-clay rounded-clay-xl shadow-clay border border-clay-dark transition-all duration-200',
      pressed && 'shadow-clay-pressed',
      className
    )} style={style}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('px-6 py-4 border-b border-clay-dark', className)}>
      {children}
    </div>
  );
}

export function CardContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('px-6 py-4', className)}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('px-6 py-4 border-t border-clay-dark bg-clay-dark/50 rounded-b-clay-xl', className)}>
      {children}
    </div>
  );
}