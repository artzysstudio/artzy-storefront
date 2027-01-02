import Link from "next/link";

export default function StudioSignature() {
  return (
    <section className="studio-signature" aria-labelledby="studio-signature-title">
      <div className="studio-signature__lead">
        <span>VISIT OUR PUNE STUDIO</span>
        <h2 id="studio-signature-title">Meet us in <em>Kothrud.</em></h2>
      </div>
      <div className="studio-signature__story">
        <p>See the brushwork up close, choose a gift or bring an idea for a commission. For corporate gifts, we can help with quantities, packaging and personal touches.</p>
        <p>Ground floor, Preetishilp Building, Lane 3, Plot 22, Prashant Society, Paud Road, Kothrud, Pune 411038. Contact us before you visit to confirm opening hours.</p>
        <div className="studio-signature__actions">
          <Link prefetch={false} href="/contact/#visit">Directions and contact →</Link>
          <Link prefetch={false} href="/for-business/">Explore corporate gifts →</Link>
        </div>
      </div>
      <div className="studio-signature__pillars">
        <article><b>01</b><strong>Our hands</strong><span>Painted objects, canvases and crafted gifts made in the studio.</span></article>
        <article><b>02</b><strong>Our digital eye</strong><span>Prints, modern art, caricatures and visual concepts made to your brief.</span></article>
        <article><b>03</b><strong>Your purpose</strong><span>Personal milestones, home décor, corporate gifting and commercial spaces.</span></article>
      </div>
    </section>
  );
}
