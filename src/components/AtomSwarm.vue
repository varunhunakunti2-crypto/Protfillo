<template>
  <div class="atom-swarm flex justify-center items-center w-full" role="img" :aria-label="label">
    <div ref="hostEl" class="atom-swarm__host w-full h-[300px] sm:h-[360px] md:h-[420px]"></div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from "vue";
import { useDotsSwarm } from "@/composables/useDotsSwarm";

const props = defineProps({
  label: { type: String, default: "Atom particle animation" },
  count: { type: Number, default: 950 },
  spread: { type: Number, default: 1.25 },
  dotSize: { type: Number, default: 1.4 },
  color: { type: String, default: undefined },
});

const hostEl = ref(null);
const { render } = useDotsSwarm(hostEl);

const renderSwarm = () =>
  render({
    shape: "atom",
    count: props.count,
    spread: props.spread,
    dotSize: props.dotSize,
    label: props.label,
    color: props.color,
    style: { width: "100%", height: "100%" },
  });

onMounted(renderSwarm);

watch(() => [props.count, props.spread, props.dotSize, props.label, props.color], renderSwarm);
</script>

<style scoped>
.atom-swarm {
  position: relative;
  width: 100%;
}
.atom-swarm__host {
  width: 100%;
}
</style>
