export default function EditorialPage({ image, alt, kicker, title, children }) {
  return (
    <section className="editorial">
      <figure>
        <img src={"/editorial/" + image + ".webp"} alt={alt} />
      </figure>
      <div className="editorial-copy">
        <p className="lbl">{kicker}</p>
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}
