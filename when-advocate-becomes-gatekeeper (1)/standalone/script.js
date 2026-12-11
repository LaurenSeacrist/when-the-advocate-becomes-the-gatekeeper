import { article } from "./article-data.js";

const THEMES = {
  void: {
    name: "VOID", bg: "#090910", fg: "#b8bdd0", card: "#101018", surface: "#181826",
    primary: "#0099bb", primaryFg: "#090910", accent: "#aa2448", accentFg: "#d8d8e8",
    mutedFg: "#525268", border: "rgba(0,153,187,0.12)", glow: "rgba(0,153,187,0.16)",
  },
  ember: {
    name: "EMBER", bg: "#0e0804", fg: "#c8c0b4", card: "#190e08", surface: "#22120a",
    primary: "#bb4d1e", primaryFg: "#0e0804", accent: "#a87e26", accentFg: "#0e0804",
    mutedFg: "#6e4e30", border: "rgba(187,77,30,0.12)", glow: "rgba(187,77,30,0.18)",
  },
  matrix: {
    name: "MATRIX", bg: "#060d08", fg: "#b0c8b8", card: "#0a1a0e", surface: "#0f2214",
    primary: "#00aa55", primaryFg: "#060d08", accent: "#8833cc", accentFg: "#d8c8e8",
    mutedFg: "#3e6650", border: "rgba(0,170,85,0.12)", glow: "rgba(0,170,85,0.16)",
  },
  neon: {
    name: "NEON", bg: "#0c060c", fg: "#c0b0c8", card: "#160a1a", surface: "#1e0e26",
    primary: "#a030c0", primaryFg: "#e8d8f0", accent: "#0099bb", accentFg: "#0c060c",
    mutedFg: "#70507a", border: "rgba(160,48,192,0.12)", glow: "rgba(160,48,192,0.16)",
  },
};

let activeTheme = "void";
let brightness = 100;

function adjustColor(color, value) {
  const factor = value / 100;
  const hex = color.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
  if (hex) {
    return `#${hex.slice(1).map((channel) =>
      Math.min(255, Math.max(0, Math.round(Number.parseInt(channel, 16) * factor)))
        .toString(16).padStart(2, "0"),
    ).join("")}`;
  }

  const rgba = color.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(\s*,\s*[\d.]+)?\s*\)$/i);
  if (rgba) {
    const channels = rgba.slice(1, 4).map((channel) =>
      Math.min(255, Math.max(0, Math.round(Number(channel) * factor))),
    );
    return `rgba(${channels.join(",")}${rgba[4] ?? ",1"})`;
  }
  return color;
}

function applyTheme() {
  const theme = THEMES[activeTheme];
  const root = document.documentElement;
  const cssNames = {
    bg: "bg", fg: "fg", card: "card", surface: "surface", primary: "primary",
    primaryFg: "primary-fg", accent: "accent", accentFg: "accent-fg",
    mutedFg: "muted-fg", border: "border", glow: "glow",
  };

  Object.entries(cssNames).forEach(([key, cssName]) => {
    root.style.setProperty(`--${cssName}`, adjustColor(theme[key], brightness));
  });
  root.style.setProperty("--article-heading", adjustColor("#d7dae2", brightness));
  root.style.setProperty("--article-body", adjustColor("#b8bdc9", brightness));
  root.style.setProperty("--article-white", adjustColor("#f4f4f7", brightness));
  root.style.setProperty("--speaker-me", adjustColor("#f2c94c", brightness));
  root.style.setProperty("--speaker-orion", adjustColor("#bd6268", brightness));

  document.querySelectorAll(".theme-button").forEach((button) => {
    const isActive = button.dataset.theme === activeTheme;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function openLightbox(src, alt) {
  const lightbox = document.querySelector("#lightbox");
  const image = document.querySelector("#lightbox-image");
  image.src = src;
  image.alt = alt;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector("#lightbox-close").focus();
}

function closeLightbox() {
  document.querySelector("#lightbox").hidden = true;
  document.querySelector("#lightbox-image").src = "";
  document.body.style.overflow = "";
}

function renderImage(block) {
  const figure = element("figure", block.secondaryImage ? "gallery" : "article-image");
  const grid = element("div", "image-grid");
  [block.image, block.secondaryImage].filter(Boolean).forEach((filename, index) => {
    const alt = index === 0 ? block.imageAlt : block.secondaryImageAlt;
    const button = element("button", "image-button");
    button.type = "button";
    button.setAttribute("aria-label", `Expand image: ${alt}`);
    const image = element("img", block.imageDimmed && index === 0 ? "dimmed" : "");
    image.src = `./assets/${filename}`;
    image.alt = alt;
    image.loading = "lazy";
    button.addEventListener("click", () => openLightbox(image.src, alt));
    button.append(image);
    grid.append(button);
  });
  figure.append(grid);
  if (block.imageHint) figure.append(element("figcaption", "", block.imageHint));
  return figure;
}

function renderInstagram(block) {
  const figure = element("figure", "instagram");
  const frame = element("div", "instagram-frame");
  const iframe = element("iframe");
  iframe.src = block.instagramUrl;
  iframe.title = "Instagram video referenced in this entry";
  iframe.loading = "lazy";
  iframe.allowFullscreen = true;
  frame.append(iframe);
  figure.append(frame);
  if (block.instagramCaption) figure.append(element("figcaption", "", block.instagramCaption));
  return figure;
}

function renderDownload(block) {
  const card = element("aside", "download-card");
  card.append(element("p", "download-eyebrow", "VIDEO ARCHIVE //"));
  card.append(element("p", "download-meta", block.downloadMeta));
  const link = element("a", "", `${block.downloadLabel} ↓`);
  link.href = block.downloadUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  card.append(link);
  return card;
}

function renderRelated(block) {
  const card = element("a", "related-card");
  card.href = block.relatedUrl;
  card.target = "_blank";
  card.rel = "noopener noreferrer";
  card.append(element("span", "related-eyebrow", "RELATED READING //"));
  card.append(element("span", "related-title", block.relatedLabel));
  card.append(element("span", "related-action", "OPEN ARTICLE ↗"));
  return card;
}

function appendRichText(paragraph, block) {
  if (block.strikeText && block.text?.includes(block.strikeText)) {
    const strikeStart = block.text.indexOf(block.strikeText);
    paragraph.append(document.createTextNode(block.text.slice(0, strikeStart)));
    paragraph.append(element("span", "struck-text", block.strikeText));
    paragraph.append(document.createTextNode(block.text.slice(strikeStart + block.strikeText.length)));
    return;
  }

  if (block.highlight && (block.plainPrefix || block.plainSuffix)) {
    const start = block.plainPrefix?.length ?? 0;
    const end = block.plainSuffix ? -block.plainSuffix.length : undefined;
    if (block.plainPrefix) paragraph.append(element("span", "plain-segment", block.plainPrefix));
    paragraph.append(element("span", "emphasized-segment", block.text.slice(start, end)));
    if (block.plainSuffix) paragraph.append(element("span", "plain-segment", block.plainSuffix));
    return;
  }

  paragraph.textContent = block.text;
}

function renderArticle() {
  document.querySelector("#article-tag").textContent = article.tag;
  document.querySelector("#article-date").textContent = article.date;
  document.querySelector("#article-read-time").textContent = article.readTime;
  document.querySelector("#article-title").textContent = article.title;
  document.querySelector("#article-subtitle").textContent = article.subtitle;

  const body = document.querySelector("#article-body");
  article.body.forEach((block) => {
    const wrapper = element("div", "article-block");
    if (block.heading) wrapper.append(element("h2", "", block.heading));

    if (block.relatedUrl) {
      wrapper.append(renderRelated(block));
    } else if (block.downloadUrl) {
      wrapper.append(renderDownload(block));
    } else if (block.image) {
      wrapper.append(renderImage(block));
    } else if (block.instagramUrl) {
      wrapper.append(renderInstagram(block));
    } else {
      const classes = [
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
      ].filter(Boolean).join(" ");
      const paragraph = element("p", classes);
      appendRichText(paragraph, block);
      if (block.sizeIncreasePt) paragraph.style.fontSize = `calc(1.2rem + ${block.sizeIncreasePt}pt)`;
      wrapper.append(paragraph);
    }
    body.append(wrapper);
  });
}

const themeOptions = document.querySelector("#theme-options");
Object.entries(THEMES).forEach(([key, theme]) => {
  const button = element("button", "theme-button", theme.name);
  button.type = "button";
  button.dataset.theme = key;
  button.addEventListener("click", () => {
    activeTheme = key;
    applyTheme();
  });
  themeOptions.append(button);
});

document.querySelector("#brightness").addEventListener("input", (event) => {
  brightness = Number(event.target.value);
  document.querySelector("#brightness-output").value = `${brightness}%`;
  applyTheme();
});
document.querySelector("#lightbox-close").addEventListener("click", closeLightbox);
document.querySelector("#lightbox").addEventListener("click", (event) => {
  if (event.target.id === "lightbox") closeLightbox();
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.querySelector("#lightbox").hidden) closeLightbox();
});

renderArticle();
applyTheme();
