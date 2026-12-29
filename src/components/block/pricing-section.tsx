"use client";

import * as React from "react";
import { RollingText } from "@/lib/widget";
import { cn } from "@/lib/utils";

/* Plans, and people who took one, on two panels in a white frame over a
 * painted ground.
 *
 * `PricingSection` is the whole thing. The panels are exported too, for a page
 * that has its own frame. Switching between monthly and yearly rolls only the
 * digits that differ. */

export interface Plan {
  name: string;
  description: string;
  /** Per month, paid each way. */
  monthly: number;
  yearly: number;
  action: string;
  href: string;
  /** The small print beside the button. */
  note?: string;
  noteHref?: string;
  features: string[];
}

export interface PricingPanelProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  plans?: Plan[];
  currency?: string;
  yearlyLabel?: string;
  /** Starts on yearly unless told otherwise. */
  defaultYearly?: boolean;
  /** Picture behind the heading. */
  banner?: string;
}

export interface TestimonialsPanelProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  label?: string;
  title?: React.ReactNode;
  image?: { src: string; alt: string };
  action?: { label: string; href: string };
  quote?: { text: string; name: string; role: string; avatar: string; stars?: number };
  /** With `src` the picture plays; without it, it is only a picture. */
  video?: { poster: string; name: string; role: string; src?: string };
}

export interface PricingSectionProps extends React.ComponentPropsWithoutRef<"div"> {
  pricing?: PricingPanelProps;
  testimonials?: TestimonialsPanelProps;
  /** Picture behind the frame. */
  backdrop?: string;
}

/* Inter with its single-storey a. */
const TYPE: React.CSSProperties = {
  fontFamily: 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif',
  fontFeatureSettings: '"cv11"',
};

const PLANS: Plan[] = [
  {
    name: "Starter",
    description: "Start organizing your day with simple, clear planning.",
    monthly: 0,
    yearly: 0,
    action: "Get started",
    href: "#",
    note: "No credit card",
    features: [
      "Basic planning",
      "Simple task lists",
      "AI suggestions (limited)",
      "Single language support",
    ],
  },
  {
    name: "Growth",
    description: "Plan your day faster with full AI support and flexibility.",
    monthly: 12.5,
    yearly: 10,
    action: "Start free trial",
    href: "#",
    note: "7 days free",
    features: [
      "Full AI planning",
      "Multi-language support",
      "Smart scheduling",
      "Unlimited tasks",
      "Custom routines",
      "Priority AI processing",
    ],
  },
  {
    name: "Business",
    description: "Organize work together with shared plans and collaboration.",
    monthly: 32.5,
    yearly: 26,
    action: "Contact sales",
    href: "#",
    note: "Built for teams",
    features: [
      "Shared workspaces",
      "Team collaboration",
      "Assign and track tasks",
      "Shared routines",
      "Comments and updates",
      "Admin tools & permissions",
    ],
  },
];

const amount = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(2));

const panelClass = "rounded-[24px] bg-[#f8f8f8] px-4 text-[#1a1a1a] sm:px-6 lg:px-[41px]";
const buttonClass =
  "inline-flex h-[48.5px] items-center whitespace-nowrap rounded-[12px] bg-[#1a1a1a] px-[21px] text-[16px] font-medium leading-none tracking-[-0.0275em] text-white no-underline outline-offset-2 transition-colors duration-[var(--k-dur-1)] hover:bg-[#3a3a3a] active:bg-black focus-visible:outline-2 focus-visible:outline-[#1a1a1a]";

/* ── Pricing ───────────────────────────────────────────────────────────── */

export function PricingPanel({
  title = (
    <>
      Flexible plans
      <br />
      for focused work
    </>
  ),
  description = (
    <>
      Start simple or unlock full
      <br />
      AI planning as you grow.
    </>
  ),
  plans = PLANS,
  currency = "$",
  yearlyLabel = "Yearly (Save 20%)",
  defaultYearly = true,
  banner = "/blocks/painted-banner.webp",
  className,
  style,
  ...props
}: PricingPanelProps) {
  const [yearly, setYearly] = React.useState(defaultYearly);
  const headingId = React.useId();
  const period = "cursor-pointer transition-opacity duration-[var(--k-dur-2)]";

  return (
    <section
      aria-labelledby={headingId}
      className={cn(panelClass, "py-4", className)}
      style={{ ...TYPE, ...style }}
      {...props}
    >
      <div
        className="flex min-h-[232px] flex-col justify-between gap-8 rounded-[15px] bg-[#8fa3bd] bg-cover bg-center p-6 text-white sm:flex-row sm:items-end lg:px-[43px] lg:pb-[43px] lg:pt-[43px]"
        style={{ backgroundImage: `url(${JSON.stringify(banner)})` }}
      >
        <div className="self-start">
          <h2
            id={headingId}
            className="m-0 text-[30px] font-[480] leading-[1.12] tracking-[-0.008em] lg:text-[37px] lg:leading-[41px]"
          >
            {title}
          </h2>
          <div className="mt-[17px] text-[16px] leading-[23.5px] tracking-[-0.025em]">
            {description}
          </div>
        </div>
        <div className="flex items-center gap-[10.5px] text-[16px] font-medium leading-none tracking-[-0.036em]">
          <span
            aria-hidden
            onClick={() => setYearly(false)}
            className={cn(period, yearly && "opacity-70")}
          >
            Monthly
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={yearly}
            aria-label="Pay yearly"
            onClick={() => setYearly(!yearly)}
            className="relative h-[31.5px] w-[58.5px] shrink-0 cursor-pointer rounded-full bg-white outline-offset-2 before:absolute before:-inset-2 focus-visible:outline-2 focus-visible:outline-white"
          >
            <span
              className={cn(
                "absolute left-[3.75px] top-[3.5px] size-[24.5px] rounded-full bg-[#1a1a1a] transition-transform duration-[var(--k-dur-2)] ease-[var(--k-ease-travel)]",
                yearly && "translate-x-[26.5px]",
              )}
            />
          </button>
          <span
            aria-hidden
            onClick={() => setYearly(true)}
            className={cn(period, !yearly && "opacity-70")}
          >
            {yearlyLabel}
          </span>
        </div>
      </div>

      <ul className="m-0 mt-[9.5px] grid list-none gap-[8.5px] p-0 md:grid-cols-3">
        {plans.map((plan) => (
          <li
            key={plan.name}
            className="m-0 flex flex-col rounded-[15px] bg-white p-[12px] pb-[31.5px] text-[#1a1a1a]"
          >
            <div className="flex min-h-[325.5px] flex-col rounded-[12px] bg-[#f8f8f8] px-[17px] pb-[25px] pt-[24px]">
              <h3 className="m-0 text-[29px] font-[450] leading-[36px] tracking-[-0.045em] [font-optical-sizing:none]">
                {plan.name}
              </h3>
              <div className="mt-[11.5px] max-w-[18em] text-balance text-[16px] leading-[23.5px] tracking-[-0.037em] text-[#777]">
                {plan.description}
              </div>
              <div className="mt-auto flex items-baseline pt-6 leading-none">
                <span className="text-[19.5px] font-[450]">{currency}</span>
                <span className="ml-[5px] text-[30px] font-[450] tracking-[-0.04em]">
                  <RollingText text={amount(yearly ? plan.yearly : plan.monthly)} />
                </span>
                <span className="ml-[5.5px] text-[18.5px] font-[450] tracking-[-0.035em]">/mo</span>
              </div>
              <div className="mt-[20px] flex flex-wrap items-center gap-x-[12.5px] gap-y-3">
                <a href={plan.href} className={buttonClass}>
                  {plan.action}
                </a>
                {plan.note && (
                  <a
                    href={plan.noteHref ?? plan.href}
                    className="mt-[2px] border-b border-[#c9c9c9] pb-px text-[13.8px] leading-[16px] tracking-[-0.06em] text-[#777] no-underline outline-offset-2 transition-colors duration-[var(--k-dur-1)] hover:border-[#1a1a1a] hover:text-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-[#1a1a1a]"
                  >
                    {plan.note}
                  </a>
                )}
              </div>
            </div>
            <div className="mt-[26px] px-[13px] text-[15px] leading-[18px] tracking-[-0.045em] text-[#6b6b6b]">
              What&apos;s Included:
            </div>
            <ul className="m-0 mt-[6.5px] list-none p-0 px-[13px]">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="m-0 flex items-center gap-[10px] text-[16px] font-medium leading-[35.75px] tracking-[-0.032em] text-[#3a3a3a]"
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 14 11"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    className="w-[14px] shrink-0"
                  >
                    <path d="M1 5.8 4.8 9.6 13 1.2" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── Testimonials ──────────────────────────────────────────────────────── */

export function TestimonialsPanel({
  label = "Testimonials",
  title = (
    <>
      Your days finally
      <br />
      start working for you
    </>
  ),
  image = { src: "/blocks/friends.webp", alt: "Friends sitting arm in arm, looking out at a bay" },
  action = { label: "Plan your day", href: "#" },
  quote = {
    text: "I stopped overthinking every little thing. Now my days just flow the way they should.",
    name: "Mira Rossi",
    role: "Active User",
    avatar: "/blocks/avatar.webp",
  },
  video = { poster: "/blocks/portrait.webp", name: "Sophie Laurent", role: "Beta User" },
  className,
  style,
  ...props
}: TestimonialsPanelProps) {
  const headingId = React.useId();
  const stars = quote.stars ?? 5;

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        panelClass,
        "grid gap-10 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.36fr)] lg:grid-cols-[minmax(0,1fr)_656px] lg:gap-8 lg:py-[124.5px]",
        className,
      )}
      style={{ ...TYPE, ...style }}
      {...props}
    >
      <div className="flex flex-col items-start">
        <span className="flex h-[35px] items-center rounded-[5px] bg-[#ececec] px-[13px] text-[14.5px] font-[450] leading-none tracking-[-0.035em] text-[#777]">
          {label}
        </span>
        <span className="group/photo mt-[25px] block size-[207.5px] overflow-hidden rounded-[17px]">
          <img
            src={image.src}
            alt={image.alt}
            className="size-full object-cover transition-transform duration-[600ms] ease-out group-hover/photo:scale-[1.04] motion-reduce:transition-none"
          />
        </span>
        <div className="mt-10 lg:mt-auto">
          <h2
            id={headingId}
            className="m-0 text-[30px] font-[480] leading-[1.12] tracking-[-0.008em] lg:text-[37px] lg:leading-[41px]"
          >
            {title}
          </h2>
          <a href={action.href} className={cn(buttonClass, "mt-[27px]")}>
            {action.label}
          </a>
        </div>
      </div>

      <div className="grid gap-[8.5px] sm:grid-cols-2">
        <figure className="m-0 flex min-h-[420px] flex-col rounded-[17px] bg-white px-[25px] pb-[26px] pt-[25px] lg:min-h-[506.5px]">
          <span role="img" aria-label={`${stars} out of 5 stars`} className="flex gap-[2.2px]">
            {Array.from({ length: 5 }, (_, star) => (
              <svg
                key={star}
                aria-hidden
                viewBox="0 0 14 14"
                className="size-[13.6px]"
                fill={star < stars ? "#fabb40" : "#e6e6e6"}
              >
                <path
                  d="m7 1.2 1.7 3.6 3.9.5-2.9 2.7.8 3.9L7 10l-3.5 1.9.8-3.9L1.4 5.3l3.9-.5Z"
                  stroke={star < stars ? "#fabb40" : "#e6e6e6"}
                  strokeWidth={1.3}
                  strokeLinejoin="round"
                />
              </svg>
            ))}
          </span>
          <blockquote className="m-0 mt-[32px] max-w-[266px] border-0 p-0 text-[26px] font-[450] leading-[32.3px] tracking-[-0.047em] [font-optical-sizing:none] text-[#1a1a1a]">
            “{quote.text}”
          </blockquote>
          <figcaption className="mt-auto flex items-center gap-[13.5px] pt-8">
            <img src={quote.avatar} alt="" className="size-[49.5px] rounded-[10px] object-cover" />
            <span className="flex flex-col gap-[10.5px] leading-none">
              <span className="text-[18px] font-[450] tracking-[-0.03em] text-[#1a1a1a]">
                {quote.name}
              </span>
              <span className="text-[16px] tracking-[-0.025em] text-[#777]">{quote.role}</span>
            </span>
          </figcaption>
        </figure>
        <Clip {...video} />
      </div>
    </section>
  );
}

function Clip({ poster, name, role, src }: NonNullable<TestimonialsPanelProps["video"]>) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = React.useState(false);
  const knob =
    "absolute left-1/2 top-1/2 grid size-[67px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/30 text-white backdrop-blur-[6px]";
  const triangle = (
    <svg aria-hidden viewBox="0 0 18 20" fill="currentColor" className="ml-[4px] w-[17px]">
      <path
        d="M1.5 1.3v17.4L16.7 10Z"
        stroke="currentColor"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <div className="group/clip relative min-h-[420px] overflow-hidden rounded-[17px] bg-[#4a453f] text-white lg:min-h-[506.5px]">
      {src ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          controls={playing}
          playsInline
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <img
          src={poster}
          alt={`${name}, ${role}`}
          className="absolute inset-0 size-full object-cover transition-transform duration-[600ms] ease-out group-hover/clip:scale-[1.03] motion-reduce:transition-none"
        />
      )}
      {!playing && (
        <>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(60_54_48/0.72),transparent_42%)]"
          />
          {src ? (
            <button
              type="button"
              aria-label={`Play ${name}'s story`}
              onClick={() => void videoRef.current?.play()}
              className={cn(
                knob,
                "cursor-pointer outline-offset-2 transition-colors duration-[var(--k-dur-1)] hover:bg-white/45 focus-visible:outline-2 focus-visible:outline-white",
              )}
            >
              {triangle}
            </button>
          ) : (
            <span aria-hidden className={knob}>
              {triangle}
            </span>
          )}
          <div className="pointer-events-none absolute bottom-[27px] left-[24.5px] flex flex-col gap-[11px] leading-none">
            <span className="text-[18px] tracking-[-0.025em]">{name}</span>
            <span className="text-[16px] tracking-[-0.025em]">{role}</span>
          </div>
        </>
      )}
    </div>
  );
}

/* ── The whole section ─────────────────────────────────────────────────── */

export function PricingSection({
  pricing,
  testimonials,
  backdrop = "/blocks/painted-backdrop.webp",
  className,
  style,
  ...props
}: PricingSectionProps) {
  return (
    <div
      className={cn("bg-[#b1c4c9] bg-cover bg-center px-3 py-10 sm:px-8 lg:py-[107px]", className)}
      style={{ backgroundImage: `url(${JSON.stringify(backdrop)})`, ...style }}
      {...props}
    >
      <div className="mx-auto flex max-w-[1243px] flex-col gap-[15px] rounded-[31px] bg-white p-[6px] sm:p-[12px]">
        <PricingPanel {...pricing} />
        <TestimonialsPanel {...testimonials} />
      </div>
    </div>
  );
}
