<template>
  <section
    id="projects"
    ref="projectsSection"
    class="projects-section relative py-4 md:py-6 mb-10 md:mb-14 overflow-hidden backdrop-blur-lg"
  >
    <div class="projects-pin-container h-[66svh] min-h-[480px] flex flex-col justify-center">
      <div class="projects-track flex flex-nowrap gap-6 px-[clamp(1rem,5vw,4rem)] w-max" ref="projectsTrack">
        <article
          v-for="project in projects"
          :key="project.id"
          class="project-card flex flex-col flex-shrink-0 w-[82vw] sm:w-[70vw] max-w-[380px] rounded-[20px] overflow-hidden cursor-pointer"
          data-cursor="view"
          @click="goToProject(project)"
        >
          <div class="project-image-container relative h-56 w-full overflow-hidden">
            <!-- Category Badge -->
            <div
              class="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase"
              style="background: rgba(0,0,0,0.65); color: #fff; backdrop-filter: blur(8px);"
            >
              {{ project.category }}
            </div>

            <!-- Links -->
            <div class="absolute top-4 right-4 z-10 flex gap-2">
              <a
                v-if="project.github"
                :href="project.github"
                target="_blank"
                rel="noopener noreferrer"
                @click.stop
                class="icon-btn magnetic-project-btn"
                aria-label="GitHub Repository"
              >
                <i class="bi bi-github"></i>
              </a>
              <a
                v-if="project.link"
                :href="project.link"
                target="_blank"
                rel="noopener noreferrer"
                @click.stop
                class="icon-btn magnetic-project-btn"
                aria-label="Live Site"
              >
                <i class="bi bi-box-arrow-up-right"></i>
              </a>
            </div>

            <img
              :src="project.image"
              :alt="project.title"
              class="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div class="project-content p-6 flex-1 flex flex-col">
            <h3 class="text-[1.35rem] font-bold mb-3 text-[color:var(--theme-text-strong)] tracking-tight">
              {{ project.title }}
            </h3>
            <p class="text-[0.95rem] text-[color:var(--theme-text-muted)] mb-6 leading-relaxed">
              {{ project.description }}
            </p>

            <div class="flex flex-wrap gap-2 pt-2 mt-auto">
              <span
                v-for="(tag, tagIndex) in project.tags"
                :key="tagIndex"
                class="project-tag"
              >
                {{ tag }}
              </span>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, inject, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { makeMagnetic } from '@/composables/useMagnetic.js';
import vibeVineImg from '@/assets/vibe-vine.webp';
import animationGalleryImg from '@/assets/animation-gallery.webp';
import motionShowcaseImg from '@/assets/motion-showcase.webp';
import chocolateBarImg from '@/assets/chocolate-bar.webp';
import designFeelsImg from '@/assets/design-feels.webp';

const { t } = useI18n();
const router = useRouter();
const startPageTransition = inject('startPageTransition', null);
const projectsSection = ref(null);
const projectsTrack = ref(null);
const magneticCleanups = [];

const projects = computed(() => [
  {
    id: 7,
    category: "ARCHITECTURE • MOTION",
    title: t('projects.designFeels') || "Design Feels",
    description: t('projects.designFeelsSubtitle') || "An architectural motion showcase featuring segmented parallax hero layers and editorial typography.",
    tags: ["React", "Tailwind CSS", "Motion"],
    image: designFeelsImg,
    link: "https://new-design-dusky.vercel.app/"
  },
  {
    id: 2,
    category: "RESTAURANT • WEB APP",
    title: t('projects.vibeVine') || "VIBE&VINE",
    description: t('projects.vibeVineSubtitle') || "Experience the best of modern flavors in a vibrant atmosphere with craft cocktails and social dining.",
    tags: ["React", "Tailwind CSS", "Node.js"],
    image: vibeVineImg,
    github: "https://github.com/varunhunakunti2-crypto/drone-website-",
    link: "https://soft-kataifi-0d1347.netlify.app/"
  },
  {
    id: 3,
    category: "3D • ANIMATION",
    title: t('projects.animationGallery') || "animation_gallary",
    description: t('projects.animationGallerySubtitle') || "A place to display your masterpiece. Artists can display their masterpieces, and buyers can discover and collect.",
    tags: ["React", "GSAP", "Three.js", "Tailwind CSS"],
    image: animationGalleryImg,
    github: "https://github.com/varunhunakunti2-crypto/animation_gallary",
    link: "https://animation-gallary.vercel.app/"
  },
  {
    id: 6,
    category: "PRODUCT BRAND",
    title: t('projects.chocolateBar') || "Burst! — Energy Bars",
    description: t('projects.chocolateBarSubtitle') || "Artisanal small-batch fruit & cacao energy bars dipped in 70% dark chocolate.",
    tags: ["Next.js", "React", "Tailwind CSS"],
    image: chocolateBarImg,
    link: "https://chocalatebar.vercel.app/"
  },
  {
    id: 5,
    category: "3D model",
    title: t('projects.motionShowcase') || "My Showcase Project",
    description: t('projects.motionShowcaseSubtitle') || "A visually rich React application that explores dynamic user interfaces.",
    tags: ["Project", "Showcase", "3D", "Animation"],
    image: motionShowcaseImg,
    github: "https://github.com/varunhunakunti2-crypto/Motion-SHowcase",
    link: "https://motion-s-howcase.vercel.app/"
  }
]);

let projectsTimeline = null;

const goToProject = (project) => {
  if (!project) return;
  const fromSection = projectsSection.value?.id || "projects";
  const navigate = () => {
    router.push({ name: "project-progress", query: { from: fromSection, id: project.id } });
  };
  if (startPageTransition) {
    startPageTransition(navigate);
  } else {
    navigate();
  }
};

onMounted(async () => {
  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);
  gsap.registerPlugin(ScrollTrigger);

  const sectionEl = projectsSection.value;
  const trackEl = projectsTrack.value;
  if (!sectionEl || !trackEl) return;

  const getScrollAmount = () => -(trackEl.scrollWidth - window.innerWidth + 120);

  projectsTimeline = gsap.to(trackEl, {
    x: getScrollAmount,
    ease: "none",
    scrollTrigger: {
      trigger: sectionEl,
      start: "top 14%",
      end: () => `+=${Math.abs(getScrollAmount())}`,
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
    }
  });

  const magneticEls = sectionEl.querySelectorAll('.magnetic-project-btn');
  magneticEls.forEach((el) => {
    const cleanup = makeMagnetic(el, { strength: 0.35 });
    if (cleanup) magneticCleanups.push(cleanup);
  });
});

onUnmounted(() => {
  magneticCleanups.forEach((cleanup) => cleanup());
  if (projectsTimeline) {
    if (projectsTimeline.scrollTrigger) projectsTimeline.scrollTrigger.kill();
    projectsTimeline.kill();
    projectsTimeline = null;
  }
});
</script>

<style scoped>
/* Short viewports (landscape phones, small laptops): keep the pinned
   track shorter than the card so nothing is clipped while scrubbing. */
@media (max-height: 700px) {
  .projects-pin-container {
    height: auto;
    min-height: 0;
    padding: 3rem 0;
  }

  .project-image-container {
    height: 9.5rem;
  }
}

.project-card {
  position: relative;
  background: var(--project-card-bg);
  border: 1px solid var(--project-card-border);
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1),
              box-shadow 0.4s cubic-bezier(0.4, 0, 0.2, 1),
              border-color 0.4s ease,
              background-color 0.4s ease;
  will-change: transform;
}

.project-card:hover {
  transform: translateY(-8px) scale(1.01);
  box-shadow: var(--project-card-shadow);
  border-color: var(--project-hover-border);
}

.project-card h3 {
  transition: color 0.3s ease;
}

.project-card:hover h3 {
  color: var(--project-title-hover);
}

.project-image-container {
  border-bottom: 1px solid var(--project-card-border);
}

.project-image-container::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.35) 0%, transparent 60%);
  opacity: 0.6;
  transition: opacity 0.4s ease;
  pointer-events: none;
}

.project-card:hover .project-image-container::after {
  opacity: 0.15;
}

.project-card .project-image-container img {
  transition: transform 0.7s cubic-bezier(0.2, 1, 0.2, 1);
}

.project-card:hover .project-image-container img {
  transform: scale(1.08);
}

.icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #ffffff;
  font-size: 0.9rem;
  transition: all 0.25s ease;
}

.icon-btn:hover {
  background: #ffffff;
  color: #000000;
  transform: scale(1.1);
}

.project-tag {
  font-size: 0.75rem;
  font-weight: 500;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  background: var(--project-tag-bg);
  border: 1px solid var(--project-tag-border);
  color: var(--project-tag-color);
  transition: all 0.3s ease;
}

.project-card:hover .project-tag {
  background: var(--project-tag-hover-bg);
  border-color: var(--project-tag-hover-border);
  color: var(--project-tag-hover-color);
}

:global([data-theme="light"]) {
  --project-card-bg: #ffffff;
  --project-card-border: rgba(0, 0, 0, 0.08);
  --project-hover-border: rgba(99, 102, 241, 0.4);
  --project-card-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.12), 0 0 25px -5px rgba(99, 102, 241, 0.15);
  --project-title-hover: #4f46e5;
  --project-tag-bg: rgba(0, 0, 0, 0.03);
  --project-tag-border: rgba(0, 0, 0, 0.06);
  --project-tag-color: var(--theme-text-muted);
  --project-tag-hover-bg: rgba(99, 102, 241, 0.08);
  --project-tag-hover-border: rgba(99, 102, 241, 0.3);
  --project-tag-hover-color: #4f46e5;
}

.projects-section {
  background-color: color-mix(in srgb, var(--theme-bg) 80%, transparent);
}

:root {
  --project-card-bg: rgba(22, 25, 30, 0.65);
  --project-card-border: rgba(255, 255, 255, 0.08);
  --project-hover-border: rgba(139, 92, 246, 0.4);
  --project-card-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 30px -5px rgba(139, 92, 246, 0.18);
  --project-title-hover: #ffffff;
  --project-tag-bg: rgba(255, 255, 255, 0.03);
  --project-tag-border: rgba(255, 255, 255, 0.08);
  --project-tag-color: rgba(255, 255, 255, 0.7);
  --project-tag-hover-bg: rgba(139, 92, 246, 0.12);
  --project-tag-hover-border: rgba(139, 92, 246, 0.35);
  --project-tag-hover-color: #ffffff;
}
</style>
