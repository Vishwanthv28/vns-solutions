import { useEffect, useState } from "react";
import { brand, faqs, services, work } from "./siteData";
import AIConsultant from "./components/AIConsultant/AIConsultant";
import OurWork from "./components/OurWork";
import { HeroStudioVisual, InstagramLink, StudioInvitation, StudioManifesto, StudioServices, StudioWork, useStudioMotion } from "./components/StudioMotion";
import "./cursor-performance.css";

function ThemeButton({ theme, onClick }) {
  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={onClick}
      aria-label="Toggle colour theme"
    >
      <span className="theme-track">
        <span className="theme-knob">
          {theme === "dark" ? "☾" : "☀"}
        </span>
      </span>
      <span className="theme-label">
        {theme === "dark" ? "Dark" : "Light"}
      </span>
    </button>
  );
}

export default function App() {
  useStudioMotion();
  const [theme, setTheme] = useState(
    () =>
      localStorage.getItem("vns-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light")
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [formState, setFormState] = useState("idle");
  const [formError, setFormError] = useState("");
  const [consultantOpen, setConsultantOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#111114" : "#fbf9f7");
    localStorage.setItem("vns-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    const sections = document.querySelectorAll(
      ".section-heading, .service-card, .work-card, .industry-card, .solve-grid article, .process-step, .founder-signature, .contact-copy, .contact-form, .next-steps li"
    );

    sections.forEach((section) => {
      section.classList.add("reveal");
      observer.observe(section);
    });

    return () => {
      observer.disconnect();
      sections.forEach((section) => section.classList.remove("reveal"));
    };
  }, []);

  const messageLink = brand.whatsapp
    ? `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(
        "Hi VNS Solutions, I would like to discuss a project."
      )}`
    : `mailto:${brand.email}?subject=${encodeURIComponent(
        "Project enquiry for VNS Solutions"
      )}`;

  async function handleSubmit(event) {
    event.preventDefault();
    if (formState === "sending") return;

    const formElement = event.currentTarget;
    const form = new FormData(formElement);

    setFormError("");
    setFormState("sending");

    const fallback =
      "We could not send your enquiry. Please email vnsolutions28@gmail.com directly.";

    try {
      const result = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });

      const data = await result.json().catch(() => null);

      if (!result.ok || data?.ok !== true) {
        setFormError(
          typeof data?.message === "string" ? data.message : fallback
        );
        setFormState("error");
        return;
      }

      formElement.reset();
      setFormState("sent");
    } catch {
      setFormError(fallback);
      setFormState("error");
    }
  }

 return (
  <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className="nav-shell">
        <nav className="nav page-width" aria-label="Main navigation">
          <a className="logo" href="#top" aria-label="VNS Solutions home">
            <span>V</span>NS<span className="dot">.</span>
          </a>

          <div
            className={`nav-links ${menuOpen ? "open" : ""}`}
            id="primary-navigation"
          >
            <a href="#our-work" onClick={() => setMenuOpen(false)}>Our Work</a>
            <a href="#process" onClick={() => setMenuOpen(false)}>Process</a>
            <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
            <a href="#industries" onClick={() => setMenuOpen(false)}>Industries</a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
            <InstagramLink url={brand.instagramUrl} />
          </div>

          <div className="nav-actions">
            <ThemeButton
              theme={theme}
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            />
            <a className="button button-small" href="#contact">
              Book a discovery <span>→</span>
            </a>
            <button
              className="menu-button"
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="primary-navigation"
            >
              {menuOpen ? "×" : "☰"}
            </button>
          </div>
        </nav>
      </header>

      <main id="main-content" className="vns-studio">
        <span id="top" />

        <section className="hero page-width">
          <div className="hero-ambient" aria-hidden="true">
            <span /><span /><span />
          </div>

          <div className="hero-copy">
            <p className="eyebrow">
              <span className="live-dot" /> Digital growth studio · India
            </p>
            <h1>
              <span className="hero-line"><span>A digital presence</span></span>
              <span className="hero-line"><span>that feels like</span></span>
              <span className="hero-line"><span><em>your business.</em></span></span>
            </h1>
            <p className="hero-text">
              Websites that help customers understand what you offer, find your
              business and get in touch. Built around your services, your voice
              and the way you work.
            </p>

            <div className="hero-actions">
              <a className="button" href="#contact">
                Start a conversation <span>→</span>
              </a>
              <button
                className="button ai-consultant-trigger"
                type="button"
                onClick={() => setConsultantOpen(true)}
              >
                Plan your project with AI <span>✦</span>
              </button>
              <a className="text-link" href="#work">
                Explore the possibilities <span>↘</span>
              </a>
            </div>

            <p className="hero-proof">
              Direct communication · Clear scope · Your website stays yours
            </p>
            <p className="hero-human">
              <b>Small studio. Focused attention.</b> A clear plan, regular
              previews and someone you can talk to throughout the build.
            </p>
            <a className="scroll-cue" href="#services">
              <span aria-hidden="true" /> Scroll to explore
            </a>
          </div>

          <HeroStudioVisual />
        </section>

        <section
          className="marquee"
          aria-label="Industries VNS Solutions serves"
        >
          <div className="marquee-track">
            <div className="marquee-group">
              <span>Restaurants</span><i>✦</i>
              <span>Clinics</span><i>✦</i>
              <span>Gyms</span><i>✦</i>
              <span>Salons</span><i>✦</i>
              <span>Real estate</span><i>✦</i>
              <span>Boutiques</span><i>✦</i>
              <span>Builders</span><i>✦</i>
              <span>Hotels</span><i>✦</i>
              <span>Studios</span><i>✦</i>
            </div>
            <div className="marquee-group" aria-hidden="true">
              <span>Restaurants</span><i>✦</i>
              <span>Clinics</span><i>✦</i>
              <span>Gyms</span><i>✦</i>
              <span>Salons</span><i>✦</i>
              <span>Real estate</span><i>✦</i>
              <span>Boutiques</span><i>✦</i>
              <span>Builders</span><i>✦</i>
              <span>Hotels</span><i>✦</i>
              <span>Studios</span><i>✦</i>
            </div>
          </div>
        </section>

        <StudioManifesto />

        <section
          className="section industries-section page-width"
          id="industries"
        >
          <p className="eyebrow">Industries</p>
          <div className="section-heading">
            <h2>
              Made for businesses that want to look <em>as good online</em> as
              they do in person.
            </h2>
            <p>
              We tailor the message, booking or enquiry path and follow-up
              around how your customers actually choose.
            </p>
          </div>
          <div className="industry-grid">
            {[
              ["01", "Restaurants", "Menus, reservations, catering enquiries and Google-first discovery."],
              ["02", "Clinics", "Clear services, appointments and credibility for every first-time visitor."],
              ["03", "Gyms", "Membership, consultation and enquiry journeys that are easy on mobile."],
              ["04", "Salons", "Service menus, stylist profiles and friction-free booking paths."],
              ["05", "Real estate", "Project showcases and qualified enquiries without missed follow-up."],
              ["06", "Boutiques", "A distinctive brand presence that moves visitors towards an order or visit."],
              ["07", "Builders", "Project details, location highlights and enquiries from serious buyers."],
              ["08", "Hotels", "Stay enquiries, room highlights and a more confident first impression."],
              ["09", "Studios", "Portfolio-led websites for photographers, architects, consultants and creators."],
            ].map(([number, title, text]) => (
              <article className="industry-card" data-tilt-card key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section page-width solve">
          <p className="eyebrow">What we solve</p>
          <div className="section-heading">
            <h2>Your website should make the next step <em>obvious.</em></h2>
            <p>
              Local businesses do not need more features. They need a clear
              online presence that answers questions and makes it easy to
              enquire, book, or order.
            </p>
          </div>
          <div className="solve-grid">
            <article data-tilt-card>
              <span>01</span>
              <h3>Hard to find online</h3>
              <p>
                Clear pages and local-search foundations help nearby customers
                discover your business.
              </p>
            </article>
            <article data-tilt-card>
              <span>02</span>
              <h3>Looks like everyone else</h3>
              <p>
                A tailored visual system makes your business feel distinct,
                credible and ready to choose.
              </p>
            </article>
            <article data-tilt-card>
              <span>03</span>
              <h3>Enquiries get missed</h3>
              <p>
                Simple forms, email routing and optional automation keep
                important conversations moving.
              </p>
            </article>
            <article data-tilt-card>
              <span>04</span>
              <h3>No clear next step</h3>
              <p>
                Every page is built around a useful action: enquire, book, order
                or get in touch.
              </p>
            </article>
          </div>
        </section>

        <StudioServices services={services} />

        <OurWork />

        <StudioWork work={work} />

        <section className="section page-width" id="process">
          <p className="eyebrow">How we work</p>
          <div className="section-heading">
            <h2>A simple, visible process.</h2>
            <p>
              No confusing handoff. You know what is happening, what you need to
              approve and what comes next.
            </p>
          </div>
          <div className="process-grid motion-scene">
            {[
              ["01", "Discover", "We discuss your business, your customers and the one result the project should achieve."],
              ["02", "Plan", "You receive a written scope, an agreed plan and a design direction before building starts."],
              ["03", "Build", "We create, test and refine the experience across phone, tablet and desktop."],
              ["04", "Launch", "The final website is launched in your name, with a handover and support plan."],
            ].map(([number, title, text]) => (
              <div className="process-step" key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section page-width promise">
          <div>
            <p className="eyebrow">Why VNS</p>
            <h2>Clarity builds trust.</h2>
          </div>
          <div className="promise-list">
            <p><b>Written scope.</b> You know what is included before work starts.</p>
            <p><b>Client ownership.</b> Your domain, hosting and final code remain yours.</p>
            <p><b>Practical AI.</b> We automate a defined task, never AI just for a trend.</p>
            <p>
              <b>Direct communication.</b> You speak directly with Vishwanth, who
              plans and builds your website.
            </p>
          </div>
        </section>

        <section className="section surface-section" id="faq">
          <div className="page-width faq-layout">
            <div>
              <p className="eyebrow">Questions</p>
              <h2>Before we start.</h2>
              <p>Good projects begin with a shared understanding. Here are the essentials.</p>
            </div>
            <div className="faq-list">
              {faqs.map(([question, answer], index) => (
                <div className="faq-item" key={question}>
                  <button
                    onClick={() => setOpenFaq(index === openFaq ? -1 : index)}
                    aria-expanded={index === openFaq}
                  >
                    {question}
                    <span>{index === openFaq ? "−" : "+"}</span>
                  </button>
                  {index === openFaq && <p>{answer}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <StudioInvitation />

        <section className="contact-section motion-scene" id="contact">
          <div className="page-width contact-layout">
            <div className="contact-copy">
              <p className="eyebrow">
                <span className="live-dot" /> Open for new projects
              </p>
              <h2>Let’s build something that earns its place in your business.</h2>
              <p>
                Leave your contact details and we’ll arrange a discovery call.
                We’ll discuss your goals and requirements
                together before suggesting the next step.
              </p>

              <div className="next-steps" aria-label="What happens next">
                <p className="mini-label">WHAT HAPPENS NEXT</p>
                <ol>
                  <li><span>01</span>Share your contact details</li>
                  <li><span>02</span>Arrange a discovery call</li>
                  <li><span>03</span>Discuss your project and next steps</li>
                </ol>
              </div>

              <a className="contact-email" href={`mailto:${brand.email}`}>
                {brand.email} <span>↗</span>
              </a>
              {brand.instagramUrl && (
                <div className="contact-socials">
                  <a className="contact-instagram" href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Visit VNS Solutions on Instagram (opens in a new tab)">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" focusable="false">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r=".9" fill="currentColor" stroke="none" />
                    </svg>
                    <span>Instagram · @vnssolutions.in</span><span aria-hidden="true">↗</span>
                  </a>
                </div>
              )}
              <p className="small-note">{brand.location}</p>
            </div>

            <form className="contact-form" onSubmit={handleSubmit} aria-labelledby="contact-form-title">
              <div className="contact-form-header">
                <p className="contact-form-kicker">LET’S TALK</p>
                <h3 id="contact-form-title">Request a discovery call.</h3>
                <p>Just your contact details for now. We’ll discuss the project on our call.</p>
                <p className="required-note">Fields marked <span aria-hidden="true">*</span> are required.</p>
              </div>
              <div className="website-field" aria-hidden="true">
                <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
              </div>

              <input type="hidden" name="requestType" value="discovery-call" />
              <fieldset className="contact-fieldset">
                <legend>Your contact details</legend>
                <div className="contact-field-grid">
                  <label htmlFor="contact-name">
                    <span>Full name <span className="required-marker" aria-hidden="true">*</span></span>
                    <input id="contact-name" required name="name" autoComplete="name" minLength={2} maxLength={80} placeholder="e.g. Priya Sharma" />
                  </label>
                  <label htmlFor="contact-email">
                    <span>Email address <span className="required-marker" aria-hidden="true">*</span></span>
                    <input id="contact-email" required type="email" name="email" autoComplete="email" maxLength={160} placeholder="you@business.com" aria-describedby="contact-email-help" />
                    <small id="contact-email-help">We’ll send your reply here.</small>
                  </label>
                  <label htmlFor="contact-phone">
                    <span>Phone / WhatsApp <span className="required-marker" aria-hidden="true">*</span></span>
                    <input id="contact-phone" required type="tel" name="phone" inputMode="tel" autoComplete="tel" minLength={7} maxLength={40} placeholder="+91 98765 43210" aria-describedby="contact-phone-help" />
                    <small id="contact-phone-help">Include your country code.</small>
                  </label>
                  <label htmlFor="contact-business">
                    <span>Business name &amp; type <span className="required-marker" aria-hidden="true">*</span></span>
                    <input id="contact-business" required name="business" autoComplete="organization" minLength={2} maxLength={120} placeholder="e.g. Bloom Dental Clinic" />
                  </label>
                </div>
              </fieldset>

              <p className="form-privacy">We’ll use these details to arrange a conversation. We’ll discuss your project on the call.</p>

              <button
                className="button"
                type="submit"
                disabled={formState === "sending"}
              >
                {formState === "sending" ? "Sending your request…" : "Request a discovery call"}
              </button>

              {formState === "sent" && (
                <p className="form-success" role="status">
                  Thank you. Your call request has been sent. We’ll contact you to arrange a suitable time.
                </p>
              )}

              {formState === "error" && (
                <p className="form-error" role="alert">{formError}</p>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className="studio-footer">
        <section
          className="page-width founder-signature"
          id="studio"
          aria-labelledby="founder-name"
        >
          <div>
            <p className="founder-label">A note from the founder</p>
            <h2 id="founder-name">
              Vishwanth<span aria-hidden="true">.</span>
            </h2>
            <p className="founder-role">Founder, VNS Solutions</p>
          </div>
          <div className="founder-message">
            <p>
              I work directly with each business. We’ll start with what your
              customers need, agree on a clear scope and review the website
              together as it takes shape.
            </p>
            <a href="#contact">
              Tell me what you’re building <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        <div className="page-width footer-grid">
          <div>
            <a className="logo" href="#top">
              <span>V</span>NS<span className="dot">.</span>
            </a>
            <p className="footer-note">
              Thoughtful websites and practical automation for businesses ready
              to grow.
            </p>
          </div>

          <div>
            <p className="footer-label">Studio</p>
            <a href="#studio">Meet the founder</a>
            <a href="#our-work">Our Work</a>
            <a href="#work">Concepts</a>
            <a href="#process">Process</a>
            <a href="#services">Services</a>
            <a href="#faq">FAQ</a>
          </div>

          <div>
            <p className="footer-label">Industries</p>
            <a href="#industries">Restaurants & cafés</a>
            <a href="#industries">Clinics & wellness</a>
            <a href="#industries">Gyms & salons</a>
            <a href="#industries">Real estate</a>
          </div>

          <div>
            <p className="footer-label">Contact</p>
            <a
              href={messageLink}
              target={brand.whatsapp ? "_blank" : undefined}
              rel="noreferrer"
            >
              {brand.whatsapp ? "WhatsApp us ↗" : "Email us ↗"}
            </a>
            <InstagramLink url={brand.instagramUrl} />
            <p className="footer-location">
              Based in India · Working with businesses across industries
            </p>
          </div>
        </div>

        <div className="page-width footer-studio-wordmark motion-scene">
          <div aria-label="VNS Solutions"><span>VNS</span><em>SOLUTIONS.</em></div>
          <p>THOUGHTFUL DESIGN. PRACTICAL TECHNOLOGY.</p>
        </div>

        <div className="page-width footer-bottom">
          <p>© {new Date().getFullYear()} VNS Solutions. All rights reserved.</p>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>

      <AIConsultant
        open={consultantOpen}
        onClose={() => setConsultantOpen(false)}
      />
    </>
  );
}
