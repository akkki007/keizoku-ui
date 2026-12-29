import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WeatherWidgetDemo } from "./demos/weather-widget-demo";
import {
  BookmarksWidgetDemo,
  MusicWidgetDemo,
  ParcelWidgetDemo,
  RunWidgetDemo,
  WalletWidgetDemo,
} from "./demos/widgets-demo";

const WIDGETS: { name: string; href: string; about: string; demo: ReactNode }[] = [
  { name: "Run", href: "/docs/run-widget", about: "Wind back a streak", demo: <RunWidgetDemo /> },
  { name: "Parcel", href: "/docs/parcel-widget", about: "Follow a delivery", demo: <ParcelWidgetDemo /> },
  {
    name: "Bookmarks",
    href: "/docs/bookmarks-widget",
    about: "Open a saved site",
    demo: <BookmarksWidgetDemo />,
  },
  { name: "Wallet", href: "/docs/wallet-widget", about: "Check a balance", demo: <WalletWidgetDemo /> },
  { name: "Music", href: "/docs/music-widget", about: "Open the cover", demo: <MusicWidgetDemo /> },
  { name: "Weather", href: "/docs/weather-widget", about: "See the next hours", demo: <WeatherWidgetDemo /> },
];

/** Every widget, live. The widgets keep one finish in both themes, so the
 *  surface behind them does too. The link is the caption, not the card: the
 *  widgets have controls of their own. */
export function WidgetGallery() {
  return (
    <ul className="my-8 grid list-none grid-cols-1 gap-1 rounded-lg bg-muted p-1 sm:grid-cols-2">
      {WIDGETS.map(({ name, href, about, demo }) => (
        <li key={href} className="m-0 flex min-w-0 flex-col">
          <div className="grid flex-1 place-items-center rounded-md border border-border bg-[#f0f0f0] p-6 lg:p-8">
            {demo}
          </div>
          <Link
            href={href}
            className="group flex min-h-10 items-center gap-2 rounded-md px-2 text-sm text-foreground"
          >
            <span className="font-medium">{name}</span>
            <span className="truncate text-muted-foreground">{about}</span>
            <ArrowRight
              aria-hidden
              className="ml-auto size-4 shrink-0 text-meta transition-[color,transform] duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] group-hover:translate-x-1 group-hover:text-foreground"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
