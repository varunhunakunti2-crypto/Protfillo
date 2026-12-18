<template>
  <div v-if="isVisible" class="intro-loader" aria-hidden="true">
    <div class="intro-tiles">
      <div class="intro-tile" :class="{ 'is-exiting': isExiting }"></div>
      <div class="intro-tile" :class="{ 'is-exiting': isExiting }"></div>
      <div class="intro-tile" :class="{ 'is-exiting': isExiting }"></div>
      <div class="intro-tile" :class="{ 'is-exiting': isExiting }"></div>
      <div
        class="intro-tile"
        :class="{ 'is-exiting': isExiting }"
        @animationend="onTileExitEnd"
      ></div>
    </div>
    <div
      class="intro-title"
      :class="{ 'is-ready': isTitleReady, 'is-exiting': isExiting }"
    >
      <div class="title-row">
        <div class="title-charts-cont"><span class="seg-1">V</span></div>
        <div class="title-charts-cont">
          <span class="seg-2" @animationend="onSlideEnd">ARUN</span>
        </div>
        <div class="title-space">&nbsp;</div>
        <div class="title-charts-cont"><span class="seg-3">S</span></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";

const emit = defineEmits(["done"]);

const isVisible = ref(true);
const isTitleReady = ref(false);
const isExiting = ref(false);

let previousOverflow = "";
let revealTimer = null;
let slideFallbackTimer = null;
let exitFallbackTimer = null;
let hasTriggeredExit = false;

const clearTimers = () => {
  if (revealTimer) {
    clearTimeout(revealTimer);
    revealTimer = null;
  }
  if (slideFallbackTimer) {
    clearTimeout(slideFallbackTimer);
    slideFallbackTimer = null;
  }
  if (exitFallbackTimer) {
    clearTimeout(exitFallbackTimer);
    exitFallbackTimer = null;
  }
};

const waitForIntroFont = async () => {
  if (!("fonts" in document) || !document.fonts) return;

  try {
    await Promise.race([
      document.fonts.load('400 1em "Caprasimo-Regular"'),
      new Promise((resolve) => setTimeout(resolve, 300)),
    ]);
  } catch {
    // Continue intro even if Font Loading API is unsupported or fails.
  }
};

const finishIntro = () => {
  if (!isVisible.value) return;
  clearTimers();
  isVisible.value = false;
  document.body.style.overflow = previousOverflow;
  emit("done");
};

const startExit = () => {
  if (hasTriggeredExit || !isVisible.value) return;
  hasTriggeredExit = true;
  if (slideFallbackTimer) {
    clearTimeout(slideFallbackTimer);
    slideFallbackTimer = null;
  }

  isExiting.value = true;

  // Keep content reveal synchronized with the wipe so production chunk timing
  // does not create a visible pop/flicker behind the tiles.
  revealTimer = setTimeout(() => {
    window.dispatchEvent(new CustomEvent("intro:reveal"));
  }, 100);

  // Safety fallback in case animationend doesn't fire (e.g. background tab).
  exitFallbackTimer = setTimeout(finishIntro, 1100);
};

const onSlideEnd = (event) => {
  if (!event.animationName.startsWith("intro-slide-left")) return;
  startExit();
};

const onTileExitEnd = (event) => {
  if (!event.animationName.startsWith("intro-tile-wipe")) return;
  finishIntro();
};

onMounted(async () => {
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.dispatchEvent(new CustomEvent("intro:reveal"));
    finishIntro();
    return;
  }

  await waitForIntroFont();
  if (!isVisible.value) return;

  isTitleReady.value = true;
  // Safety fallback in case animationend is skipped.
  slideFallbackTimer = setTimeout(startExit, 1350);
});

onBeforeUnmount(() => {
  clearTimers();
  document.body.style.overflow = previousOverflow;
});
</script>

<style scoped>
.intro-loader {
  position: fixed;
  inset: 0;
  z-index: 200;
  overflow: hidden;
  contain: strict;
}

.intro-tiles {
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
}

.intro-tile {
  position: absolute;
  left: 0;
  width: 100%;
  height: 20.5%;
  background-color: #ffffff;
  backface-visibility: hidden;
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

.intro-tile:nth-child(1) {
  top: 0%;
}
.intro-tile:nth-child(2) {
  top: 20%;
}
.intro-tile:nth-child(3) {
  top: 40%;
}
.intro-tile:nth-child(4) {
  top: 60%;
}
.intro-tile:nth-child(5) {
  top: 80%;
}

.intro-tile.is-exiting {
  animation: intro-tile-wipe 0.68s cubic-bezier(0.65, 0, 0.35, 1) forwards;
}

.intro-tile.is-exiting:nth-child(1) {
  animation-delay: 0s;
}
.intro-tile.is-exiting:nth-child(2) {
  animation-delay: 0.06s;
}
.intro-tile.is-exiting:nth-child(3) {
  animation-delay: 0.12s;
}
.intro-tile.is-exiting:nth-child(4) {
  animation-delay: 0.18s;
}
.intro-tile.is-exiting:nth-child(5) {
  animation-delay: 0.24s;
}

.intro-title {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate3d(-50%, -50%, 0);
  z-index: 2;
  pointer-events: none;
  opacity: 0;
  will-change: opacity;
}

.intro-title.is-ready {
  opacity: 1;
  transition: opacity 0.22s ease-out;
}

.intro-title.is-exiting {
  opacity: 0;
  transition: opacity 0.22s ease-out;
}

.title-row {
  display: flex;
}

.title-charts-cont {
  display: inline-flex;
  overflow: hidden;
}

.title-charts-cont span {
  display: inline-block;
  font-family: "Caprasimo-Regular", "Oxanium", sans-serif;
  font-weight: 400;
  text-transform: uppercase;
  font-size: clamp(2.2rem, 5.5vw, 4rem);
  letter-spacing: -0.02em;
  line-height: 1;
  color: #000;
  white-space: nowrap;
  backface-visibility: hidden;
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

.intro-title.is-ready .seg-1 {
  animation: intro-slide-right 1.1s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.intro-title.is-ready .seg-2 {
  animation: intro-slide-left 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.06s both;
}

.intro-title.is-ready .seg-3 {
  animation: intro-slide-right 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.06s both;
}

.title-space {
  font-size: clamp(2.2rem, 5.5vw, 4rem);
  width: 0.3em;
}

@keyframes intro-slide-right {
  0% {
    transform: translate3d(115%, 0, 0);
  }
  100% {
    transform: translate3d(0, 0, 0);
  }
}

@keyframes intro-slide-left {
  0% {
    transform: translate3d(-115%, 0, 0);
  }
  100% {
    transform: translate3d(0, 0, 0);
  }
}

@keyframes intro-tile-wipe {
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(-102%, 0, 0);
  }
}

@media (max-width: 640px) {
  .title-charts-cont span {
    font-size: clamp(1.8rem, 10vw, 2.8rem);
  }
  .title-space {
    font-size: clamp(1.8rem, 10vw, 2.8rem);
  }
}
</style>
