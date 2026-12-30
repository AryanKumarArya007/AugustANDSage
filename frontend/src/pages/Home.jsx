import { useContext, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import ProductItem from "../components/ProductItem";
export default function Home() {
  const { products } = useContext(ShopContext);
  const model = useRef(null);
  useEffect(() => {
    const photo = model.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function lift() {
      const progress = motion.matches
        ? 0
        : Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.6)));
      photo.style.setProperty("--lift", progress);
    }
    lift();
    window.addEventListener("scroll", lift, { passive: true });
    motion.addEventListener("change", lift);
    return () => {
      window.removeEventListener("scroll", lift);
      motion.removeEventListener("change", lift);
    };
  }, []);
  const featured = [
    ...products.filter((p) => p.bestseller),
    ...products.filter((p) => !p.bestseller),
  ].slice(0, 8);
  return (
    <>
      <header id="hero">
        <div className="wrap">
          <div className="tl" id="h1">
            <p>
              Fashion
              <br />
              that moves
              <br />
              with you.
            </p>
            <div className="rule"></div>
          </div>

          <div className="stage">
            <div className="word back" aria-hidden="true">
              <b id="wb"><span>AUGUST</span> &amp; SAGE</b>
            </div>
            <img
              className="model"
              ref={model}
              src="/editorial/hero-black-coat.webp"
              width="388"
              height="1490"
              fetchPriority="high"
              alt="Woman facing right in sunglasses, a black belted coat and wide-leg jeans"
            />
          </div>

          <div className="br" id="h2">
            <p>
              Made for
              <br />
              the in-between
              <br />
              hours.
            </p>
          </div>

          <div className="acts" id="h3">
            <Link to="/collection" className="btn">
              <span>Shop the collection</span>
            </Link>
            <a href="#shop" className="btn-line">
              Explore new in
            </a>
          </div>
        </div>
      </header>
      <section id="cats">
        <div className="wrap row">
          {[
            ["Men", "men", "Shirts, jackets and everyday denim."],
            ["Women", "women", "Soft knits and fluid dresses."],
            [
              "Accessories",
              "tailoring",
              "The finishing touches, from belts to bags.",
            ],
          ].map(([name, img, copy]) => (
            <Link key={name} to={"/collection?department=" + name}>
              <div className="ph">
                <img
                  src={"/editorial/cat-" + img + ".webp"}
                  alt=""
                  loading="lazy"
                />
              </div>
              <div>
                <h3>{name}</h3>
                <p>{copy}</p>
                <span className="go">
                  Shop {name} <i>→</i>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section id="season">
        <div className="grid">
          <div className="copy">
            <div className="kick lbl">After hours</div>
            <h2 className="">
              Past
              <br />
              sunset
            </h2>
            <p>
              Start with a crisp shirt. Add a soft knit or a roomy jacket as the
              light fades.
            </p>
            <a href="#shop" className="btn">
              <span>Explore the collection</span>
            </a>
          </div>
          <div className="shot">
            <img
              id="seasonImg"
              src="/editorial/season.webp"
              alt="Model in a black open collar shirt, lit from one side"
              loading="lazy"
            />
          </div>
        </div>
      </section>
      <section id="svc">
        <div className="wrap row">
          {[
            ["Delivery", "Track your order from your account."],
            ["Sizing", "Choose your size on each product page."],
            ["Need help?", "Get in touch through Contact."],
            ["Payment", "Pay online or on delivery."],
          ].map(([h, p]) => (
            <div key={h}>
              <h4>{h}</h4>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="shop">
        <div className="wrap">
          <div className="hd">
            <h2>Best of August &amp; Sage</h2>
            <Link className="btn-line" to="/collection">
              Shop all
            </Link>
          </div>
          <div className="grid">
            {featured.map((p) => (
              <ProductItem key={p._id} {...p} id={p._id} />
            ))}
          </div>
        </div>
      </section>
      <section id="look">
        <div className="wrap">
          <div className="lhd">
            <div>
              <div className="lbl">Lookbook</div>
              <h2 className="">
                In
                <br />
                layers
              </h2>
            </div>
            <p>
              Long coats, loose tailoring and open collars. Four ways to build
              a silhouette, one layer at a time.
            </p>
          </div>
          <div className="lgrid">
            <figure className="lg-a">
              <div className="ph">
                <img
                  src="/editorial/look1.webp"
                  alt="Model against a concrete wall in the overcoat"
                  loading="lazy"
                />
              </div>
              <figcaption>
                <span>01</span> Overcoat, wide trouser
              </figcaption>
            </figure>
            <figure className="lg-b">
              <div className="ph">
                <img
                  src="/editorial/look2.webp"
                  alt="Two models seated on a concrete bench"
                  loading="lazy"
                />
              </div>
              <figcaption>
                <span>02</span> Cable crew, overshirt
              </figcaption>
            </figure>
            <figure className="lg-c">
              <div className="ph">
                <img
                  src="/editorial/look3.webp"
                  alt="A man in a tailored overcoat and wide pleated trousers"
                  loading="lazy"
                />
              </div>
              <figcaption>
                <span>03</span> Tailored coat, pleated trousers
              </figcaption>
            </figure>
            <figure className="lg-d">
              <div className="ph">
                <img
                  src="/editorial/look4.webp"
                  alt="A woman in a short coat and wide-leg jeans beside a window"
                  loading="lazy"
                />
              </div>
              <figcaption>
                <span>04</span>Boxy coat, wide-leg denim
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section id="cloth">
        <div className="cgrid">
          <div className="ccopy">
            <div className="lbl mb-4">The cloth</div>
            <h2>
              Three textures,
              <br />
              one look.
            </h2>
            <p>
              Start with a smooth cotton shirt. Add the texture of a knit, then
              pull the look together with dark denim.
            </p>
            <dl>
              {[
                ["Cotton", "Shirts & Blouses"],
                ["Knitwear", "Cardigans & Sweaters"],
                ["Denim", "Jeans"],
              ].map(([material, type]) => (
                <div key={type}>
                  <dt>{material}</dt>
                  <dd>
                    <Link
                      to={
                        "/collection?" +
                        new URLSearchParams({ department: "Women", type })
                      }
                    >
                      {type} →
                    </Link>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="cshot">
            <img
              loading="lazy"
              src="/editorial/cloth.webp"
              alt="Detail of dark fabric"
            />
          </figure>
        </div>
      </section>
      <section id="atelier">
        <div className="agrid">
          <figure className="ashot">
            <img
              loading="lazy"
              src="/editorial/atelier.webp"
              alt="Hands guiding fabric under a sewing machine"
            />
          </figure>
          <div className="acopy">
            <div className="lbl mb-4">August &amp; Sage</div>
            <h2>Up close.</h2>
            <p>
              Look for the small things. The way a cuff turns back, the line of
              a seam, the weight of a collar against your neck.
            </p>
            <Link to="/about" className="btn-line">
              Our story
            </Link>
          </div>
        </div>
      </section>
      <section id="signup" className="wrap">
        <h2>Worth a second look.</h2>
        <p>The pieces you keep coming back to, all in one place.</p>
        <Link to="/wishlist" className="btn">
          <span>My wishlist</span>
        </Link>
      </section>
    </>
  );
}
