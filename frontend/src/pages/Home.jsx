import { useContext } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import ProductItem from "../components/ProductItem";
export default function Home() {
  const { products } = useContext(ShopContext);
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
              <b id="wb">AUGUST &amp; SAGE</b>
            </div>
            <img
              className="model"
              id="hm"
              src="/editorial/model.png"
              alt="A model walking in an oversized charcoal overcoat, wide trousers and white sneakers"
            />
          </div>

          <div className="br" id="h2">
            <p>
              Autumn
              <br />
              collection
              <br />
              2026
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
            <div className="kick lbl">New season</div>
            <h2 className="">
              New
              <br />
              vibes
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
                Autumn
                <br />
                2026
              </h2>
            </div>
            <p>
              Long coats, loose tailoring and open collars. Three ways to wear
              black through the change of season.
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
                  src="/editorial/season.webp"
                  alt="Portrait in the open collar shirt"
                  loading="lazy"
                />
              </div>
              <figcaption>
                <span>03</span> Open collar, worn open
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
              one season.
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
            <h2>
              The autumn
              <br />
              selection.
            </h2>
            <p>
              From school-day jumpers to a dress for a late dinner, explore the
              latest additions to our shop.
            </p>
            <div className="acount">
              {[
                ["04", "Departments"],
                ["26", "Categories"],
                ["156", "New pieces"],
              ].map(([n, label]) => (
                <div key={label}>
                  <b>{n}</b>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section id="signup" className="wrap">
        <h2>Keep your favourites.</h2>
        <p>Select the heart on any piece to save it to your account.</p>
        <Link to="/wishlist" className="btn">
          <span>My wishlist</span>
        </Link>
      </section>
    </>
  );
}
