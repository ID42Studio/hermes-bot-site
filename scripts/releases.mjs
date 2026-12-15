/** Map a GitHub release payload to the installers named in the Hermes Bot README. */

const ASSET_URL =
  /^https:\/\/github\.com\/ID42Studio\/hermes-bot\/releases\/download\/v\d+\.\d+\.\d+\/hermes-bot-\d+\.\d+\.\d+-[A-Za-z0-9._-]+$/;
const PAGE_URL = /^https:\/\/github\.com\/ID42Studio\/hermes-bot\/releases\/tag\/v\d+\.\d+\.\d+$/;

const KINDS = [
  ["linuxDeb", /-linux-amd64\.deb$/],
  ["linuxAppImage", /-linux-amd64\.AppImage$/],
  ["linuxRpm", /-linux-amd64\.rpm$/],
  ["windowsExe", /-windows-x64-setup\.exe$/],
  ["windowsMsi", /-windows-x64\.msi$/],
  ["macosDmg", /-macos-arm64\.dmg$/],
  ["androidApk", /-android-arm64\.apk$/],
];

export function releaseLinks(release) {
  if (!release || typeof release.html_url !== "string" || !PAGE_URL.test(release.html_url)) {
    throw new Error("Release page URL is not the Hermes Bot latest release");
  }
  if (typeof release.tag_name !== "string" || !/^v\d+\.\d+\.\d+$/.test(release.tag_name)) {
    throw new Error("Release tag is missing");
  }
  if (!Array.isArray(release.assets)) throw new Error("Release assets are missing");

  const links = {
    version: release.tag_name,
    pageUrl: release.html_url,
  };
  for (const [key, pattern] of KINDS) {
    const asset = release.assets.find((item) => item && pattern.test(item.name ?? ""));
    if (!asset) {
      links[key] = null;
      continue;
    }
    if (typeof asset.browser_download_url !== "string" || !ASSET_URL.test(asset.browser_download_url)) {
      throw new Error(`Refusing download URL for ${asset.name}`);
    }
    links[key] = { name: asset.name, url: asset.browser_download_url };
  }
  return links;
}

export async function fetchLatestRelease() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "hermes-bot-site",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GH_TOKEN) headers.Authorization = `Bearer ${process.env.GH_TOKEN}`;
  const response = await fetch("https://api.github.com/repos/ID42Studio/hermes-bot/releases/latest", {
    headers,
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`GitHub releases API returned ${response.status}`);
  return response.json();
}
