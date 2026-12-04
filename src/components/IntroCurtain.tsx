'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';

export function IntroCurtain() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let hideTimer: number | undefined;
    let showTimer: number | undefined;
    try {
      const seen = window.sessionStorage.getItem('almadina_intro_seen');
      if (!seen) {
        showTimer = window.setTimeout(() => {
          setVisible(true);
        }, 0);
        hideTimer = window.setTimeout(() => {
          setVisible(false);
          window.sessionStorage.setItem('almadina_intro_seen', '1');
        }, 1450);
      }
    } catch {
      // ignore sessionStorage failure
    }
    return () => {
      if (showTimer) window.clearTimeout(showTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      window.sessionStorage.setItem('almadina_intro_seen', '1');
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }}
          onClick={dismiss}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0B0C] cursor-pointer select-none"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <div className="relative h-28 w-28 overflow-hidden rounded-full border border-[#C9A45C]/60 bg-white p-1 shadow-2xl">
              <Image
                src="/assets/aistudio/logoalmadina_caba3403.jpg"
                alt="Al Madina Boucherie"
                fill
                priority
                referrerPolicy="no-referrer"
                className="object-contain p-1"
              />
            </div>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 h-px w-44 origin-center bg-gradient-to-r from-transparent via-[#C9A45C] to-transparent"
            />

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="mt-4 font-serif text-2xl tracking-[0.28em] text-[#DFC07C]"
            >
              AL MADINA
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="mt-1 text-xs tracking-[0.22em] text-[#F7F4EE]/60"
            >
              BOUCHERIE ARTISANALE
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
