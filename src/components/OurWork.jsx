import "./OurWork.css";

const projectUrl = "https://prlearninglab.com/";

export default function OurWork() {
  return (
    <section className="our-work" id="our-work" aria-labelledby="our-work-title">
      <div className="page-width">
        <header className="ow-heading">
          <div>
            <p className="eyebrow">Completed projects</p>
            <h2 id="our-work-title">Our <em>Work.</em></h2>
          </div>
          <p>A recent website project.</p>
        </header>

        <article className="ow-project">
          <div className="ow-copy">
            <div className="ow-meta">
              <span>Education · Website</span>
              <span className="ow-live">
                <i aria-hidden="true" />Completed · Live
              </span>
            </div>

            <h3>PR Learning Lab</h3>
            <p>
              A welcoming home for personalised training and language eBooks,
              with PDF previews and a clear path to WhatsApp enquiries.
            </p>

            <ul className="ow-tags" aria-label="Website features">
              <li>Personal training</li>
              <li>eBook showcase</li>
              <li>PDF previews</li>
            </ul>

            <a
              className="ow-button"
              href={projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit PR Learning Lab website (opens in a new tab)"
            >
              Visit Website
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M14 3h7v7M21 3 10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5" />
              </svg>
            </a>
          </div>

          <a
            className="ow-visual"
            href={projectUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View PR Learning Lab live website (opens in a new tab)"
          >
            <div className="ow-window">
              <div className="ow-toolbar" aria-hidden="true">
                <span className="ow-dots"><i /><i /><i /></span>
                <span className="ow-address">prlearninglab.com</span>
                <span className="ow-window-mark">◈</span>
              </div>
              <img
                src="/projects/pr-learning-lab-preview.jpg"
                alt="PR Learning Lab homepage with personalised training, trainer Praveen Ragi and enquiry options"
                width="1348"
                height="926"
                loading="lazy"
                decoding="async"
              />
            </div>
            <span className="ow-caption">
              <span>PR Learning Lab</span>
              <span>Learn · Practice · Grow</span>
            </span>
          </a>
        </article>
      </div>
    </section>
  );
}
