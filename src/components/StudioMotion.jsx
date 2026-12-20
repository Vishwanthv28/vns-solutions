import { useEffect, useId, useRef } from "react";
import { advanceBadgeSpring, badgeEntranceState, badgeTetherPath, clamp } from "./badgeMotion";

export function useStudioMotion() {
  useEffect(() => {
    const root = document.querySelector(".vns-studio");
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup = () => {};

    function configure() {
      cleanup();
      if (preference.matches || !("IntersectionObserver" in window)) return;

      const scenes = [...document.querySelectorAll(".motion-scene")];
      const activeScenes = new Set();
      const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
      let hoverCard = null;
      let pointerX = 0;
      let pointerY = 0;
      let frame = 0;
      root.classList.add("studio-motion-ready");

      function update() {
        frame = 0;
        activeScenes.forEach((scene) => {
          const bounds = scene.getBoundingClientRect();
          const progress = Math.max(0, Math.min(1,
            (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)
          ));
          scene.style.setProperty("--scene-progress", progress.toFixed(3));
          scene.style.setProperty("--scene-scatter", Math.max(0, Math.min(1, (.53 - progress) / .28)).toFixed(3));
          if (scene.classList.contains("process-grid")) {
            const processProgress = Math.max(0, Math.min(1,
              (window.innerHeight * .75 - bounds.top) / bounds.height
            ));
            scene.style.setProperty("--process-progress", processProgress.toFixed(3));
          }
        });
        if (hoverCard) {
          const bounds = hoverCard.getBoundingClientRect();
          const x = Math.max(0, Math.min(1, (pointerX - bounds.left) / bounds.width));
          const y = Math.max(0, Math.min(1, (pointerY - bounds.top) / bounds.height));
          hoverCard.style.setProperty("--tile-rotate-x", `${(0.5 - y) * 5}deg`);
          hoverCard.style.setProperty("--tile-rotate-y", `${(x - 0.5) * 5}deg`);
          hoverCard.style.setProperty("--tile-light-x", `${x * 100}%`);
          hoverCard.style.setProperty("--tile-light-y", `${y * 100}%`);
        }
      }

      function scheduleUpdate() {
        if (!frame) frame = window.requestAnimationFrame(update);
      }

      function resetCard() {
        hoverCard?.style.removeProperty("--tile-rotate-x");
        hoverCard?.style.removeProperty("--tile-rotate-y");
        hoverCard = null;
      }

      function movePointer(event) {
        if (!finePointer.matches || event.pointerType !== "mouse") return;
        const nextCard = event.target.closest("[data-tilt-card]");
        if (nextCard !== hoverCard) {
          resetCard();
          hoverCard = nextCard;
        }
        pointerX = event.clientX;
        pointerY = event.clientY;
        scheduleUpdate();
      }

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          target.classList.toggle("is-in-view", isIntersecting);
          if (isIntersecting) {
            target.classList.add("has-entered");
            activeScenes.add(target);
          } else {
            activeScenes.delete(target);
          }
        });
        scheduleUpdate();
      }, { rootMargin: "80px 0px", threshold: 0 });

      scenes.forEach((scene) => observer.observe(scene));
      window.addEventListener("scroll", scheduleUpdate, { passive: true });
      window.addEventListener("resize", scheduleUpdate);
      root.addEventListener("pointermove", movePointer, { passive: true });
      root.addEventListener("pointerleave", resetCard);
      window.addEventListener("blur", resetCard);
      cleanup = () => {
        observer.disconnect();
        window.removeEventListener("scroll", scheduleUpdate);
        window.removeEventListener("resize", scheduleUpdate);
        root.removeEventListener("pointermove", movePointer);
        root.removeEventListener("pointerleave", resetCard);
        window.removeEventListener("blur", resetCard);
        resetCard();
        window.cancelAnimationFrame(frame);
        root.classList.remove("studio-motion-ready");
        scenes.forEach((scene) => {
          scene.classList.remove("is-in-view", "has-entered");
          scene.style.removeProperty("--scene-progress");
          scene.style.removeProperty("--scene-scatter");
          scene.style.removeProperty("--process-progress");
        });
      };
    }

    configure();
    preference.addEventListener("change", configure);
    return () => {
      cleanup();
      preference.removeEventListener("change", configure);
    };
  }, []);
}

function StudioSymbol({ type = "website" }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
      {type === "website" && <>
        <rect x="12" y="20" width="76" height="59" rx="5" />
        <path d="M12 35h76M21 27h1m7 0h1m7 0h1M24 47h22v20H24zM56 48h18M56 57h18M56 66h10" />
      </>}
      {type === "assistant" && <>
        <path d="M24 22h52a9 9 0 0 1 9 9v32a9 9 0 0 1-9 9H46L27 85V72h-3a9 9 0 0 1-9-9V31a9 9 0 0 1 9-9Z" />
        <path d="m50 33 4 11 12 4-12 4-4 12-4-12-12-4 12-4 4-11Z" />
      </>}
      {type === "automation" && <>
        <rect x="35" y="12" width="30" height="25" rx="5" />
        <rect x="9" y="65" width="30" height="25" rx="5" />
        <rect x="61" y="65" width="30" height="25" rx="5" />
        <path d="M50 37v13H24v15m26-15h26v15" />
      </>}
    </svg>
  );
}

export function HangingBadge({ service, index = 0, hero = false }) {
  const symbols = ["website", "assistant", "automation"];
  const instructionId = useId();
  const tetherId = `badge-tether-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const surfaceRef = useRef(null);
  const hangerRef = useRef(null);
  const tetherRef = useRef(null);
  const drag = useRef(null);
  const frame = useRef(0);
  const dragFrame = useRef(0);
  const userEngaged = useRef(false);
  const motion = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const limits = useRef({ x: 180, minY: -110, maxY: 95 });
  const width = hero ? 255 : 245;
  const strapLength = hero ? 170 : 140;

  function paint() {
    const { x, y } = motion.current;
    const surface = surfaceRef.current;
    if (!surface) return;
    surface.style.setProperty("--badge-x", `${x}px`);
    surface.style.setProperty("--badge-y", `${y}px`);
    surface.style.setProperty("--badge-roll", `${clamp(-x * .055, -12, 12)}deg`);
    surface.style.setProperty("--badge-tilt-x", `${clamp(-y * .035, -6, 6)}deg`);
    surface.style.setProperty("--badge-tilt-y", `${clamp(x * .06, -12, 12)}deg`);
    tetherRef.current?.setAttribute("d", badgeTetherPath(width, strapLength, x, y));
  }

  function stopSpring() {
    window.cancelAnimationFrame(frame.current);
    window.cancelAnimationFrame(dragFrame.current);
    frame.current = 0;
    dragFrame.current = 0;
  }

  function measureLimits() {
    const hanger = hangerRef.current;
    const scale = hanger.getBoundingClientRect().width / hanger.offsetWidth;
    const bounds = hanger.getBoundingClientRect();
    // Allow movement beyond the old panel, while retaining a viewport margin.
    const edgeRoom = Math.min(bounds.left - 20, window.innerWidth - bounds.right - 20) / scale;
    limits.current = { x: Math.min(200, Math.max(20, edgeRoom)), minY: -110, maxY: 95 };
    return scale;
  }

  function reset() {
    stopSpring();
    motion.current = { x: 0, y: 0, vx: 0, vy: 0 };
    paint();
  }

  function returnToRest() {
    stopSpring();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reset();
      return;
    }
    let previous = performance.now();
    function tick(now) {
      motion.current = advanceBadgeSpring(motion.current, now - previous, limits.current);
      previous = now;
      paint();
      frame.current = motion.current.settled ? 0 : window.requestAnimationFrame(tick);
    }
    frame.current = window.requestAnimationFrame(tick);
  }

  function startDrag(event) {
    if (event.button !== 0 || !event.isPrimary || drag.current) return;
    if (!event.target.closest(".badge-card-body, .badge-tether")) return;
    userEngaged.current = true;
    stopSpring();
    const scale = measureLimits();
    drag.current = {
      pointerId: event.pointerId, x: event.clientX, y: event.clientY,
      originX: motion.current.x, originY: motion.current.y, scale,
      lastTime: performance.now(),
    };
    motion.current.vx = 0;
    motion.current.vy = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.dragging = "true";
    event.currentTarget.dataset.input = "pointer";
    event.preventDefault();
  }

  function moveDrag(event) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const x = clamp(current.originX + (event.clientX - current.x) / current.scale, -limits.current.x, limits.current.x);
    const y = clamp(current.originY + (event.clientY - current.y) / current.scale, limits.current.minY, limits.current.maxY);
    const now = performance.now();
    const dt = Math.max(8, now - current.lastTime) / (1000 / 60);
    const vx = motion.current.vx * .6 + clamp((x - motion.current.x) / dt, -12, 12) * .4;
    const vy = motion.current.vy * .6 + clamp((y - motion.current.y) / dt, -12, 12) * .4;
    motion.current = { x, y, vx, vy };
    current.lastTime = now;
    if (!dragFrame.current) {
      dragFrame.current = window.requestAnimationFrame(() => {
        dragFrame.current = 0;
        if (drag.current) paint();
      });
    }
  }

  function endDrag(event) {
    const surface = surfaceRef.current;
    const current = drag.current;
    if (!surface || !current || (event?.pointerId != null && event.pointerId !== current.pointerId)) return;
    window.cancelAnimationFrame(dragFrame.current);
    dragFrame.current = 0;
    paint();
    drag.current = null;
    delete surface.dataset.dragging;
    if (surface.hasPointerCapture(current.pointerId)) surface.releasePointerCapture(current.pointerId);
    // Pausing while holding the card removes fling momentum; movement still
    // springs back from its actual release position.
    if (performance.now() - current.lastTime > 90 || event?.type !== "pointerup") {
      motion.current.vx = 0;
      motion.current.vy = 0;
    }
    returnToRest();
  }

  function handleKey(event) {
    event.currentTarget.dataset.input = "keyboard";
    const movement = {
      ArrowLeft: [-24, 0], ArrowRight: [24, 0],
      ArrowUp: [0, -24], ArrowDown: [0, 24],
    }[event.key];
    if (movement) {
      userEngaged.current = true;
      event.preventDefault();
      stopSpring();
      measureLimits();
      motion.current = {
        x: clamp(motion.current.x + movement[0], -limits.current.x, limits.current.x),
        y: clamp(motion.current.y + movement[1], limits.current.minY, limits.current.maxY),
        vx: 0, vy: 0,
      };
      paint();
    } else if (event.key === "Escape" || event.key === "Home") {
      userEngaged.current = true;
      event.preventDefault();
      endDrag();
      reset();
    }
  }

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let entrancePlayed = false;
    let observer;

    function playEntrance() {
      if (entrancePlayed) return;
      entrancePlayed = true;
      observer?.disconnect();
      if (preference.matches || userEngaged.current || document.hidden) return;
      measureLimits();
      motion.current = badgeEntranceState(index, limits.current);
      paint();
      returnToRest();
    }

    function settleImmediately() {
      endDrag();
      reset();
    }

    function handlePreference() {
      if (preference.matches) {
        entrancePlayed = true;
        observer?.disconnect();
        settleImmediately();
      }
    }

    function handleVisibility() {
      if (document.hidden) settleImmediately();
    }

    if (preference.matches) {
      entrancePlayed = true;
    } else if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some(entry => entry.isIntersecting)) playEntrance();
      }, { threshold: .3 });
      observer.observe(surfaceRef.current);
    } else {
      playEntrance();
    }

    preference.addEventListener("change", handlePreference);
    window.addEventListener("blur", settleImmediately);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      observer?.disconnect();
      preference.removeEventListener("change", handlePreference);
      window.removeEventListener("blur", settleImmediately);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.cancelAnimationFrame(frame.current);
      window.cancelAnimationFrame(dragFrame.current);
    };
  }, []);

  return (
    <div className={`badge-stage ${hero ? "badge-stage-hero" : ""}`}>
      <div className="badge-halo" />
      <div className="badge-drag-surface" ref={surfaceRef} tabIndex={0} role="group"
        aria-label={`Interactive ${hero ? "VNS studio" : service.title} card`}
        aria-describedby={instructionId}
        onPointerDown={startDrag} onPointerMove={moveDrag}
        onPointerUp={endDrag} onPointerCancel={endDrag}
        onLostPointerCapture={endDrag} onKeyDown={handleKey}
        onBlur={() => {
          delete surfaceRef.current.dataset.input;
          if (!drag.current) returnToRest();
        }}
      >
        <div className="badge-hanger" ref={hangerRef}>
          <svg className="badge-tether" viewBox={`0 0 ${width} 460`} aria-hidden="true">
            <defs><path id={tetherId} ref={tetherRef} d={badgeTetherPath(width, strapLength, 0, 0)} /></defs>
            <use href={`#${tetherId}`} className="tether-edge" />
            <use href={`#${tetherId}`} className="tether-ribbon" />
            <text><textPath href={`#${tetherId}`} startOffset="9">VNS SOLUTIONS · DIGITAL STUDIO</textPath></text>
          </svg>
          <div className="badge-card-body" style={{ top: strapLength - 4 }}>
            <div className="badge-clip" />
            <div className="studio-badge">
              <div className="badge-header"><span>VNS.</span><span>DIGITAL STUDIO</span></div>
              <StudioSymbol type={symbols[index % symbols.length]} />
              <div className="badge-details">
                <span className="badge-kicker">BUILT AROUND YOUR BUSINESS</span>
                <strong>{hero ? "Your next chapter." : service.title}</strong>
                <span className="badge-tags">{hero ? "DESIGN / BUILD / LAUNCH" : service.tags.join(" / ")}</span>
              </div>
              <div className="badge-bottom"><span>VNS SOLUTIONS</span><span>{hero ? "✦" : service.number}</span></div>
            </div>
          </div>
        </div>
      </div>
      <span className="badge-instructions" id={instructionId}>
        Grab and drag · Release to swing back
        <span className="badge-keyboard-hint"> · Arrow keys to move · Esc to reset</span>
      </span>
    </div>
  );
}

export function HeroStudioVisual() {
  return (
    <div className="hero-studio-visual motion-scene" role="group" aria-label="VNS Solutions studio preview">
      <HangingBadge hero />
      <div className="floating-preview preview-browser" aria-hidden="true">
        <div className="preview-chrome"><i /><i /><i /><span>YOUR BUSINESS</span></div>
        <b>A better<br /><em>first impression.</em></b>
        <div className="preview-lines"><span /><span /></div>
        <span className="preview-cta">Let’s talk</span>
      </div>
      <div className="floating-preview preview-enquiry" aria-hidden="true">
        <span className="enquiry-check">✓</span>
        <div><b>New enquiry</b><span>A conversation starts here.</span></div>
      </div>
      <span className="visual-caption">WEBSITES · AI SUPPORT · AUTOMATION</span>
    </div>
  );
}

export function StudioManifesto() {
  const lines = [
    ["Good", "design", "gets", "noticed."],
    ["Useful", "technology"],
    ["moves", "your", "business", "forward."],
  ];
  return (
    <section className="studio-manifesto motion-scene page-width" aria-labelledby="manifesto-title">
      <p className="eyebrow">The VNS point of view</p>
      <h2 id="manifesto-title">
        {lines.map((words, lineIndex) => <span className="manifesto-line" key={lineIndex}>
          {words.map((word, wordIndex) => <span className="manifesto-word" key={word} style={{
            "--word-x": `${(wordIndex % 2 ? 1 : -1) * (14 + lineIndex * 10)}px`,
            "--word-y": `${(wordIndex % 2 ? -1 : 1) * (18 + lineIndex * 8)}px`,
            "--word-angle": `${wordIndex % 2 ? 4 : -4}deg`,
          }}>{word === "noticed." || word === "forward." ? <em>{word}</em> : word}{wordIndex < words.length - 1 ? " " : ""}</span>)}
        </span>)}
      </h2>
      <div className="manifesto-foot"><span className="studio-spark" aria-hidden="true">✳</span><p>From the first impression to the next enquiry.<br />Every detail should have a purpose.</p></div>
    </section>
  );
}

export function StudioServices({ services }) {
  return (
    <section className="studio-services section page-width" id="services" aria-labelledby="services-title">
      <div className="studio-section-intro motion-scene">
        <p className="eyebrow">What we do</p>
        <h2 id="services-title">Small details.<br /><em>Big possibilities.</em></h2>
        <p>Websites that feel like you. Helpful AI. Workflows that give you time back.</p>
      </div>
      {services.map((service, index) => (
        <article className={`studio-service-row motion-scene service-row-${index}`} key={service.number}>
          <HangingBadge service={service} index={index} />
          <div className="studio-service-copy">
            <p className="eyebrow">{service.number} / {service.tags[0]}</p>
            <h3>{service.title}</h3>
            <p>{service.text}</p>
            <div className="tag-row">{service.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
            <a className="studio-inline-link" href="#contact">Discuss this service</a>
          </div>
        </article>
      ))}
    </section>
  );
}

export function StudioWork({ work }) {
  return (
    <section className="studio-work section" id="work" aria-labelledby="work-title">
      <div className="page-width">
        <div className="studio-section-intro motion-scene">
          <p className="eyebrow">Explore the possibilities</p>
          <h2 id="work-title">Real ideas.<br /><em>Something you can try.</em></h2>
          <p>Original concept projects. Explore the demos to see how a website, assistant, or workflow could work for your business.</p>
        </div>
        <div className="studio-project-list">
          {work.map((project, index) => (
            <article className={`studio-project motion-scene studio-project-${index}`} key={project.title}>
              <div className="project-backdrop" aria-hidden="true" style={{ backgroundImage: `url("${project.image}")` }} />
              <div className="project-info">
                <p className="eyebrow">{project.type}</p>
                <h3>{project.title}</h3>
                <p>{project.text}</p>
                <div className="tag-row">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                <a className="button studio-demo-link" href={project.href}>Explore the demo</a>
              </div>
              <a className="project-window" href={project.href} aria-label={`Explore ${project.title}`}>
                <div className="project-window-bar" aria-hidden="true"><span>VNS CONCEPT STUDIO</span><span>LIVE DEMO</span></div>
                <img src={project.image} alt={project.imageAlt} width="1348" height="926" loading="lazy" />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StudioInvitation() {
  return (
    <section className="studio-invitation motion-scene" aria-labelledby="invitation-title">
      <div className="invitation-sculpture" aria-hidden="true">
        <div className="sculpture-orbit orbit-a" />
        <div className="sculpture-orbit orbit-b" />
        <div className="sculpture-orbit orbit-c" />
        <div className="sculpture-core">VNS<span>.</span></div>
      </div>
      <div className="invitation-copy page-width">
        <p className="eyebrow">Your next chapter starts here</p>
        <h2 id="invitation-title">Have an idea?<br /><em>Let’s make it happen.</em></h2>
        <p>Tell us what your business needs.<br />We’ll work out a clear way forward, together.</p>
        <a className="button" href="#contact">Start your project</a>
      </div>
    </section>
  );
}

export function InstagramLink({ url, className = "" }) {
  if (!url) return null;
  return <a className={className} href={url} target="_blank" rel="noopener noreferrer">Instagram</a>;
}
