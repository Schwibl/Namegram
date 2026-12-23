export const LAUGH = "/vfx/6zyx4i.gif";

export const PIXEL_STICKERS = new Set([
  "/vfx/deal_with_it.png",
  "/vfx/thumbs-up-fire.gif",
  "/vfx/typing-kermit.gif",
  "/vfx/cat-jam.gif",
  "/vfx/cat-typing.gif",
  "/vfx/cool-doge.gif",
  "/vfx/deal-with-it.gif",
  "/vfx/dorito-spin.gif",
]);

export const PICK_STICKERS = [
  "/vfx/airhorn.png",
  "/vfx/deal_with_it.png",
  "/vfx/cool_ranch_doritos.png",
  "/vfx/thumbs-up-fire.gif",
  "/vfx/cool-doge.gif",
  "/vfx/fire-intensifies.gif",
  "/vfx/mind-blown.gif",
  "/vfx/illuminati.jpg",
];

export const FINALE_STICKERS = [
  "/vfx/illuminati.jpg",
  "/vfx/dorito-spin.gif",
  "/vfx/deal-with-it.gif",
  "/vfx/mind-blown.gif",
  "/vfx/confettigif.gif",
  "/vfx/cat-jam.gif",
  "/vfx/airhorn.png",
  "/vfx/cool-doge.gif",
  "/vfx/this-is-fine-intensifies.gif",
  "/vfx/thumbs-up-fire.gif",
  "/vfx/fire-intensifies.gif",
  "/vfx/homer-spinning.gif",
  "/vfx/blobcat_eyespin.gif",
  "/vfx/angry_spin.gif",
];

export const FILTER_STICKERS = [
  "/vfx/cat-typing.gif",
  "/vfx/dog-typing.gif",
  "/vfx/bongo_cat_hyper.gif",
  "/vfx/typing-kermit.gif",
  "/vfx/thonking-spin.gif",
  "/vfx/blob-mindblown.png",
  "/vfx/angry_spin.gif",
];

export const SPIN_STICKERS = [
  "/vfx/blobcat_eyespin.gif",
  "/vfx/angry_spin.gif",
  "/vfx/homer-spinning.gif",
  "/vfx/thonking-spin.gif",
  "/vfx/dorito-spin.gif",
];

export const SHUFFLE_ALL_STICKERS = [
  "/vfx/cat-jam.gif",
  "/vfx/airhorn.png",
  "/vfx/deal_with_it.png",
  "/vfx/illuminati.jpg",
  "/vfx/confettigif.gif",
  "/vfx/cool-doge.gif",
  "/vfx/mind-blown.gif",
  "/vfx/this-is-fine-intensifies.gif",
  "/vfx/fire-intensifies.gif",
  "/vfx/dog-typing.gif",
  "/vfx/bongo_cat_hyper.gif",
  ...SPIN_STICKERS,
];

export const PERSISTENT_FINALE = [
  "/vfx/6zyx4i.gif",
  "/vfx/mind-blown.gif",
  "/vfx/cat-jam.gif",
  "/vfx/dorito-spin.gif",
  "/vfx/deal-with-it.gif",
  "/vfx/fire-intensifies.gif",
  "/vfx/homer-spinning.gif",
  "/vfx/this-is-fine-intensifies.gif",
];

export const ALL_VFX = [
  LAUGH,
  ...PICK_STICKERS,
  ...FINALE_STICKERS,
  ...FILTER_STICKERS,
  ...SPIN_STICKERS,
  ...SHUFFLE_ALL_STICKERS,
  ...PERSISTENT_FINALE,
];

export function preloadVfx(): void {
  const run = () => {
    for (const src of new Set(ALL_VFX)) {
      const image = new Image();
      image.src = src;
    }
  };
  window.requestAnimationFrame(() => window.setTimeout(run, 0));
}
