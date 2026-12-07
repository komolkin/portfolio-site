"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { BROWSE_CATEGORIES, categoryIcon, type BrowseCategory } from "./SearchDiscovery";

const iconPositions = [
  { x: -49, y: 8, rotate: -12, zIndex: 0 },
  { x: 0, y: 0, rotate: 0, zIndex: 1 },
  { x: 49, y: 8, rotate: 12, zIndex: 0 },
] as const;

export default function CategoryEmptyArtwork() {
  const reducedMotion = useReducedMotion();
  const [categories] = useState(() => {
    const available = Object.keys(BROWSE_CATEGORIES) as BrowseCategory[];
    return iconPositions.map(() => available.splice(Math.floor(Math.random() * available.length), 1)[0]);
  });

  return (
    <div aria-hidden className="relative mb-2.5 h-[106px] w-48 shrink-0">
      {categories.map((category, index) => {
        const { x, y, rotate, zIndex } = iconPositions[index];
        return (
          <motion.div
            key={category}
            className="absolute left-1/2 top-3 -ml-[38px] size-[76px]"
            style={{ zIndex }}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.92, x: 0, y: 8, rotate: 0 }}
            animate={{ opacity: 1, scale: 1, x, y, rotate }}
            transition={reducedMotion ? { duration: 0 } : { delay: 0.06, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={categoryIcon(category)}
              alt=""
              width={76}
              height={76}
              unoptimized
              className="size-full object-contain drop-shadow-[0_3px_4px_rgba(0,0,0,0.18)]"
            />
          </motion.div>
        );
      })}
    </div>
  );
}
