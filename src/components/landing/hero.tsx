import Link from "next/link";
import { Pixel, PixelIcon } from "./pixel";

/* Every block is a multiple of the side column, so the composition scales
   from one value. Entrances are CSS: the page is finished without script. */
export function Hero() {
  return (
    <section className="relative isolate h-[560px] overflow-hidden border-b border-border [--col:44px] sm:[--col:88px] lg:h-[652px] lg:[--col:120px]">
      {/* Drawn structure: two columns and one quarter arc. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <span className="absolute inset-y-0 left-[var(--col)] w-px bg-border" />
        <span className="absolute inset-y-0 right-[var(--col)] w-px bg-border" />
        <span className="absolute -left-[474px] -top-[749px] size-[948px] rounded-full border border-border" />
        <Node className="left-[calc(var(--col)-1.5px)] top-[182px] max-lg:hidden" />
        <Node className="left-[calc(var(--col)-1.5px)] top-[409px]" />
        <Node className="right-[calc(var(--col)-1.5px)] top-[409px]" />
      </div>

      {/* Left: gold on vermilion, with the daruma on top. */}
      <div aria-hidden className="absolute bottom-0 left-0">
        <Pixel
          name="daruma"
          className="landing-wobble mx-auto w-[calc(var(--col)*0.46)]"
        />
        <div className="landing-rise h-[calc(var(--col)*0.835)] w-[var(--col)] bg-[#ffaf02] [animation-delay:200ms]" />
        <div className="landing-rise size-[var(--col)] bg-[#ff5228]" />
        <div className="landing-rise absolute bottom-0 left-full size-[calc(var(--col)/2)] bg-[#ffaf02] [animation-delay:320ms]" />
      </div>
      <Pixel name="torii" className="absolute bottom-0 left-[calc(var(--col)*1.66)] w-[calc(var(--col)*0.38)]" />

      {/* Right: a diamond that turns a quarter at a time. */}
      <div aria-hidden className="absolute bottom-0 right-0">
        <div className="landing-turn size-[var(--col)]">
          <div className="landing-rise size-full bg-[#ff5228] [animation-delay:320ms] [clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]" />
        </div>
        <div className="landing-rise size-[var(--col)] bg-[#ff5228] [animation-delay:120ms]" />
      </div>
      <Pixel name="pagoda" className="absolute bottom-0 left-[78%] w-[calc(var(--col)*0.36)] max-sm:hidden" />

      {/* A lantern let down from the bar. */}
      <div aria-hidden className="landing-lower absolute left-[76.6%] top-0 flex -translate-x-1/2 flex-col items-center">
        <span className="h-5 w-0.5 bg-foreground lg:h-8" />
        <Pixel name="lantern" className="w-7 lg:w-8" />
      </div>

      <div className="flex h-full flex-col items-center px-[calc(var(--col)+12px)] pt-[150px] text-center sm:pt-[170px] lg:pt-[209px]">
        <h1 className="font-display text-[clamp(2.3rem,10.4vw,4rem)] font-medium leading-none tracking-[-0.05em] sm:text-[clamp(3.5rem,6.67vw,6rem)] sm:leading-[0.985]">
          Components{" "}
          <Pixel
            name="fan"
            className="landing-fan inline-block h-[0.72em] w-auto align-[-0.03em]"
          />{" "}
          with <br className="max-sm:hidden" />
          staying power.
        </h1>

        <Link
          href="/docs/weather-widget"
          className="group mt-auto mb-10 flex h-12 items-center gap-2.5 rounded-lg border border-border bg-background pl-1 pr-3 text-[15px] font-medium transition-colors duration-[var(--k-dur-1)] hover:border-foreground/25"
        >
          <span className="grid size-[38px] place-items-center rounded-md bg-[#1a1a18] text-white">
            <PixelIcon name="cloud" className="h-3" />
          </span>
          New: Weather Widget
          <PixelIcon
            name="chevron"
            className="ml-1 transition-transform duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)] group-hover:translate-x-1"
          />
        </Link>
      </div>
    </section>
  );
}

function Node({ className }: { className: string }) {
  return <span className={`absolute size-1 bg-foreground ${className}`} />;
}
