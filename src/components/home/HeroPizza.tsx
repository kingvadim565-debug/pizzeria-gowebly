"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const HERO_IMAGES = [
  { src: "/images/hero/hero-1.webp", alt: "" },
  { src: "/images/hero/hero-2.webp", alt: "" },
  { src: "/images/hero/hero-3.webp", alt: "" },
  { src: "/images/hero/hero-4.webp", alt: "" },
];

const SWAP_INTERVAL_MS = 6000;

/**
 * Rotator pizzy w hero: crossfade z delikatnym „dokręceniem” koła
 * co ~6 s. Przy prefers-reduced-motion zostaje samo przenikanie.
 */
export function HeroPizza() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setActive((current) => (current + 1) % HERO_IMAGES.length),
      SWAP_INTERVAL_MS,
    );
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative size-[34rem] overflow-hidden rounded-full shadow-2xl shadow-tekst/40 ring-8 ring-karta xl:size-[40rem]">
      {HERO_IMAGES.map((image, index) => (
        <motion.div
          key={image.src}
          className="absolute inset-0"
          initial={false}
          animate={{
            opacity: index === active ? 1 : 0,
            rotate: reduceMotion ? 0 : index === active ? 0 : 20,
          }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image
            src={image.src}
            alt={image.alt}
            width={1000}
            height={1000}
            priority={index === 0}
            className="size-full object-cover"
          />
        </motion.div>
      ))}
    </div>
  );
}
