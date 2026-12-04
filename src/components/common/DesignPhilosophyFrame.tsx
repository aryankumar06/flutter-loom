export function DesignPhilosophyFrame() {
  return (
    <section
      className="philosophy-band"
      aria-label="Design philosophy"
    >
      <div className="philosophy-shell">
        <div className="philosophy-frame">
          <span className="philosophy-corner philosophy-corner-tl" aria-hidden="true" />
          <span className="philosophy-corner philosophy-corner-tr" aria-hidden="true" />
          <span className="philosophy-corner philosophy-corner-bl" aria-hidden="true" />
          <span className="philosophy-corner philosophy-corner-br" aria-hidden="true" />

          <div className="philosophy-grid" aria-hidden="true" />

          <div className="philosophy-content">
            <p className="philosophy-kicker">I believe</p>
            <blockquote className="philosophy-quote">
              <strong className="font-semibold">“Design should be</strong>{' '}
              <span className="philosophy-light">easy to understand</span>{' '}
              <strong className="font-semibold">because</strong>{' '}
              <span className="philosophy-light">simple ideas</span>{' '}
              <strong className="font-semibold">are quicker to grasp...”</strong>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
