/*
 * lottie-web's player is a UMD module. Depending on whether Vite is serving it
 * in dev or bundling it for production, the player lands on `default` or on a
 * named `l` export. Normalize both so every animation uses the same player.
 * The light build covers every animation in this project (shapes only).
 */
export async function loadLottie() {
  const mod = await import("lottie-web/build/player/lottie_light");
  return mod.default ?? mod.l?.default ?? mod.l ?? mod;
}
