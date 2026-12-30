// Original gallery images that show a garment laid flat or a fabric swatch.
const stills = new Set([
  "amgzpkarnlnqmzosfpjm.jpg",
  "f8higttpimiz7tk64ygt.jpg",
  "t2wj048tnalsasxide0q.jpg",
  "gqhsfbkghuiopsff4s3z.jpg",
  "odga8ooq7ipbqbaebetj.jpg",
  "nzyixvx9lssjq5b0mcqp.jpg",
  "xjkbhskwupktkfwhw4ew.jpg",
  "nvpjl8zhlbgigbjfimjo.jpg",
  "mbrs2hlrc58xb2d8xxgd.jpg",
  "n1r6mher8xrrrewvzy8j.jpg",
  "fnxybvdpwyszbhqktlql.jpg",
  "rgtl2urekbguwarorgor.jpg",
  "mco46txvyottbgsiadsp.jpg",
  "kjbylhcld4pbcigl2nqi.jpg",
  "r6fodui5my8pfhicpmmv.jpg",
  "uywdjby0w5zcexcaybce.jpg",
  "oitjtsd8qihanwskcpou.jpg",
  "ryq4tkjqv8holqqela2k.jpg",
  "zkq4zsqkrff34xvvwsaa.jpg",
  "wqv0srat9g3x8y7k35ub.jpg",
  "rtdt6wcppa889ijg8ney.jpg",
  "iir6srlmynilzwn3zt4z.jpg",
  "vjftfbsb40rs2r2xcrxc.jpg",
  "lgoieffwakc7ikllbksy.jpg",
  "ldlm5hzvvmzgh4nyzqyw.jpg",
  "ubanjvsbsmszl3wfcbsn.jpg",
  "uyhoep438jf0dig4misx.jpg",
  "rluyijn3k2rhfegoaiah.jpg",
  "fuhfhhoeewt444fmpamt.jpg",
  "fwijesmsl2oklxiuvt5z.jpg",
  "uvtpyzmq3tffgmoyf3c2.jpg",
]);

export function storefrontProducts(products, includeIncomplete = false) {
  return products.flatMap((p) => {
    if (p.category === "Accessories" || p.subCategory === "Sneakers")
      return [p];
    const image = [
      ...new Set(p.image.filter((src) => !stills.has(src.split("/").pop()))),
    ].slice(0, 4);
    return image.length >= 3
      ? [{ ...p, image }]
      : includeIncomplete
        ? [{ ...p, image, incomplete: true }]
        : [];
  });
}
