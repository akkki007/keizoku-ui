"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* Half a picture, half a form.
 *
 * The form is written against the host project's own tokens, so it arrives in
 * that project's colours. It keeps the address, checks it, and waits for
 * whatever `onEmail` returns; after that it says where to look next. */

export interface SignUpProps extends React.ComponentPropsWithoutRef<"main"> {
  brand?: string;
  /** Beside the brand. Leave it out for the command mark. */
  logo?: React.ReactNode;
  title?: string;
  description?: string;
  /** Fills the left half. Hidden on small screens. */
  image?: string;
  quote?: { text: string; author: string };
  /** Sends the link. Throw to show the message under the field. */
  onEmail?: (email: string) => void | Promise<void>;
  onGitHub?: () => void;
  loginHref?: string;
  termsHref?: string;
  privacyHref?: string;
}

const SANS =
  'var(--font-plus-jakarta-sans, "Plus Jakarta Sans"), ui-sans-serif, system-ui, sans-serif';

const field =
  "h-9 w-full rounded-lg border border-input text-sm outline-offset-2 transition-colors duration-[var(--k-dur-1)] focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

export function SignUp({
  brand = "Acme Inc",
  logo,
  title = "Create an account",
  description = "Enter your email below to create your account",
  image = "/blocks/fluted-glass.webp",
  quote = {
    text: "This library has saved me countless hours of work and helped me deliver stunning designs to my clients faster than ever before.",
    author: "Sofia Davis",
  },
  onEmail,
  onGitHub,
  loginHref = "#",
  termsHref = "#",
  privacyHref = "#",
  className,
  style,
  ...props
}: SignUpProps) {
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = React.useState("");
  const id = React.useId();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (state === "sending") return;
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setProblem("Enter an address like name@example.com.");
      return;
    }
    setProblem("");
    setState("sending");
    try {
      await onEmail?.(email.trim());
      setState("sent");
    } catch (error) {
      setProblem(
        error instanceof Error && error.message ? error.message : "That did not send. Try again.",
      );
      setState("idle");
    }
  };

  const link =
    "border-b border-muted-foreground text-inherit no-underline outline-offset-2 transition-colors duration-[var(--k-dur-1)] hover:border-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

  return (
    <main
      className={cn(
        "relative grid min-h-dvh bg-background text-foreground lg:grid-cols-2",
        className,
      )}
      style={{ fontFamily: SANS, ...style }}
      {...props}
    >
      <aside
        className="relative hidden flex-col justify-between overflow-hidden bg-[#1a0f0d] bg-cover bg-center px-[35px] pb-10 pt-[38px] text-white/85 lg:flex"
        style={{ backgroundImage: `url(${JSON.stringify(image)})` }}
      >
        <div className="flex items-center gap-2 text-lg font-medium leading-5">
          {logo ?? (
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6"
            >
              <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />
            </svg>
          )}
          {brand}
        </div>
        <figure className="m-0">
          <blockquote className="m-0 max-w-[552px] border-0 p-0 text-[16.3px] leading-[24px] tracking-[-0.01em] text-inherit">
            “{quote.text}” - {quote.author}
          </blockquote>
        </figure>
      </aside>

      <a
        href={loginHref}
        className="absolute right-6 top-6 z-10 rounded-md px-4 py-2 text-sm font-medium leading-5 text-foreground no-underline outline-offset-2 transition-colors duration-[var(--k-dur-1)] hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring lg:right-[30px] lg:top-[26.5px]"
      >
        Login
      </a>

      <div className="flex items-center justify-center px-6 py-24 lg:py-10">
        <div className="flex w-full max-w-[350px] flex-col gap-6">
          <div className="flex flex-col gap-2 text-center">
            <h1 className="m-0 text-2xl font-semibold leading-8 tracking-[-0.025em]">{title}</h1>
            <div className="text-sm leading-5 text-muted-foreground">{description}</div>
          </div>

          <div className="grid gap-6">
            {state === "sent" ? (
              <div
                role="status"
                className="grid min-h-20 place-content-center gap-1 rounded-lg border border-input px-4 text-center text-sm leading-5 [animation:keizoku-sign-up-in_320ms_cubic-bezier(0.65,0,0.35,1)] motion-reduce:[animation:none]"
              >
                <span className="font-medium">Check your email</span>
                <span className="break-all text-muted-foreground">
                  {email.trim()}{" "}
                  <button
                    type="button"
                    onClick={() => setState("idle")}
                    className={cn(link, "cursor-pointer bg-transparent p-0")}
                  >
                    Change
                  </button>
                </span>
              </div>
            ) : (
              <form noValidate onSubmit={submit} className="grid gap-2">
                <label htmlFor={`${id}-email`} className="sr-only">
                  Email
                </label>
                <input
                  id={`${id}-email`}
                  type="email"
                  name="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  placeholder="name@example.com"
                  value={email}
                  disabled={state === "sending"}
                  aria-invalid={problem ? true : undefined}
                  aria-describedby={problem ? `${id}-problem` : undefined}
                  onChange={(event) => {
                    setEmail(event.currentTarget.value);
                    if (problem) setProblem("");
                  }}
                  className={cn(
                    field,
                    "bg-transparent px-3 text-foreground placeholder:text-muted-foreground max-lg:text-base",
                    problem && "border-destructive",
                  )}
                />
                {problem && (
                  <span
                    id={`${id}-problem`}
                    role="alert"
                    className="text-[13px] leading-5 text-destructive"
                  >
                    {problem}
                  </span>
                )}
                <button
                  type="submit"
                  aria-busy={state === "sending"}
                  className={cn(
                    field,
                    "relative cursor-pointer overflow-hidden border-primary bg-primary font-medium text-primary-foreground hover:bg-primary/85",
                  )}
                >
                  {state === "sending" ? "Sending…" : "Sign In with Email"}
                  {state === "sending" && (
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary-foreground/60 [animation:keizoku-sign-up-wait_900ms_linear_infinite]"
                    />
                  )}
                </button>
              </form>
            )}

            <div className="flex items-center gap-2 text-xs uppercase leading-4 tracking-[-0.005em] text-muted-foreground before:h-px before:flex-1 before:bg-input after:h-px after:flex-1 after:bg-input">
              Or continue with
            </div>

            <button
              type="button"
              onClick={onGitHub}
              className={cn(
                field,
                "flex cursor-pointer items-center justify-center gap-4 bg-transparent font-medium text-foreground hover:bg-accent",
              )}
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
              GitHub
            </button>
          </div>

          <div className="px-8 text-center text-sm leading-5 text-muted-foreground">
            By clicking continue, you agree to our{" "}
            <a href={termsHref} className={link}>
              Terms of Service
            </a>{" "}
            and{" "}
            <a href={privacyHref} className={link}>
              Privacy Policy
            </a>
            .
          </div>
        </div>
      </div>
      <style href="keizoku-sign-up" precedence="component">
        {
          "@keyframes keizoku-sign-up-in{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}@keyframes keizoku-sign-up-wait{0%{transform:scaleX(0)}70%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}"
        }
      </style>
    </main>
  );
}
