<template>
  <IntroLoader v-if="showLoader" @done="onIntroDone" />
  <ScrollIndicator v-if="showScrollIndicator" />
  <Background />
  <div class="noise-overlay" aria-hidden="true"></div>
  <Navbar />
  <div class="page-transition" :class="{ 'is-active': isPageTransitioning }" aria-hidden="true">
    <div class="wipe-panel panel-1"></div>
    <div class="wipe-panel panel-2"></div>
    <div class="wipe-panel panel-3"></div>
    <div class="wipe-panel panel-4"></div>
  </div>
  <RouterView />
  <ChatBot />
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, provide, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Navbar from "./components/Navbar.vue";
import Background from "./components/Background.vue";
import ScrollIndicator from "./components/ScrollIndicator.vue";
import IntroLoader from "./components/IntroLoader.vue";
import ChatBot from "./components/ChatBot.vue";

const showLoader = ref(true);
const route = useRoute();
const router = useRouter();
const showScrollIndicator = computed(() =>
  route.name === "home" || route.name === "project-progress"
);
const isPageTransitioning = ref(false);
let transitionTimers = [];
let lenisInstance = null;
let tickerCallback = null;
let visibilityHandler = null;
let introRevealHandler = null;

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const onIntroDone = () => {
  showLoader.value = false;
  if (lenisInstance && !document.hidden) {
    lenisInstance.start();
  }
};

onMounted(() => {
  gsap.registerPlugin(ScrollTrigger);

  // Reduced-motion users get native scrolling; ScrollTrigger still listens to
  // the native scroll event, so every section keeps working.
  if (!prefersReducedMotion()) {
    // Initialize Lenis with smooth momentum physics
    lenisInstance = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
      infinite: false,
    });

    window.__lenis = lenisInstance;

    if (showLoader.value) {
      lenisInstance.stop();
    }

    // Synchronize Lenis scroll with GSAP ScrollTrigger
    lenisInstance.on("scroll", ScrollTrigger.update);

    tickerCallback = (time) => {
      lenisInstance.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(500, 33);

    // Don't burn frames animating scroll in a background tab.
    visibilityHandler = () => {
      if (!lenisInstance) return;
      if (document.hidden) {
        lenisInstance.stop();
      } else if (!showLoader.value && !isPageTransitioning.value) {
        lenisInstance.start();
      }
    };
    document.addEventListener("visibilitychange", visibilityHandler);
  }
});

onBeforeUnmount(() => {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }
  if (visibilityHandler) {
    document.removeEventListener("visibilitychange", visibilityHandler);
    visibilityHandler = null;
  }
  if (introRevealHandler) {
    window.removeEventListener("intro:reveal", introRevealHandler);
    introRevealHandler = null;
  }
  transitionTimers.forEach((timer) => window.clearTimeout(timer));
  transitionTimers = [];
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
    window.__lenis = null;
  }
});

const startPageTransition = (onMidpoint) => {
  if (isPageTransitioning.value) return;
  if (prefersReducedMotion()) {
    if (typeof onMidpoint === "function") onMidpoint();
    return;
  }
  isPageTransitioning.value = true;
  if (window.__lenis) {
    window.__lenis.stop();
  }
  transitionTimers.forEach((timer) => window.clearTimeout(timer));
  transitionTimers = [];

  transitionTimers.push(
    window.setTimeout(() => {
      // Scroll to top while panels cover the screen
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      if (typeof onMidpoint === "function") onMidpoint();
    }, 580)
  );

  transitionTimers.push(
    window.setTimeout(() => {
      isPageTransitioning.value = false;
      if (window.__lenis) {
        window.__lenis.start();
      }
    }, 1350)
  );
};

provide("startPageTransition", startPageTransition);

// Automate routing page transition
router.beforeEach((to, from, next) => {
  if (!from.name) {
    next();
    return;
  }
  
  if (isPageTransitioning.value) {
    next();
    return;
  }

  startPageTransition(() => {
    next();
  });
});

// Restore scroll position while the intro tiles still cover the screen.
introRevealHandler = () => {
  const saved = sessionStorage.getItem("scrollY");
  if (saved === null) return;
  sessionStorage.removeItem("scrollY");
  // Briefly lift the overflow lock so scrollTo can take effect.
  const prev = document.body.style.overflow;
  document.body.style.overflow = "";
  const targetY = parseInt(saved, 10);
  if (window.__lenis) {
    window.__lenis.scrollTo(targetY, { immediate: true });
  } else {
    window.scrollTo({ top: targetY, behavior: "instant" });
  }
  document.body.style.overflow = prev;
  window.removeEventListener("intro:reveal", introRevealHandler);
  introRevealHandler = null;
};
window.addEventListener("intro:reveal", introRevealHandler);
</script>

<style>
/* Multi-panel wipe transition */
.page-transition {
  position: fixed;
  inset: 0;
  z-index: 98;
  pointer-events: none;
}

.wipe-panel {
  position: fixed;
  inset: 0;
  transform: translateY(100%);
}

.panel-1 { background: #292524; }
.panel-2 { background: #57534e; }
.panel-3 { background: #a39e93; }
.panel-4 { background: #d6cfc4; }

:root[data-theme="dark"] .panel-1 { background: #1a1a1a; }
:root[data-theme="dark"] .panel-2 { background: #404040; }
:root[data-theme="dark"] .panel-3 { background: #6b6b6b; }
:root[data-theme="dark"] .panel-4 { background: #9a9a9a; }

.page-transition.is-active .wipe-panel {
  animation: panelWipe 1.1s ease-in-out forwards;
}

.page-transition.is-active .panel-1 { animation-delay: 0s; }
.page-transition.is-active .panel-2 { animation-delay: 0.08s; }
.page-transition.is-active .panel-3 { animation-delay: 0.16s; }
.page-transition.is-active .panel-4 { animation-delay: 0.24s; }

@keyframes panelWipe {
  0% {
    transform: translateY(100%);
  }
  45% {
    transform: translateY(0%);
  }
  55% {
    transform: translateY(0%);
  }
  100% {
    transform: translateY(-100%);
  }
}

/* Hide native scrollbars so the custom indicator is the only one visible */
html,
body {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

html::-webkit-scrollbar,
body::-webkit-scrollbar {
  width: 0;
  height: 0;
}

/* Dynamic Noise Overlay */
.noise-overlay {
  position: fixed;
  /* 150% is enough for the ±15% keyframe travel; a 300% layer costs 4x the
     texture memory and repaint work on every step. */
  inset: -25%;
  width: 150%;
  height: 150%;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
  opacity: 0.025;
  pointer-events: none;
  z-index: 99;
  contain: paint;
  will-change: transform;
  animation: noiseAnimation 1.2s steps(4) infinite;
}

@media (prefers-reduced-motion: reduce) {
  .noise-overlay {
    animation: none;
    inset: 0;
    width: 100%;
    height: 100%;
  }
}

@keyframes noiseAnimation {
  0% { transform: translate(0, 0); }
  10% { transform: translate(-5%, -5%); }
  20% { transform: translate(-10%, 5%); }
  30% { transform: translate(5%, -10%); }
  40% { transform: translate(-5%, 15%); }
  50% { transform: translate(-10%, 5%); }
  60% { transform: translate(15%, -5%); }
  70% { transform: translate(0%, 10%); }
  80% { transform: translate(-15%, 15%); }
  90% { transform: translate(10%, -5%); }
  100% { transform: translate(5%, 5%); }
}
</style>
