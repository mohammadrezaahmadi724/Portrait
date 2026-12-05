"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    WOW?: new (opts: Record<string, unknown>) => { init: () => void };
  }
}

function applyDataBackgrounds() {
  document.querySelectorAll("[data-background]").forEach((el) => {
    if (!(el instanceof HTMLElement)) {
      return;
    }
    const bg = el.getAttribute("data-background");
    if (bg) {
      el.style.backgroundImage = `url(${bg})`;
    }
  });
}

function initWow() {
  const WowCtor = window.WOW;
  if (!WowCtor) {
    return;
  }
  try {
    new WowCtor({
      boxClass: "wow",
      animateClass: "animated",
      offset: 0,
      mobile: true,
      live: true,
    }).init();
  } catch {
    /* main.js may have initialized already */
  }
}

function showHeroScaleAnimations() {
  document.querySelectorAll(".hero .scale-animation").forEach((el) => {
    el.classList.add("animated");
  });
}

function bootLegacyDom() {
  applyDataBackgrounds();
  initWow();
  showHeroScaleAnimations();
}

/** Runs once after React hydrates site chrome + page main. */
export function PortraitAfterHydration() {
  useEffect(() => {
    bootLegacyDom();
    const id = window.setTimeout(bootLegacyDom, 120);
    return () => window.clearTimeout(id);
  }, []);
  return null;
}