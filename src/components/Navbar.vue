<template>
  <div>
    <nav
      :class="[
        'absolute top-0 left-0 z-[90] w-full p-5 text-[color:var(--theme-text-strong)] transition-all duration-300',
        'lg:px-28 px-5',
        'bg-transparent',
        hasShadow ? '' : 'shadow-none',
        isReady ? 'lg:translate-y-0 lg:opacity-100' : 'lg:-translate-y-8 lg:opacity-0'
      ]"
    >
      <div class="container mx-auto">
        <div class="relative flex items-center lg:grid lg:grid-cols-3 lg:items-center">
          <!-- Logo -->
          <div
            v-if="!isProjectPage"
            :class="[
              'group flex w-fit items-center gap-1 cursor-pointer origin-center transition-all duration-300 hover:scale-103 active:scale-95 lg:justify-self-start magnetic-nav',
              'opacity-100',
              isOpen ? 'safe-anchor lg:static fixed left-5 top-5 z-[101]' : 'lg:static'
            ]"
            @click="handleLogoClick"
          >
            <span 
              class="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[color:var(--theme-text-strong)] to-gray-400 transition-all duration-300 hover:scale-[1.03] hover:from-white hover:to-gray-300" 
              style="font-family: 'Playfair Display', serif; letter-spacing: -0.02em;"
            >
              <span class="nav-name-word">Varun</span>&nbsp;<span class="nav-name-word">S</span>
            </span>
          </div>

          <!-- Desktop nav -->
          <div v-if="!isProjectPage" class="hidden lg:block lg:justify-self-center">
            <ul class="flex items-center gap-x-8 font-semibold text-[15px] lg:text-[16px]">
              <li
                v-for="item in sections"
                :key="item.id"
                class="group"
              >
                <button class="nav-link magnetic-nav text-[16.5px] lg:text-[17.5px] tracking-wide font-semibold hover:text-[color:var(--theme-text-hover)] transition-colors cursor-pointer" @click="scrollToSection(item.targetId ?? item.id)">
                  {{ item.label }}
                </button>
                <span class="nav-underline mt-1 block h-[2.5px] w-0 bg-[color:var(--theme-text-strong)] transition-all duration-300 group-hover:w-full"></span>
              </li>
            </ul>
          </div>

          <!-- Desktop resume + mobile toggle -->
          <div class="ml-auto flex items-center gap-3 lg:ml-0 lg:justify-self-end">

            <!-- Desktop Resume -->
            <label v-if="!isProjectPage" class="ui-switch hidden lg:inline-flex mr-5 desktop-switch magnetic-nav">
              <input v-model="isDark" type="checkbox" aria-label="Toggle theme" />
              <div class="slider">
                <div class="circle"></div>
              </div>
            </label>

            <!-- Desktop Resume Dropdown -->
            <div
              v-if="!isProjectPage"
              class="resume-dropdown hidden lg:block relative"
              ref="desktopResumeDropdown"
              @mouseenter="setResumeHover(true)"
              @mouseleave="setResumeHover(false)"
              @focusin="openResumeDropdown"
              @focusout="closeResumeDropdown"
            >
              <button
                type="button"
                class="group relative px-4 py-2 font-medium magnetic-nav"
                :class="{ 'is-open': isResumeDropdownActive }"
                @keydown.escape="closeResumeDropdown"
                aria-haspopup="true"
                :aria-expanded="isResumeDropdownActive"
              >
                <span
                  class="absolute inset-0 h-full w-full translate-x-1 translate-y-1 bg-[color:var(--theme-resume-border)] transition duration-200 ease-out"
                  :class="isResumeDropdownActive ? 'translate-x-0 translate-y-0' : 'group-hover:translate-x-0 group-hover:translate-y-0'"
                ></span>
                <span
                  class="absolute inset-0 h-full w-full border-2 border-[color:var(--theme-resume-border)] bg-[color:var(--theme-resume-bg)] transition-colors duration-200"
                  :class="isResumeDropdownActive ? 'bg-[color:var(--theme-resume-hover-bg)]' : 'group-hover:bg-[color:var(--theme-resume-hover-bg)]'"
                ></span>
                <span
                  class="relative flex items-center gap-x-3 transition-colors duration-200"
                  :class="isResumeDropdownActive ? 'text-[color:var(--theme-resume-hover-text)]' : 'text-[color:var(--theme-resume-text)] group-hover:text-[color:var(--theme-resume-hover-text)]'"
                >
                  <span class="resume-label">{{ t('nav.resume') }}</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-4 w-4 transition-transform duration-200"
                    :class="{ 'rotate-180': isResumeDropdownActive }"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </button>
              <!-- Dropdown Menu -->
              <div
                class="resume-dropdown-menu absolute top-full left-0 w-full mt-1 overflow-hidden"
                :class="isResumeDropdownActive ? 'is-visible' : ''"
              >
                <div class="resume-dropdown-content">
                  <a
                    :href="resumeLinks.en"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="resume-dropdown-item group"
                    @click.prevent="openResume(resumeLinks.en)"
                    @keydown.escape="closeResumeDropdown"
                  >
                    <span class="resume-dropdown-item-bg"></span>
                    <span class="resume-dropdown-item-text">{{ t('nav.resumeEnglish') }}</span>
                  </a>

                </div>
              </div>
            </div>

            <!-- Mobile menu toggle - Lottie Hamburger -->
          </div>
        </div>
      </div>
    </nav>

    <button
      class="fixed top-5 right-[clamp(1.5rem,5vw,4rem)] z-[100] scale-110 cursor-pointer hamburger-btn magnetic-nav"
      :class="isProjectPage ? '' : 'lg:hidden'"
      @click="toggleMenu"
      aria-label="Toggle menu"
      :aria-expanded="isOpen"
    >
      <div ref="menuIconEl" class="w-8 h-8 hamburger-icon" :class="{ 'is-hidden': !hasMenuAnim }"></div>
      <svg
        v-if="!hasMenuAnim"
        class="hamburger-fallback"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M4 7h16M4 12h16M4 17h16" />
      </svg>
    </button>

    <!-- Expanding Circle Overlay - Dark Theme -->
    <div
      :class="[
        'fixed z-[55] rounded-full pointer-events-none menu-circle-bg',
        isProjectPage ? '' : 'lg:hidden',
        isOpen ? 'menu-circle-open' : 'menu-circle-closed'
      ]"
      :style="{
        top: 'calc(1.25rem + 20px)',
        right: 'calc(1.25rem + 20px)',
        width: '300vmax',
        height: '300vmax'
      }"
    ></div>

    <!-- Mobile Menu -->
    <div
      :class="[
        'fixed top-0 right-0 w-full h-[100dvh] overflow-y-auto overflow-x-hidden overscroll-contain py-20 z-[56] flex text-[color:var(--theme-text-muted)]',
        isProjectPage ? '' : 'lg:hidden',
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      ]"
    >
      <div
        :class="[
          'mobile-menu-bg',
          isOpen ? 'opacity-100' : 'opacity-0'
        ]"
        :style="{
          transition: isOpen ? 'opacity 0.4s ease-out' : 'opacity 0.2s ease-in'
        }"
        aria-hidden="true"
      >
        <div ref="menuBgEl" class="mobile-menu-lottie"></div>
        <div class="mobile-menu-overlay"></div>
      </div>

      <ul class="relative z-10 m-auto flex flex-col gap-5 sm:gap-8 text-center py-8">
        <li
          v-for="(item, index) in mobileSections"
          :key="item.id"
          class="menu-item-animate"
          :class="[
            isOpen ? 'menu-item-visible' : 'menu-item-hidden'
          ]"
          :style="{
            transitionDelay: isOpen ? `${200 + (index * 60)}ms` : '0ms'
          }"
        >
          <button
            @click="scrollToSection(item.targetId ?? item.id)"
            class="mobile-nav-link text-[clamp(1.35rem,6vw,1.75rem)] font-light tracking-[0.14em] sm:tracking-[0.18em] text-[color:var(--theme-text-muted)] hover:text-[color:var(--theme-text-strong)] transition-colors duration-200 transition-transform hover:scale-105 cursor-pointer"
          >
            {{ item.label }}
          </button>
        </li>

        <!-- Mobile Resume Dropdown in Menu -->
        <li
          class="menu-item-animate mt-6"
          :class="[
            isOpen ? 'menu-item-visible' : 'menu-item-hidden'
          ]"
          :style="{
            transitionDelay: isOpen ? `${200 + (mobileSections.length * 60)}ms` : '0ms'
          }"
        >
          <div class="resume-dropdown-mobile" ref="mobileResumeDropdown">
            <button
              type="button"
              class="group resume-link relative inline-block px-6 py-3 font-medium transition-transform duration-200"
              :class="{ 'is-open': isMobileResumeDropdownOpen }"
              @click="toggleMobileResumeDropdown"
              aria-haspopup="true"
              :aria-expanded="isMobileResumeDropdownOpen"
            >
              <span
                class="absolute inset-0 h-full w-full resume-layer resume-layer-shadow translate-x-1 translate-y-1 bg-[color:var(--theme-resume-border)] transition duration-200 ease-out"
                :class="isMobileResumeDropdownOpen ? 'translate-x-0 translate-y-0' : 'group-hover:translate-x-0 group-hover:translate-y-0'"
              ></span>
              <span
                class="absolute inset-0 h-full w-full resume-layer resume-layer-base border-2 border-[color:var(--theme-resume-border)] bg-[color:var(--theme-resume-bg)] transition-colors duration-200"
                :class="isMobileResumeDropdownOpen ? 'bg-[color:var(--theme-resume-hover-bg)]' : 'group-hover:bg-[color:var(--theme-resume-hover-bg)]'"
              ></span>
              <span
                class="relative flex items-center gap-x-3 transition-colors duration-200"
                :class="isMobileResumeDropdownOpen ? 'text-[color:var(--theme-resume-hover-text)]' : 'text-[color:var(--theme-resume-text)] group-hover:text-[color:var(--theme-resume-hover-text)]'"
              >
                <span class="resume-label">{{ t('nav.resume') }}</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-4 w-4 transition-transform duration-200"
                  :class="{ 'rotate-180': isMobileResumeDropdownOpen }"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </button>
            <!-- Mobile Dropdown Menu -->
            <div
              class="resume-dropdown-menu-mobile mt-3"
              :class="isMobileResumeDropdownOpen ? 'is-visible' : ''"
            >
              <div class="flex flex-col gap-2">
                <a
                  :href="resumeLinks.en"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="resume-dropdown-item-mobile"
                  @click.prevent="openResume(resumeLinks.en, true)"
                >
                  {{ t('nav.resumeEnglish') }}
                </a>

              </div>
            </div>
          </div>
        </li>

        <!-- Mobile Theme Switch -->
        <li
          class="menu-item-animate mt-5"
          :class="[
            isOpen ? 'menu-item-visible' : 'menu-item-hidden'
          ]"
          :style="{
            transitionDelay: isOpen ? `${240 + (mobileSections.length * 60)}ms` : '0ms'
          }"
        >
          <div class="flex items-center justify-center gap-6">

            <label class="ui-switch inline-flex">
              <input v-model="isDark" type="checkbox" aria-label="Toggle theme" />
              <div class="slider">
                <div class="circle"></div>
              </div>
            </label>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { makeMagnetic } from "@/composables/useMagnetic.js";
import { loadLottie } from "@/composables/loadLottie";
import hamburgerAnim from "@/assets/lottie/hamburger.json";
import nightSky from "@/assets/lottie/night-sky.json";

const hasShadow = ref(false);
const isOpen = ref(false);
const isReady = ref(false);
const isDark = ref(true);
const isResumeDropdownOpen = ref(false);
const isResumeDropdownHovering = ref(false);
const isMobileResumeDropdownOpen = ref(false);
const desktopResumeDropdown = ref(null);
const mobileResumeDropdown = ref(null);
const magneticCleanups = [];

const resumeLinks = {
  en: '/resume/first%20resume.pdf',
  ja: '/resume/resume-ja.pdf',
};

const sections = computed(() => [
  { id: "about", label: t("nav.about") },
  { id: "services", label: t("nav.services") },
  { id: "skills", label: t("nav.skills") },
  { id: "projects", label: t("nav.projects"), targetId: "projects" },
  { id: "contact", label: t("nav.contact") },
]);

const mobileSections = computed(() => [
  { id: "home", label: t("nav.home"), targetId: "home" },
  { id: "about", label: t("nav.about"), targetId: "about" },
  { id: "services", label: t("nav.services"), targetId: "services" },
  { id: "skills", label: t("nav.skills"), targetId: "skills" },
  { id: "projects", label: t("nav.projects"), targetId: "projects" },
  { id: "contact", label: t("nav.contact"), targetId: "contact" },
]);

const menuIconEl = ref(null);
const menuBgEl = ref(null);
const hasMenuAnim = ref(false);
let menuAnim = null;
let menuBgAnim = null;
let endFrame = 0;
const themeKey = "theme";
const localeKey = "locale";

const { t, locale } = useI18n();
const isJa = computed(() => locale.value === "ja");
const isResumeDropdownActive = computed(
  () => isResumeDropdownOpen.value || isResumeDropdownHovering.value
);
const router = useRouter();
const route = useRoute();
const isProjectPage = computed(() => route.name === "project-progress" || route.path.startsWith("/projects"));
const startPageTransition = inject("startPageTransition", null);

const toggleLocale = () => {
  locale.value = isJa.value ? "en" : "ja";
  localStorage.setItem(localeKey, locale.value);
  document.documentElement.setAttribute("lang", locale.value);
};

// Resume dropdown functions
const openResumeDropdown = () => {
  isResumeDropdownOpen.value = true;
};

const closeResumeDropdown = () => {
  isResumeDropdownOpen.value = false;
};

const setResumeHover = (next) => {
  isResumeDropdownHovering.value = next;
};

const toggleMobileResumeDropdown = () => {
  isMobileResumeDropdownOpen.value = !isMobileResumeDropdownOpen.value;
};

const closeMobileResumeDropdown = () => {
  isMobileResumeDropdownOpen.value = false;
};

const openResume = (url, isMobile = false) => {
  const newTab = window.open(url, "_blank", "noopener,noreferrer");
  if (newTab) {
    newTab.opener = null;
  }
  if (isMobile) {
    closeMobileResumeDropdown();
  } else {
    closeResumeDropdown();
  }
};

const handleClickOutside = (event) => {
  if (desktopResumeDropdown.value && !desktopResumeDropdown.value.contains(event.target)) {
    isResumeDropdownOpen.value = false;
  }
  if (mobileResumeDropdown.value && !mobileResumeDropdown.value.contains(event.target)) {
    isMobileResumeDropdownOpen.value = false;
  }
};

const applyTheme = () => {
  const theme = isDark.value ? "dark" : "light";
  const root = document.documentElement;

  root.classList.add("theme-switching");
  root.setAttribute("data-theme", theme);
  localStorage.setItem(themeKey, theme);

  window.setTimeout(() => {
    root.classList.remove("theme-switching");
  }, 60);
};

// Play icon animation on button click
const playIcon = (open) => {
  if (!menuAnim || endFrame <= 0) return;

  menuAnim.stop();
  menuAnim.playSegments(open ? [0, endFrame] : [endFrame, 0], true);
};

const handleScroll = () => {
  hasShadow.value = window.scrollY > 0;
  // Close dropdown on scroll
  if (isResumeDropdownOpen.value) {
    isResumeDropdownOpen.value = false;
  }
};

const handleResize = () => {
  // close mobile menu if switching to desktop
  if (window.innerWidth >= 1024) {
    isOpen.value = false;
    if (menuAnim) {
      menuAnim.goToAndStop(0, true);
    }
  }
};

const toggleMenu = () => {
  const next = !isOpen.value;
  isOpen.value = next;

  // animate on click
  playIcon(next);
};

const handleLogoClick = () => {
  if (isOpen.value) {
    isOpen.value = false;
    playIcon(false);
  }
  scrollToSection("home");
};

const scrollToSection = (id) => {
  if (isProjectPage.value) {
    const navigate = () => {
      router.push({ name: "home", query: { section: id } });
    };
    if (startPageTransition) {
      startPageTransition(navigate);
    } else {
      navigate();
    }
    if (isOpen.value) {
      isOpen.value = false;
      playIcon(false);
    }
    return;
  }
  const section = document.getElementById(id);
  if (!section) {
    // The current page has no such section (e.g. the 404 page).
    // Route back home, then scroll to the requested section.
    if (route.name !== "home") {
      const navigate = () => {
        router.push({ name: "home", query: { section: id } });
      };
      if (startPageTransition) {
        startPageTransition(navigate);
      } else {
        navigate();
      }
    }
    if (isOpen.value) {
      isOpen.value = false;
      playIcon(false);
    }
    return;
  }

  if (id === "about") {
    if (window.__lenis) {
      const offset = window.innerWidth < 1024 ? 0 : -window.innerHeight * 0.15;
      window.__lenis.scrollTo(section, { duration: 1.2, offset });
    } else {
      const block = window.innerWidth < 1024 ? "start" : "center";
      section.scrollIntoView({ behavior: "smooth", block });
    }
    if (isOpen.value) {
      isOpen.value = false;
      playIcon(false);
    }
    return;
  }

  if (window.__lenis) {
    window.__lenis.scrollTo(section, { duration: 1.2, offset: 0 });
  } else {
    section.scrollIntoView({ behavior: "smooth" });
  }

  // close with animation
  if (isOpen.value) {
    isOpen.value = false;
    playIcon(false);
  }
};

onMounted(async () => {
  document.documentElement.setAttribute("lang", locale.value);
  const storedTheme = localStorage.getItem(themeKey);
  if (storedTheme === "dark" || storedTheme === "light") {
    isDark.value = storedTheme === "dark";
  } else {
    isDark.value = true;
  }
  applyTheme();

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", handleResize, { passive: true });
  document.addEventListener("click", handleClickOutside);

  handleScroll();
  handleResize();

  // Initialize magnetic navbar elements
  const magneticEls = document.querySelectorAll(".magnetic-nav");
  magneticEls.forEach((el) => {
    const cleanup = makeMagnetic(el, { strength: 0.2 });
    if (cleanup) magneticCleanups.push(cleanup);
  });

  requestAnimationFrame(() => {
    isReady.value = true;
  });

  const lottie = await loadLottie();
  menuAnim = lottie.loadAnimation({
    container: menuIconEl.value,
    renderer: "svg",
    loop: false,
    autoplay: false,
    animationData: hamburgerAnim,
    rendererSettings: {
      progressiveLoad: false,
      hideOnTransparent: true,
    },
  });

  menuBgAnim = lottie.loadAnimation({
    container: menuBgEl.value,
    renderer: "svg",
    loop: true,
    autoplay: false,
    animationData: nightSky,
    rendererSettings: {
      preserveAspectRatio: "xMidYMid slice",
      progressiveLoad: true,
    },
  });

  menuBgAnim.setSpeed(0.8);

  menuAnim.setSubframe(true);
  menuAnim.setSpeed(2.2);

  const initMenuAnim = () => {
    if (hasMenuAnim.value) return;
    endFrame = Math.max(1, Math.floor(menuAnim.getDuration(true)) - 1);
    menuAnim.goToAndStop(0, true); // start closed
    hasMenuAnim.value = true;
  };

  menuAnim.addEventListener("DOMLoaded", initMenuAnim);
  menuAnim.addEventListener("data_ready", initMenuAnim);
});

watch(isDark, () => {
  applyTheme();
});

watch(isOpen, (open) => {
  if (!menuBgAnim) return;
  if (open) {
    menuBgAnim.play();
  } else {
    menuBgAnim.pause();
    // Close mobile resume dropdown when menu closes
    isMobileResumeDropdownOpen.value = false;
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", handleScroll);
  window.removeEventListener("resize", handleResize);
  document.removeEventListener("click", handleClickOutside);

  magneticCleanups.forEach((cleanup) => cleanup());

  menuAnim?.destroy();
  menuAnim = null;

  menuBgAnim?.destroy();
  menuBgAnim = null;
});
</script>

<style scoped>
nav {
  padding-top: calc(1.25rem + var(--safe-top));
}

@media (max-width: 1023px) {
  nav {
    padding-left: calc(1.25rem + var(--safe-left));
    padding-right: calc(1.25rem + var(--safe-right));
  }
}

.safe-anchor {
  top: calc(1.25rem + var(--safe-top));
}

.hamburger-btn {
  top: calc(1.25rem + var(--safe-top));
  right: calc(clamp(1.5rem, 5vw, 4rem) + var(--safe-right));
  min-width: 44px;
  min-height: 44px;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  transform: scale(1.1);
  contain: layout;
  color: var(--theme-text-soft);
}

.hamburger-btn:active {
  transform: scale(1);
}

.hamburger-icon {
  filter: none;
  position: relative;
  z-index: 100;
  contain: layout style;
  transform: translateZ(0);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.hamburger-icon :deep(path),
.hamburger-icon :deep(line),
.hamburger-icon :deep(rect),
.hamburger-icon :deep(circle) {
  stroke: var(--theme-text-soft) !important;
  fill: var(--theme-text-soft) !important;
}

.hamburger-icon.is-hidden {
  opacity: 0;
}

.hamburger-fallback {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  fill: none;
  color: var(--theme-text-soft);
  filter: none;
}

.hamburger-icon :deep(canvas),
.hamburger-icon :deep(svg) {
  width: 100% !important;
  height: 100% !important;
  display: block !important;
}

.mobile-menu-bg {
  /* fixed (not absolute) so it stays put when the menu scrolls on
     short viewports. */
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  transform: translateZ(0);
  will-change: opacity;
}

.mobile-menu-lottie {
  width: 100%;
  height: 100%;
  opacity: 0.7;
}

.mobile-menu-lottie :deep(svg) {
  width: 100%;
  height: 100%;
}

.mobile-menu-overlay {
  position: absolute;
  inset: 0;
  background: var(--theme-menu-overlay);
}

.ui-switch {
  --switch-bg: var(--theme-switch-bg);
  --switch-width: 42px;
  --switch-height: 18px;
  --circle-diameter: 28px;
  --circle-bg: var(--theme-switch-circle);
  --circle-inset: calc((var(--circle-diameter) - var(--switch-height)) / 2);
}

.ui-switch input {
  display: none;
}

.slider {
  width: var(--switch-width);
  height: var(--switch-height);
  background: var(--switch-bg);
  border-radius: 999px;
  position: relative;
  cursor: pointer;
}

.slider .circle {
  top: calc(var(--circle-inset) * -1);
  left: 0;
  width: var(--circle-diameter);
  height: var(--circle-diameter);
  position: absolute;
  border-radius: inherit;
  background-color: var(--circle-bg);
  background-image: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjAiIHdpZHRoPSIyMCIgdmlld0JveD0iMCAwIDIwIDIwIj4KICAgIDxwYXRoIGZpbGw9IiNmZmYiCiAgICAgICAgZD0iTTkuMzA1IDEuNjY3VjMuNzVoMS4zODlWMS42NjdoLTEuMzl6bS00LjcwNyAxLjk1bC0uOTgyLjk4Mkw1LjA5IDYuMDcybC45ODItLjk4Mi0xLjQ3My0xLjQ3M3ptMTAuODAyIDBMMTMuOTI3IDUuMDlsLjk4Mi45ODIgMS40NzMtMS40NzMtLjk4Mi0uOTgyek0xMCA1LjEzOWE0Ljg3MiA0Ljg3MiAwIDAwLTQuODYyIDQuODZBNC44NzIgNC44NzIgMCAwMDEwIDE0Ljg2MiA0Ljg3MiA0Ljg3MiAwIDAwMTQuODYgMTAgNC44NzIgNC44NzIgMCAwMDEwIDUuMTM5em0wIDEuMzg5QTMuNDYyIDMuNDYyIDAgMDExMy40NzEgMTBhMy40NjIgMy40NjIgMCAwMS0zLjQ3MyAzLjQ3MkEzLjQ2MiAzLjQ2MiAwIDAxNi41MjcgMTAgMy40NjIgMy40NjIgMCAwMTEwIDYuNTI4ek0xLjY2NSA5LjMwNXYxLjM5aDIuMDgzdi0xLjM5SDEuNjY2em0xNC41ODMgMHYxLjM5aDIuMDg0di0xLjM5aC0yLjA4NHpNNS4wOSAxMy45MjhMMy42MTYgMTUuNGwuOTgyLjk4MiAxLjQ3My0xLjQ3My0uOTgyLS45ODJ6bTkuODIgMGwtLjk4Mi45ODIgMS40NzMgMS40NzMuOTgyLS45ODItMS40NzMtMS40NzN6TTkuMzA1IDE2LjI1djIuMDgzaDEuMzg5VjE2LjI1aC0xLjM5eiIgLz4KPC9zdmc+");
  background-repeat: no-repeat;
  background-position: center center;
  transition: left 150ms cubic-bezier(0.4, 0, 0.2, 1),
    transform 150ms cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0px 2px 1px -1px rgba(0, 0, 0, 0.2),
    0px 1px 1px 0px rgba(0, 0, 0, 0.14),
    0px 1px 3px 0px rgba(0, 0, 0, 0.12);
}

.slider .circle::before {
  content: "";
  position: absolute;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.75);
  border-radius: inherit;
  transition: all 500ms;
  opacity: 0;
}

.ui-switch input:checked + .slider .circle {
  left: calc(100% - var(--circle-diameter));
  background-image: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjAiIHdpZHRoPSIyMCIgdmlld0JveD0iMCAwIDIwIDIwIj4KICAgIDxwYXRoIGZpbGw9IiNmZmYiCiAgICAgICAgZD0iTTQuMiAyLjVsLS43IDEuOC0xLjguNyAxLjguNy43IDEuOC42LTEuOEw2LjcgNWwtMS45LS43LS42LTEuOHptMTUgOC4zYTYuNyA2LjcgMCAxMS02LjYtNi42IDUuOCA1LjggMCAwMDYuNiA2LjZ6IiAvPgo8L3N2Zz4=");
}

.ui-switch input:active + .slider .circle::before {
  transition: 0s;
  opacity: 1;
  width: 0;
  height: 0;
}

.logo-primary {
  filter: var(--theme-logo-filter);
}

.logo-secondary {
  filter: var(--theme-logo-secondary-filter);
}

.menu-circle-bg {
  background: var(--theme-menu-circle);
  transform-origin: top right;
  will-change: transform;
  transform: translate(50%, -50%) scale(0);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.menu-circle-open {
  transform: translate(50%, -50%) scale(1);
  transition: transform 0.45s cubic-bezier(0.32, 0.72, 0, 1);
}

.menu-circle-closed {
  transform: translate(50%, -50%) scale(0);
  transition: transform 0.25s cubic-bezier(0.32, 0, 0.67, 0);
}

.menu-item-animate {
  transform: translateZ(0);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  will-change: transform, opacity;
  transition-property: opacity, transform;
  transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}

.menu-item-visible {
  opacity: 1;
  transform: translateY(0) translateZ(0);
  transition-duration: 0.35s;
}

.menu-item-hidden {
  opacity: 0;
  transform: translateY(16px) translateZ(0);
  transition-duration: 0.15s;
  transition-delay: 0ms !important;
}

.resume-link {
  transform: translateZ(0);
  will-change: transform;
}

.resume-layer {
  will-change: transform, opacity, background-color;
  transform: translateZ(0);
}

.resume-layer-shadow {
  transition: transform 180ms ease-out;
}

.resume-layer-base {
  transition: background-color 180ms ease-out;
}

:global([data-theme="light"]) .mobile-nav-link {
  color: #3a4451;
}

:global([data-theme="light"]) .mobile-nav-link:hover {
  color: #1f2a37;
}

.desktop-switch .slider {
  transition: background-color 220ms ease;
}

.desktop-switch .slider .circle {
  transition: left 220ms cubic-bezier(0.4, 0, 0.2, 1),
    transform 220ms cubic-bezier(0.4, 0, 0.2, 1),
    background-color 220ms ease;
}

:global(:root.theme-switching) .desktop-switch .slider,
:global(:root.theme-switching) .desktop-switch .slider .circle {
  transition: background-color 220ms ease, left 220ms cubic-bezier(0.4, 0, 0.2, 1),
    transform 220ms cubic-bezier(0.4, 0, 0.2, 1) !important;
}

/* Language Switcher */
.lang-switcher {
  cursor: pointer;
  color: var(--theme-text-strong);
  background: transparent;
  border: none;
  padding: 0.25rem 0.5rem;
  transition: color 0.2s ease;
}

.lang-switcher:hover {
  color: var(--theme-text-hover);
}

.lang-roll {
  display: inline-flex;
  height: 1.25em;
  line-height: 1.25em;
  overflow: hidden;
}

.lang-roll-track {
  display: flex;
  flex-direction: column;
  transform: translateY(0);
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.lang-roll-item {
  display: flex;
  align-items: center;
  gap: 0.35em;
  min-height: 1.25em;
  line-height: 1.25em;
}

.lang-globe {
  width: 1.1em;
  height: 1.1em;
  flex-shrink: 0;
}

.lang-text {
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.lang-switcher:hover .lang-roll-track,
.lang-switcher:focus-visible .lang-roll-track {
  transform: translateY(-1.25em);
}

.resume-label {
  display: inline-flex;
  justify-content: center;
  min-width: 6.5ch;
  letter-spacing: 0.04em;
}

.lang-switcher.is-ja .lang-roll-track {
  transform: translateY(-1.25em);
}

.lang-switcher.is-ja:hover .lang-roll-track,
.lang-switcher.is-ja:focus-visible .lang-roll-track {
  transform: translateY(0);
}

/* Resume Dropdown Styles */
.resume-dropdown {
  position: relative;
}

.resume-dropdown button {
  cursor: pointer;
}

.resume-dropdown-menu {
  opacity: 0;
  visibility: hidden;
  transform: translateY(-8px);
  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
  pointer-events: none;
}

.resume-dropdown-menu.is-visible {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
  pointer-events: auto;
}

.resume-dropdown-content {
  display: flex;
  flex-direction: column;
  border: 2px solid var(--theme-resume-border);
  background: var(--theme-resume-bg);
  overflow: hidden;
}

.resume-dropdown-item {
  position: relative;
  display: block;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  color: var(--theme-resume-text);
  transition: color 0.15s ease;
  overflow: hidden;
}

.resume-dropdown-item-bg {
  position: absolute;
  inset: 0;
  background: var(--theme-resume-hover-bg);
  transform: translateX(-100%);
  transition: transform 0.2s ease;
}

.resume-dropdown-item:hover .resume-dropdown-item-bg,
.resume-dropdown-item:focus-visible .resume-dropdown-item-bg {
  transform: translateX(0);
}

.resume-dropdown-item-text {
  position: relative;
  z-index: 1;
}

.resume-dropdown-item:hover,
.resume-dropdown-item:focus-visible {
  color: var(--theme-resume-hover-text);
}

.resume-dropdown-item:not(:last-child) {
  border-bottom: 1px solid var(--theme-resume-border);
}

/* Mobile Resume Dropdown */
.resume-dropdown-mobile {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.resume-dropdown-menu-mobile {
  opacity: 0;
  max-height: 0;
  overflow: hidden;
  transition: opacity 0.25s ease, max-height 0.25s ease;
}

.resume-dropdown-menu-mobile.is-visible {
  opacity: 1;
  max-height: 120px;
}

.resume-dropdown-item-mobile {
  display: block;
  padding: 0.6rem 1.5rem;
  font-size: 1rem;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-decoration: none;
  color: var(--theme-text-muted);
  border: 1px solid var(--theme-line-soft);
  background: transparent;
  transition: color 0.2s ease, border-color 0.2s ease;
  text-align: center;
}

.resume-dropdown-item-mobile:hover,
.resume-dropdown-item-mobile:focus-visible {
  color: var(--theme-text-strong);
  border-color: var(--theme-line-strong);
}
</style>
