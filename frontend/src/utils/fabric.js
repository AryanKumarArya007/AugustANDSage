// Prefer supplier details. For older listings describe the fabric or construction
// without assigning an unverified fibre percentage or manufacturing country.
export function materialFor(p) {
  if (p.composition) return p.composition;
  const text = p.name + " " + p.description;
  const materials = [
    [/denim|jeans/i, "Denim"],
    [/linen/i, "Linen"],
    [/wool/i, "Wool knit"],
    [/cotton/i, "Cotton"],
    [/crochet/i, "Crochet knit"],
    [/lace-front/i, "Lace-front detailing"],
    [/ribbed/i, "Rib knit"],
    [/knit|cardigan/i, "Knit fabric"],
    [/poplin/i, "Poplin weave"],
    [/jersey|t-shirt|tee|tank top/i, "Jersey knit"],
    [/hoodie|sweatshirt/i, "Sweatshirt knit"],
    [/parachute/i, "Lightweight woven fabric"],
    [/puff.*jacket/i, "Quilted shell with padding"],
    [/jacket/i, "Structured outer shell"],
    [/shirt|blouse/i, "Woven shirting"],
    [/bodycon|ruched|stretch/i, "Stretch fabric"],
    [/shorts|trouser|pant|cargo/i, "Woven trouser fabric"],
    [/dress/i, "Dress fabric with a soft drape"],
  ];
  if (p.category === "Accessories" || p.subCategory === "Sneakers") return null;
  return materials.find(([pattern]) => pattern.test(text))?.[1];
}

export function garmentCare(p) {
  const fabric = p.name + " " + (materialFor(p) || "");
  if (/dry clean|hand wash/i.test(p.care || "") || /coat|velvet|boucl|suede/i.test(fabric))
    return p.care || "Professional dry cleaning recommended. Do not bleach or press the surface directly.";
  if (/faux leather|polyurethane/i.test(fabric))
    return "Wipe with a damp cloth. Air dry in shade. Do not machine wash, bleach or iron.";
  if (/wool|cashmere|merino|chenille|crochet|cardigan|sweater|jumper/i.test(fabric))
    return "Hand wash cold with mild detergent. Do not twist or bleach. Reshape and dry flat in shade. Use a cool iron through a cloth.";
  if (/jacket|puffer|fleece/i.test(fabric))
    return "Close fastenings before a cold gentle wash. Dry thoroughly in shade. Do not bleach or iron the shell.";
  if (/jeans|denim/i.test(fabric))
    return "Wash inside out in cold water with similar colours. Line dry in shade. Do not bleach. Iron on the reverse at low heat.";
  if (/satin|viscose|rayon|lace|silk|lyocell/i.test(fabric))
    return "Hand wash cold without rubbing or wringing. Dry in shade. Do not bleach. Cool iron on the reverse.";
  if (/linen/i.test(fabric))
    return "Gentle cold wash with similar colours. Hang in shade. Do not bleach. Iron on the reverse while slightly damp.";
  return "Machine wash cold, inside out with similar colours. Dry in shade. Do not bleach. Use a cool iron and avoid prints or embroidery.";
}
