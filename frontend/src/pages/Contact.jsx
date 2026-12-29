import EditorialPage from "../components/EditorialPage";
export default function Contact() {
  return (
    <EditorialPage
      image="studio"
      alt="Black jackets and white shirts in a sunlit studio"
      kicker="Contact us"
      title={
        <>
          Get in
          <br />
          touch.
        </>
      }
    >
      <p>
        Need a hand with sizing or an order? If you’ve already placed an order,
        include your order number when you write.
      </p>
      <dl className="contact-list">
        <div>
          <dt className="lbl">Customer care</dt>
          <dd>
            <a href="mailto:admin@augustsage.com">admin@augustsage.com ↗</a>
            <br />
            <a href="tel:+14155550132">(415) 555-0132</a>
          </dd>
        </div>
        <div>
          <dt className="lbl">Our store</dt>
          <dd>
            305 Church Street, Brigade Road
            <br />
            Bengaluru, India
          </dd>
        </div>
        <div>
          <dt className="lbl">Careers</dt>
          <dd>
            <a href="mailto:admin@augustsage.com?subject=Careers">
              Ask about open roles ↗
            </a>
          </dd>
        </div>
      </dl>
    </EditorialPage>
  );
}
