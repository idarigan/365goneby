// Instagram, TikTok and Discord have no "post this image" web link. On phones we hand the
// image to the system share sheet; on computers we copy or save it and open the app.
const SITES = {
  instagram: "https://www.instagram.com/",
  story: "https://www.instagram.com/",
  tiktok: "https://www.tiktok.com/upload",
  discord: "https://discord.com/app",
};

const isPrivateHost = (h) =>
  /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(
    h,
  );
export const appUrl = () =>
  isPrivateHost(location.hostname) ? "" : location.href.split("#")[0];

export function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const copyImage = (blob) =>
  navigator.clipboard && window.ClipboardItem
    ? navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
    : Promise.reject(new Error("no clipboard"));

/** Returns the key of the message to show, or null when nothing needs saying. */
export async function share(target, { post, story, text }) {
  const vertical = target === "story" || target === "tiktok";
  const blob = vertical ? story : post;
  const name = `365pastdays-${vertical ? "story" : "post"}.png`;
  const file = new File([blob], name, { type: "image/png" });
  const url = appUrl();
  const full = url ? `${text}\n${url}` : text;
  const canSendFile = navigator.canShare?.({ files: [file] });
  const phone = matchMedia("(pointer: coarse)").matches;

  if (canSendFile && (phone || target === "more")) {
    try {
      await navigator.share({ files: [file], text: full });
    } catch (e) {
      if (e.name !== "AbortError") return "toastFail";
    }
    return null;
  }

  const open = (href) => window.open(href, "_blank", "noopener");

  if (target === "more") {
    if (navigator.share) {
      await navigator.share({ text: full }).catch(() => {});
      return null;
    }
    download(blob, name);
    return "toastDownloaded";
  }

  if (target === "telegram" || target === "whatsapp" || target === "discord") {
    const copied = copyImage(blob); // must start before the new tab takes focus
    if (target === "telegram") {
      const q = url
        ? `url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
        : `url=${encodeURIComponent(text)}`;
      open(`https://t.me/share/url?${q}`);
    } else if (target === "whatsapp")
      open(`https://wa.me/?text=${encodeURIComponent(full)}`);
    else open(SITES.discord);
    try {
      await copied;
      return "toastPaste";
    } catch {
      download(blob, name);
      return "toastSaved";
    }
  }

  navigator.clipboard?.writeText(full).catch(() => {});
  download(blob, name);
  open(SITES[target]);
  return "toastSaved";
}
