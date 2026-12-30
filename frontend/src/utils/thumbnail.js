export function thumbnail(src) {
  if (src.startsWith("/catalog/")) {
    return src.replace("/catalog/", "/catalog/thumbs/");
  }
  if (src.startsWith("https://res.cloudinary.com/")) {
    return src.replace(
      "/image/upload/",
      "/image/upload/c_fit,w_128,h_192,f_auto,q_auto/",
    );
  }
  return src;
}
