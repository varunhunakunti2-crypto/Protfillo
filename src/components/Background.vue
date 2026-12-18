<template>
  <div class="bg-wrap" aria-hidden="true">
    <div ref="el" class="bg-lottie"></div>
    <div class="bg-overlay"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import nightSky from "@/assets/lottie/night-sky.json";
import { loadLottie } from "@/composables/loadLottie";

const LOTTIE_SPEED = 0.8;
const LOTTIE_RENDERER = "svg";
const LOTTIE_RENDERER_SETTINGS = {
  preserveAspectRatio: "xMidYMid slice",
  progressiveLoad: true,
};

const el = ref(null);
let anim = null;
let onIntroReveal = null;
let onVisibilityChange = null;

onMounted(async () => {
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let loaderActive = Boolean(document.querySelector('.intro-loader'));
  // Shape-only animation: the light player is half the size of the full build.
  const lottie = await loadLottie();
  if (!el.value) return;

  anim = lottie.loadAnimation({
    container: el.value,
    renderer: LOTTIE_RENDERER,
    loop: true,
    autoplay: !loaderActive && !reducedMotion,
    animationData: nightSky,
    rendererSettings: LOTTIE_RENDERER_SETTINGS,
  });

  // Slightly slower playback keeps the background calm and unobtrusive.
  anim.setSpeed(isMobile ? 0.5 : LOTTIE_SPEED);
  if (reducedMotion) anim.goToAndStop(0, true);

  if (loaderActive) {
    onIntroReveal = () => {
      loaderActive = false;
      if (!reducedMotion) anim?.play();
      window.removeEventListener("intro:reveal", onIntroReveal);
      onIntroReveal = null;
    };
    window.addEventListener("intro:reveal", onIntroReveal);
  }

  // A full-screen SVG animation should never keep rendering in a hidden tab.
  if (!reducedMotion) {
    onVisibilityChange = () => {
      if (!anim) return;
      if (document.hidden) anim.pause();
      else if (!loaderActive) anim.play();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
  }
});

onBeforeUnmount(() => {
  if (onIntroReveal) {
    window.removeEventListener("intro:reveal", onIntroReveal);
    onIntroReveal = null;
  }
  if (onVisibilityChange) {
    document.removeEventListener("visibilitychange", onVisibilityChange);
    onVisibilityChange = null;
  }
  anim?.destroy();
  anim = null;
});
</script>

<style scoped>
.bg-wrap {
  position: fixed;
  inset: 0;
  z-index: -50;
  pointer-events: none;
  overflow: hidden;
}

.bg-lottie {
  /* Match the fixed wrapper exactly; 100vw/100vh can overflow on
     scrollbars and mobile browser chrome. */
  width: 100%;
  height: 100%;
  filter: var(--theme-bg-filter) var(--theme-bg-shadow);
  mix-blend-mode: var(--theme-bg-blend);
  transform: scale(var(--theme-bg-scale));
  transform-origin: center;
}

.bg-lottie :deep(svg) {
  width: 100%;
  height: 100%;
}

.bg-overlay {
  position: absolute;
  inset: 0;
  background: var(--theme-bg-overlay);
}
</style>
