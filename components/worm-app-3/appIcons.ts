const BLUE_ICON_VERSION = "?v=2";

export const WORM_APP_ICONS = {
  classic: { label: "Classic", image: "/worm-app-3/w-apple-touch-icon.png?v=6" },
  blue: { label: "Blue", image: `/worm-app-3/blue-icon-192.png${BLUE_ICON_VERSION}` },
  chrome: { label: "Chrome", image: "/worm-app-3/chrome-icon-192.png" },
  lime: { label: "Lime", image: "/worm-app-3/lime-icon-192.png" },
  ember: { label: "Ember", image: "/worm-app-3/ember-icon-192.png" },
  orchid: { label: "Orchid", image: "/worm-app-3/orchid-icon-192.png" },
} as const;

export type WormAppIcon = keyof typeof WORM_APP_ICONS;

export const WORM_APP_ICON_KEY = "worm-app-3:app-icon";

export function isWormAppIcon(value: string | null): value is WormAppIcon {
  return value !== null && Object.hasOwn(WORM_APP_ICONS, value);
}

export function applyWormAppIcon(icon: WormAppIcon) {
  if (icon === "classic") return;

  const links = Array.from(document.head.querySelectorAll<HTMLLinkElement>(
    'link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]',
  )).filter((link) => new URL(link.href).pathname.startsWith("/worm-app-3/"));
  const originalLinks = links.map((link) => ({ href: link.href, sizes: link.getAttribute("sizes") }));
  const version = icon === "blue" ? BLUE_ICON_VERSION : "";

  links.forEach((link) => {
    if (link.rel === "manifest") {
      link.href = `/worm-app-3/${icon}.webmanifest${version}`;
      return;
    }

    const size = link.sizes.contains("512x512") ? 512 : 192;
    link.href = `/worm-app-3/${icon}-icon-${size}.png${version}`;
    link.sizes.value = `${size}x${size}`;
  });

  return () => links.forEach((link, index) => {
    const { href, sizes } = originalLinks[index];
    link.href = href;
    if (sizes === null) link.removeAttribute("sizes");
    else link.sizes.value = sizes;
  });
}
