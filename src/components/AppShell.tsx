'use client';

import React from 'react';
import { MotionConfig } from 'motion/react';
import { CartProvider } from './CartContext';
import { IntroCurtain } from './IntroCurtain';
import { Header } from './Header';
import { CartDrawer } from './CartDrawer';
import { Footer } from './Footer';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <IntroCurtain />
        <div className="flex min-h-screen flex-col">
          <Header />
          <main className="flex-1 pt-18">{children}</main>
          <Footer />
        </div>
        <CartDrawer />
      </CartProvider>
    </MotionConfig>
  );
}
