import { corporatePlatformLinks } from "../lib/platform-links";

export function StaffPlatformSwitcher() {
  const platforms = corporatePlatformLinks();
  if (platforms.length === 0) return null;
  return <details className="platform-switcher">
    <summary>Switch platform</summary>
    <nav aria-label="Switch platform">
      {platforms.map(({ label, href }) => <a key={label} href={href}>{label}</a>)}
    </nav>
  </details>;
}
