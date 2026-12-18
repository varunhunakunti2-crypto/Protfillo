<template>
  <div class="halo-swarm" role="img" :aria-label="label">
    <div ref="hostEl" class="halo-swarm__host"></div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { useDotsSwarm } from "@/composables/useDotsSwarm";

const props = defineProps({
  label: { type: String, default: "Halo particle animation" },
});

const hostEl = ref(null);
const { render } = useDotsSwarm(hostEl);

onMounted(() => {
  render({
    shape: "halo",
    count: 1200,
    label: props.label,
    style: { width: "100%", height: "100%" },
  });
});
</script>

<style scoped>
/* The parent supplies the explicit height the swarm renders into. */
.halo-swarm,
.halo-swarm__host {
  width: 100%;
  height: 100%;
}
</style>
