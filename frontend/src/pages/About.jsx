import { Link } from "react-router-dom";
import EditorialPage from "../components/EditorialPage";
export default function About() {
  return (
    <>
      <EditorialPage
        image="belted-jacket"
        objectPosition="40% 2%"
        alt="A woman in a belted jacket adjusting her shoulder bag by a brick wall"
        kicker="About August & Sage"
        title={
          <>
            On
            <br />
            repeat.
          </>
        }
      >
        <p>
          Think of the shirt you pull straight off the drying line. The jacket
          that lives on the back of your chair. Those are the pieces we want to
          make.
        </p>
        <p>
          August is the warmth in our palette. Sage is the restraint in a clean
          cut. Together they shape a wardrobe of easy layers, sharp collars and
          trousers with room to move.
        </p>
        <Link to="/collection" className="btn">
          <span>Explore the collection</span>
        </Link>
      </EditorialPage>
      <div className="story-strip">
        <img
          src="/editorial/atelier.webp"
          loading="lazy"
          alt="Fabric being sewn"
        />
        <div>
          <h2>In the details.</h2>
          <p>
            A sleeve you can roll up. A collar that sits just as well open. We
            look at how each piece feels the tenth time you wear it.
          </p>
          <Link to="/contact" className="btn-line">
            Get in touch
          </Link>
        </div>
      </div>
    </>
  );
}
