import { agentUrl, locales, repositoryUrl } from "../site/content.mjs";

const ORIGIN = "https://id42studio.github.io";

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function siteBase(mode, prNumber) {
  if (mode === "preview") return `/hermes-bot-site/pr-preview/pr-${prNumber}/`;
  if (mode === "production") return "/hermes-bot-site/";
  throw new Error(`Unknown site mode ${mode}`);
}

function assetPath(locale, name) {
  return locale.dir ? `../${name}` : name;
}

function localeHref(from, to) {
  if (from.dir === to.dir) return "./";
  if (!from.dir && to.dir) return `${to.dir}/`;
  return "../";
}

function pageUrl(base, locale, suffix = "") {
  const dir = locale?.dir ? `${locale.dir}/` : "";
  return `${ORIGIN}${base}${dir}${suffix}`;
}

function button(href, label, quiet = false) {
  const className = quiet ? "button quiet" : "button";
  return `<a class="${className}" href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
}

function downloadControl(locale, asset, label, pageUrl) {
  if (!asset) return button(pageUrl, locale.seeRelease);
  return `${button(asset.url, label)}<p class="filename">${escapeHtml(asset.name)}</p>`;
}

function ideaVisual(locale, feature) {
  const path = (name) => assetPath(locale, name);
  if (feature.visual === "thread") {
    return `<figure class="shot">
              <img src="${path("assets/chat-thread.png")}" width="900" height="526" alt="${escapeHtml(locale.threadAlt)}">
            </figure>`;
  }
  if (feature.visual === "avatar") {
    return `<figure class="focus">
              <picture>
                <source srcset="${path("assets/working-focus.png")}" media="(prefers-reduced-motion: reduce)">
                <img src="${path("assets/working-focus.gif")}" width="236" height="64" alt="${escapeHtml(locale.workingAlt)}">
              </picture>
            </figure>
            <p class="caption">${escapeHtml(locale.workingCaption)}</p>`;
  }
  if (feature.visual === "phone") {
    return `<figure class="shot phone">
              <img src="${path("assets/mobile-light.png")}" width="780" height="1688" alt="${escapeHtml(locale.phoneLightAlt)}">
            </figure>`;
  }
  return `<div class="gateway">
            <p>${escapeHtml(locale.deviceLabel)}</p>
            <span class="gateway-line" aria-hidden="true"></span>
            <p>${escapeHtml(locale.gatewayLabel)}</p>
          </div>`;
}

function extraLinks(label, assets) {
  const present = assets.filter(Boolean);
  if (present.length === 0) return "";
  const links = present
    .map((asset) => `<a href="${escapeHtml(asset.url)}">${escapeHtml(asset.name)}</a>`)
    .join("");
  return `<p class="alts"><span>${escapeHtml(label)}</span>${links}</p>`;
}

function languageNav(locale, base) {
  const links = locales
    .map((item) => {
      const current = item.id === locale.id ? ' aria-current="page"' : "";
      return `<a href="${localeHref(locale, item)}" hreflang="${item.htmlLang}" lang="${item.htmlLang}"${current}>${escapeHtml(item.label)}</a>`;
    })
    .join("");
  return `<nav class="lang" aria-label="${escapeHtml(locale.switchLabel)}">${links}</nav>`;
}

function alternates(base) {
  const pt = locales.find((item) => item.id === "pt-BR");
  const en = locales.find((item) => item.id === "en");
  return [
    `<link rel="alternate" hreflang="pt-BR" href="${pageUrl(base, pt)}">`,
    `<link rel="alternate" hreflang="en" href="${pageUrl(base, en)}">`,
    `<link rel="alternate" hreflang="x-default" href="${pageUrl(base, pt)}">`,
  ].join("\n    ");
}

function head({ locale, base, canonical, robots, title, description }) {
  const other = locales.find((item) => item.id !== locale.id);
  return `<!DOCTYPE html>
<html lang="${locale.htmlLang}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="robots" content="${robots}">
    <meta name="theme-color" content="#fafafa" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#16181f" media="(prefers-color-scheme: dark)">
    <link rel="canonical" href="${canonical}">
    ${alternates(base)}
    <link rel="icon" href="${assetPath(locale, "assets/icon.png")}" type="image/png">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${pageUrl(base, null)}assets/hero.png">
    <meta property="og:image:width" content="1280">
    <meta property="og:image:height" content="800">
    <meta property="og:locale" content="${locale.ogLocale}">
    <meta property="og:locale:alternate" content="${other.ogLocale}">
    <link rel="stylesheet" href="${assetPath(locale, "assets/site.css")}">
  </head>`;
}

function header(locale) {
  return `<body>
    <a class="skip" href="#content">${escapeHtml(locale.skip)}</a>
    <header class="top-bar">
      <div class="top">
        <a class="brand" href="./">
          <img src="${assetPath(locale, "assets/icon.png")}" width="28" height="28" alt="">
          <span>Hermes Bot</span>
        </a>
        <div class="top-nav">
          ${languageNav(locale)}
          <a class="button quiet header-link" href="${repositoryUrl}">${escapeHtml(locale.github)}</a>
        </div>
      </div>
    </header>`;
}

function footer(locale) {
  return `<footer class="footer">
      <div class="footer-inner">
        <p>${escapeHtml(locale.footerLicense)} · ${escapeHtml(locale.footerCopy)}</p>
        <p><a href="${repositoryUrl}">ID42Studio/hermes-bot</a></p>
      </div>
    </footer>`;
}

export function renderPage(locale, links, { mode, prNumber }) {
  const base = siteBase(mode, prNumber);
  const robots = mode === "preview" ? "noindex, nofollow" : "index, follow";
  const canonical = pageUrl(base, locale);
  const platforms = [
    ["linux", locale.linux, locale.linuxDetail, links.linuxDeb, locale.downloadDeb, [links.linuxAppImage, links.linuxRpm]],
    ["windows", locale.windows, locale.windowsDetail, links.windowsExe, locale.downloadExe, [links.windowsMsi]],
    ["macos", locale.macos, locale.macosDetail, links.macosDmg, locale.downloadDmg, []],
    ["android", locale.android, locale.androidDetail, links.androidApk, locale.downloadApk, []],
  ];

  const ideaSections = locale.features
    .map((feature) => {
      const reverse = feature.visual === "phone" ? " idea-reverse" : "";
      return `<section class="idea idea-${feature.visual}${reverse}" aria-labelledby="idea-${feature.visual}">
          <div class="idea-copy">
            <h2 id="idea-${feature.visual}">${escapeHtml(feature.title)}</h2>
            <p class="section-lead">${escapeHtml(feature.body)}</p>
          </div>
          <div class="idea-visual">
            ${ideaVisual(locale, feature)}
          </div>
        </section>`;
    })
    .join("\n        ");

  const platformCards = platforms
    .map(
      ([id, name, detail, asset, label, extras]) => `<article class="card platform" id="${id}">
            <h3>${escapeHtml(name)}</h3>
            <p class="detail">${escapeHtml(detail)}</p>
            ${downloadControl(locale, asset, label, links.pageUrl)}
            ${extraLinks(locale.also, extras)}
          </article>`,
    )
    .join("\n          ");

  return `${head({
    locale,
    base,
    canonical,
    robots,
    title: locale.documentTitle,
    description: locale.description,
  })}
  ${header(locale)}
    <main id="content">
      <div class="wrap">
        <section class="hero">
          <h1>${escapeHtml(locale.tagline)}</h1>
          <p class="lead">${escapeHtml(locale.lead)}</p>
          <p class="support">${escapeHtml(locale.supportBefore)}<a href="${agentUrl}">Hermes Agent</a>${escapeHtml(locale.supportAfter)}</p>
          <div class="actions">
            <a class="button" href="#download">${escapeHtml(locale.download)}</a>
            <a class="button quiet" href="${repositoryUrl}">${escapeHtml(locale.source)}</a>
          </div>
          <ul class="platforms-inline">
            <li>Linux</li>
            <li>Windows</li>
            <li>macOS</li>
            <li>Android</li>
          </ul>
          <figure class="shot">
            <img src="${assetPath(locale, "assets/hero.png")}" width="1280" height="800" alt="${escapeHtml(locale.heroAlt)}">
          </figure>
          <p class="caption">${escapeHtml(locale.heroCaption)}</p>
        </section>

        ${ideaSections}

        <section class="block" id="download" aria-labelledby="download-title">
          <h2 id="download-title">${escapeHtml(locale.platformsTitle)}</h2>
          <p class="section-lead">${escapeHtml(locale.platformsBody)}</p>
          <p class="release-row">
            <a href="${escapeHtml(links.pageUrl)}">${escapeHtml(locale.latestRelease)} ${escapeHtml(links.version)}</a>
            <a href="${repositoryUrl}/releases/latest">${escapeHtml(locale.allFiles)}</a>
          </p>
          <div class="platforms">
          ${platformCards}
          </div>
          <p class="note">${escapeHtml(locale.platformsNote)}</p>
        </section>

        <section class="close" aria-labelledby="close-title">
          <h2 id="close-title">${escapeHtml(locale.closeTitle)}</h2>
          <p class="lead">${escapeHtml(locale.closeLead)}</p>
          <div class="actions close-actions">
            <a class="button" href="#download">${escapeHtml(locale.download)}</a>
            <a class="button quiet" href="${repositoryUrl}">${escapeHtml(locale.source)}</a>
          </div>
        </section>
      </div>
    </main>
    ${footer(locale)}
  </body>
</html>
`;
}

export function renderNotFound(locale, { mode, prNumber }) {
  const base = siteBase(mode, prNumber);
  const robots = "noindex, nofollow";
  const canonical = `${ORIGIN}${base}404.html`;
  return `${head({
    locale,
    base,
    canonical,
    robots,
    title: locale.notFoundTitle,
    description: locale.notFoundBody,
  })}
  ${header(locale)}
    <main id="content">
      <div class="wrap missing">
        <h1>${escapeHtml(locale.notFoundTitle)}</h1>
        <p class="lead">${escapeHtml(locale.notFoundBody)}</p>
        <div class="actions">
          <a class="button" href="./">${escapeHtml(locale.backHome)}</a>
        </div>
      </div>
    </main>
    ${footer(locale)}
  </body>
</html>
`;
}
