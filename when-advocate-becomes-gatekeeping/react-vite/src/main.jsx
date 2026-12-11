import { StrictMode, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { article } from "./article-data.js";
import "./styles.css";

const THEMES = {
  void: {
    name: "VOID",
    bg: "#090910",
    fg: "#b8bdd0",
    card: "#101018",
    surface: "#181826",
    primary: "#0099bb",
    primaryFg: "#090910",
    accent: "#aa2448",
    accentFg: "#d8d8e8",
    mutedFg: "#525268",
    border: "rgba(0,153,187,0.12)",
    glow: "rgba(0,153,187,0.16)",
  },
  ember: {
    name: "EMBER",
    bg: "#0e0804",
    fg: "#c8c0b4",
    card: "#190e08",
    surface: "#22120a",
    primary: "#bb4d1e",
    primaryFg: "#0e0804",
    accent: "#a87e26",
    accentFg: "#0e0804",
    mutedFg: "#6e4e30",
    border: "rgba(187,77,30,0.12)",
    glow: "rgba(187,77,30,0.18)",
  },
  matrix: {
    name: "MATRIX",
    bg: "#060d08",
    fg: "#b0c8b8",
    card: "#0a1a0e",
    surface: "#0f2214",
    primary: "#00aa55",
    primaryFg: "#060d08",
    accent: "#8833cc",
    accentFg: "#d8c8e8",
    mutedFg: "#3e6650",
    border: "rgba(0,170,85,0.12)",
    glow: "rgba(0,170,85,0.16)",
  },
  neon: {
    name: "NEON",
    bg: "#0c060c",
    fg: "#c0b0c8",
    card: "#160a1a",
    surface: "#1e0e26",
    primary: "#a030c0",
    primaryFg: "#e8d8f0",
    accent: "#0099bb",
    accentFg: "#0c060c",
    mutedFg: "#70507a",
    border: "rgba(160,48,192,0.12)",
    glow: "rgba(160,48,192,0.16)",
  },
};

function adjustColor(color, brightness) {
  const factor = brightness / 100;
  const hex = color.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
  if (hex) {
    return `#${hex
      .slice(1)
      .map((channel) =>
        Math.min(255, Math.max(0, Math.round(Number.parseInt(channel, 16) * factor)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")}`;
  }

  const rgba = color.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(\s*,\s*[\d.]+)?\s*\)$/i);
  if (rgba) {
    const channels = rgba
      .slice(1, 4)
      .map((channel) => Math.min(255, Math.max(0, Math.round(Number(channel) * factor))));
    return `rgba(${channels.join(",")}${rgba[4] ?? ",1"})`;
  }

  return color;
}

function themeVariables(theme, brightness) {
  const adjusted = Object.fromEntries(
    Object.entries(theme).map(([key, value]) => [key, key === "name" ? value : adjustColor(value, brightness)]),
  );

  return {
    "--bg": adjusted.bg,
    "--fg": adjusted.fg,
    "--card": adjusted.card,
    "--surface": adjusted.surface,
    "--primary": adjusted.primary,
    "--primary-fg": adjusted.primaryFg,
    "--accent": adjusted.accent,
    "--accent-fg": adjusted.accentFg,
    "--muted-fg": adjusted.mutedFg,
    "--border": adjusted.border,
    "--glow": adjusted.glow,
    "--article-heading": adjustColor("#d7dae2", brightness),
    "--article-body": adjustColor("#b8bdc9", brightness),
    "--article-white": adjustColor("#f4f4f7", brightness),
    "--speaker-me": adjustColor("#f2c94c", brightness),
    "--speaker-orion": adjustColor("#bd6268", brightness),
  };
}

function assetUrl(filename) {
  return `${import.meta.env.BASE_URL}assets/${filename}`;
}

function RichText({ block }) {
  if (block.strikeText && block.text?.includes(block.strikeText)) {
    const strikeStart = block.text.indexOf(block.strikeText);
    return (
      <>
        {block.text.slice(0, strikeStart)}
        <span className="struck-text">{block.strikeText}</span>
        {block.text.slice(strikeStart + block.strikeText.length)}
      </>
    );
  }

  if (block.highlight && (block.plainPrefix || block.plainSuffix)) {
    const start = block.plainPrefix?.length ?? 0;
    const end = block.plainSuffix ? -block.plainSuffix.length : undefined;
    return (
      <>
        {block.plainPrefix && <span className="plain-segment">{block.plainPrefix}</span>}
        <span className="emphasized-segment">{block.text?.slice(start, end)}</span>
        {block.plainSuffix && <span className="plain-segment">{block.plainSuffix}</span>}
      </>
    );
  }

  return block.text;
}

function ArticleBlock({ block, onExpand }) {
  return (
    <div className="article-block">
      {block.heading && <h2>{block.heading}</h2>}

      {block.relatedUrl ? (
        <a className="related-card" href={block.relatedUrl} target="_blank" rel="noopener noreferrer">
          <span className="related-eyebrow">RELATED READING //</span>
          <span className="related-title">{block.relatedLabel}</span>
          <span className="related-action">OPEN ARTICLE ↗</span>
        </a>
      ) : block.downloadUrl ? (
        <aside className="download-card">
          <p className="download-eyebrow">VIDEO ARCHIVE //</p>
          <p className="download-meta">{block.downloadMeta}</p>
          <a href={block.downloadUrl} target="_blank" rel="noopener noreferrer">
            {block.downloadLabel} ↓
          </a>
        </aside>
      ) : block.image ? (
        <figure className={block.secondaryImage ? "gallery" : "article-image"}>
          <div className="image-grid">
            {[block.image, block.secondaryImage].filter(Boolean).map((image, index) => {
              const alt = index === 0 ? block.imageAlt : block.secondaryImageAlt;
              return (
                <button
                  className="image-button"
                  type="button"
                  aria-label={`Expand image: ${alt}`}
                  onClick={() => onExpand({ src: assetUrl(image), alt })}
                  key={image}
                >
                  <img
                    src={assetUrl(image)}
                    alt={alt}
                    loading="lazy"
                    className={block.imageDimmed && index === 0 ? "dimmed" : ""}
                  />
                </button>
              );
            })}
          </div>
          {block.imageHint && <figcaption>{block.imageHint}</figcaption>}
        </figure>
      ) : block.instagramUrl ? (
        <figure className="instagram">
          <div className="instagram-frame">
            <iframe
              src={block.instagramUrl}
              title="Instagram video referenced in this entry"
              loading="lazy"
              allowFullScreen
            />
          </div>
          {block.instagramCaption && <figcaption>{block.instagramCaption}</figcaption>}
        </figure>
      ) : (
        <p
          className={[
            block.type === "callout" ? "callout" : "",
            block.type === "quote" ? "quote" : "",
            block.highlight ? "highlight" : "",
            block.enlarged ? "enlarged" : "",
            block.bold ? "bold" : "",
            block.whiteText ? "white-text" : "",
            block.spaced ? "spaced" : "",
            block.strongerGlow ? "stronger-glow" : "",
            block.speakerTone === "me" ? "speaker-me" : "",
            block.speakerTone === "orion" ? "speaker-orion" : "",
            block.italic ? "italic" : "",
            block.preserveLines ? "preserve-lines" : "",
            block.standaloneQuote ? "standalone-quote" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={block.sizeIncreasePt ? { fontSize: `calc(1.2rem + ${block.sizeIncreasePt}pt)` } : undefined}
        >
          <RichText block={block} />
        </p>
      )}
    </div>
  );
}

function App() {
  const [themeKey, setThemeKey] = useState("void");
  const [brightness, setBrightness] = useState(100);
  const [expandedImage, setExpandedImage] = useState(null);
  const variables = useMemo(() => themeVariables(THEMES[themeKey], brightness), [themeKey, brightness]);

  useEffect(() => {
    if (!expandedImage) return undefined;
    const previousOverflow = document.body.style.overflow;
    const close = (event) => event.key === "Escape" && setExpandedImage(null);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", close);
    };
  }, [expandedImage]);

  return (
    <div className="site" style={variables}>
      <aside className="theme-bar" aria-label="Display controls">
        <span className="control-label">COLOR THEME //</span>
        <div className="theme-options">
          {Object.entries(THEMES).map(([key, theme]) => (
            <button
              type="button"
              className={key === themeKey ? "theme-button active" : "theme-button"}
              onClick={() => setThemeKey(key)}
              aria-pressed={key === themeKey}
              key={key}
            >
              {theme.name}
            </button>
          ))}
        </div>
        <div className="brightness-control">
          <label htmlFor="brightness">BRIGHTNESS //</label>
          <input
            id="brightness"
            type="range"
            min="70"
            max="130"
            step="5"
            value={brightness}
            onChange={(event) => setBrightness(Number(event.target.value))}
          />
          <output htmlFor="brightness">{brightness}%</output>
        </div>
      </aside>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="UNMASKED article home">
          <span className="brand-mark" />
          <span>UN<span>MASKED</span></span>
        </a>
        <span className="site-tag">AUTISTIC BLOG</span>
      </header>

      <main id="top">
        <header className="article-header">
          <div className="article-glow" />
          <div className="article-heading">
            <div className="article-meta">
              <span className="tag">{article.tag}</span>
              <span>{article.date}</span>
              <span aria-hidden="true">·</span>
              <span>{article.readTime}</span>
            </div>
            <h1>{article.title}</h1>
            <p>{article.subtitle}</p>
          </div>
        </header>

        <div className="article-divider" />

        <article className="article-body">
          {article.body.map((block, index) => (
            <ArticleBlock block={block} onExpand={setExpandedImage} key={index} />
          ))}
        </article>
      </main>

      <footer>
        <a className="brand footer-brand" href="#top">
          <span className="brand-mark" />
          <span>UN<span>MASKED</span></span>
        </a>
        <p>© 2026 UNMASKED · FIRST-PERSON AUTISTIC WRITING · ALL VIEWS PERSONAL</p>
      </footer>

      {expandedImage && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Expanded article image" onClick={() => setExpandedImage(null)}>
          <div className="lightbox-content" onClick={(event) => event.stopPropagation()}>
            <button type="button" autoFocus onClick={() => setExpandedImage(null)}>
              CLOSE
            </button>
            <img src={expandedImage.src} alt={expandedImage.alt} />
          </div>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
