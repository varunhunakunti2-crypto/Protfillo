import { onBeforeUnmount } from "vue";

/*
 * The particle effects are powered by React + dots-swarm. They are decorative,
 * so load them after the Vue shell is interactive instead of shipping React in
 * the initial bundle. Both swarms share one promise, so the vendor code is
 * downloaded and parsed only once.
 */
let modulesPromise = null;

const loadModules = () => {
  if (!modulesPromise) {
    modulesPromise = Promise.all([
      import("react"),
      import("react-dom/client"),
      import("@/components/react/DotsEffect"),
    ]);
  }
  return modulesPromise;
};

export function useDotsSwarm(hostRef) {
  let root = null;
  let cancelled = false;

  const render = async (props) => {
    const host = hostRef.value;
    if (!host) return;

    const [react, reactDom, effect] = await loadModules();
    // The component may have been unmounted while the chunk was loading.
    if (cancelled || !host.isConnected || !hostRef.value) return;

    if (!root) root = reactDom.createRoot(host);
    root.render(react.createElement(effect.DotsEffect, props));
  };

  onBeforeUnmount(() => {
    cancelled = true;
    if (root) {
      root.unmount();
      root = null;
    }
  });

  return { render };
}
