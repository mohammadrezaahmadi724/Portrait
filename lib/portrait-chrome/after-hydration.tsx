"use client";

import { useEffect } from "react";
import { pinScaleAnimationOnAnimationEnd, runHeroScaleEntrance } from "./hero-scale-animation";

declare global {
  interface Window {
    WOW?: new (opts: Record<string, unknown>) => { init: () => void };
  }
}

function applyDataBackgrounds() {
  document.querySelectorAll("[data-background]").forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    const bg = el.getAttribute("data-background");
    if (bg) el.style.backgroundImage = `url(${bg})`;
  });
}

function initWow() {
  const WowCtor = window.WOW;
  if (!WowCtor) return false;
  try {
    new WowCtor({
      boxClass: "wow",
      animateClass: "animated",
      offset: 0,
      mobile: true,
      live: true,
    }).init();
    return true;
  } catch {
    return false;
  }
}

function bootHeroAndWow() {
  applyDataBackgrounds();
  if (initWow()) {
    window.setTimeout(() => runHeroScaleEntrance(), 50);
    return true;
  }
  runHeroScaleEntrance();
  return false;
}

/** After hydrate: WOW for icon/cards; staged scale on title/subtitle/button (legacy HTML). */
export function PortraitAfterHydration() {
  useEffect(() => {
    pinScaleAnimationOnAnimationEnd();
    if (bootHeroAndWow()) return;

    let tries = 0;
    const id = window.setInterval(() => {
      tries += 1;
      if (bootHeroAndWow() || tries > 40) {
        window.clearInterval(id);
      }
    }, 50);

    return () => window.clearInterval(id);
  }, []);

  return null;
}