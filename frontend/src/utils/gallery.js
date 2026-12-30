// Fit photos show the same style under another colour code.
export function isFitPhoto(src) {
  return src?.startsWith("/catalog/fit-");
}

export function productPhoto(images) {
  return images.find((src) => !isFitPhoto(src)) ?? images[0];
}
