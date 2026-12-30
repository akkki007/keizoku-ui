/* Every component, described once.
 *
 * The docs pages, the All components page, the sidebar and the MCP server all
 * read this file, so what a person reads and what an agent is told are the same
 * words. Source code is not here: that comes from the registry, which is
 * generated from the components themselves. */

export type SectionId = "links" | "controls" | "cards" | "sections" | "widgets";

export const SECTIONS: { id: SectionId; title: string }[] = [
  { id: "widgets", title: "Widgets" },
  { id: "controls", title: "Controls" },
  { id: "sections", title: "Sections" },
  { id: "cards", title: "Cards" },
  { id: "links", title: "Links" },
];

export interface PropDef {
  prop: string;
  type: string;
  defaultValue?: string;
  required?: boolean;
  description: string;
}

export interface ApiEntry {
  name: string;
  description: string;
  /** The element whose props it also takes. */
  extends?: string;
  props: PropDef[];
}

export interface CatalogEntry {
  /** Registry name, and the last part of its address in the docs. */
  name: string;
  title: string;
  section: SectionId;
  description: string;
  /** Which folder it installs into. */
  kind: "ui" | "block";
  example: string;
  anatomy: { part: string; role: string }[];
  api: ApiEntry[];
  keyboard: { keys: string; does: string }[];
  /** Markdown, one point each. */
  notes: string[];
}

export const CATALOG: CatalogEntry[] = [
  {
    name: "socials",
    title: "Socials",
    section: "links",
    description: "A ruled rail of brand marks that spreads under the cursor and raises a label.",
    kind: "ui",
    example:
      'import { Socials } from "@/components/ui/socials"\n\nexport function Demo() {\n  return (\n    <Socials\n      label="Find me on"\n      groups={[\n        [\n          { label: "LinkedIn", href: "https://linkedin.com", icon: <img src="/socials/linkedin.png" alt="" /> },\n          { label: "Telegram", href: "https://telegram.org", icon: <img src="/socials/telegram.png" alt="" /> },\n          { label: "Email", href: "mailto:hello@example.com", icon: <img src="/socials/mail.png" alt="" /> },\n        ],\n        [\n          { label: "Fiverr", href: "https://fiverr.com", icon: <img src="/socials/fiverr.png" alt="" /> },\n          { label: "X", href: "https://x.com", icon: <img src="/socials/x.png" alt="" /> },\n        ],\n      ]}\n    />\n  )\n}',
    anatomy: [
      {
        part: "Rail",
        role: "The rounded frame. Scrolls sideways before its marks get too small.",
      },
      {
        part: "Group",
        role: "A run of marks. A hairline stands between one group and the next.",
      },
      {
        part: "Mark",
        role: "A link with your icon cropped to the rail's radius.",
      },
      {
        part: "Label",
        role: "The mark's name, raised above the rail on hover and focus.",
      },
      {
        part: "Badge",
        role: "A dot on the mark, with text for screen readers.",
      },
    ],
    api: [
      {
        name: "Socials",
        description: "The rail. Merges className onto itself, not its scroll container.",
        extends: "nav",
        props: [
          {
            prop: "groups",
            type: "SocialItem[][]",
            required: true,
            description:
              "Each array is a run of marks; a hairline separates one run from the next.",
          },
          {
            prop: "label",
            type: "string",
            defaultValue: '"Social links"',
            description: "Accessible name for the rail's nav landmark.",
          },
          {
            prop: "size",
            type: "number",
            description: "Icon edge in pixels. Omit for the responsive clamp.",
          },
          {
            prop: "variant",
            type: '"outline" | "glass"',
            defaultValue: '"outline"',
            description: "A drawn hairline on nothing, or a translucent refracting surface.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the rail itself, not the scroll container.",
          },
        ],
      },
      {
        name: "SocialItem",
        description: "One mark.",
        props: [
          {
            prop: "label",
            type: "string",
            required: true,
            description: "Accessible name for the link, and the text of the hover label.",
          },
          {
            prop: "href",
            type: "string",
            required: true,
            description: "Destination. mailto: and tel: work as well as URLs.",
          },
          {
            prop: "icon",
            type: "React.ReactNode",
            required: true,
            description: "Rendered in a square, rounded, clipped box. Images fill and crop.",
          },
          {
            prop: "badge",
            type: "string",
            description:
              "Shows a dot on the mark. The text joins the link's accessible name, so the dot means something read aloud too.",
          },
          {
            prop: "external",
            type: "boolean",
            description: "Open in a new tab. Defaults to true for absolute http(s) URLs.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "Tab",
        does: "Moves from mark to mark. The row spreads and the name comes up.",
      },
      {
        keys: "Enter",
        does: "Follows the link.",
      },
    ],
    notes: [
      "**The label is decoration; the link carries the name.** Each mark's accessible name comes from a visually hidden span, and the raised label is `aria-hidden` — so a screen reader hears one link per mark rather than the name twice.",
      "**Keyboard gets the same behaviour as the pointer.** `focus-within` spreads the row and `focus-visible` raises the label, so tabbing through the rail reads the same way hovering it does.",
      "**Marks never shrink below 40px.** When the rail no longer fits, it scrolls rather than shrinking further.",
      '**Touch taps do not open a label.** The spread is driven by pointer events and ignores `pointerType: "touch"`, so a tap navigates instead of leaving a mark stuck open.',
      "**Glass is a surface, not a motion channel.** `backdrop-filter` on a genuinely translucent pane is permitted here; blur as a way of *moving* something is still refused. See [the thesis](https://github.com/akkki007/keizoku-ui/blob/main/docs/KEIZOKU.md).",
      '**`external` defaults on for absolute URLs** and adds `rel="noreferrer noopener"`. Relative paths, `mailto:` and `tel:` stay in place.',
      "**Under `prefers-reduced-motion`** the spread and the label resolve instantly. GSAP reads its duration from `--k-dur-2`, which the shipped floor collapses to 0.01ms, so the states still change but nothing travels.",
    ],
  },
  {
    name: "effort-slider",
    title: "Effort Slider",
    section: "controls",
    description:
      "A stepped slider for how hard a model should think, with a last stop that fills the track with stars.",
    kind: "ui",
    example:
      'import { EffortSlider } from "@/components/ui/effort-slider"\n\nexport function Demo() {\n  return (\n    <EffortSlider\n      className="text-[18px]"\n      help="More effort takes longer and thinks further."\n      onValueChange={(value, level) => console.log(value, level)}\n    />\n  )\n}',
    anatomy: [
      {
        part: "Header",
        role: "The setting's name, the level it is on, and the question mark.",
      },
      {
        part: "Track",
        role: "What has been covered, filled in as the thumb moves.",
      },
      {
        part: "Thumb",
        role: "The brain. Turns violet and grows at the last stop.",
      },
      {
        part: "Marks",
        role: "A dot for each stop, and a bar for the recommended one.",
      },
      {
        part: "Range input",
        role: "Invisible, on top. Takes the pointer, the keys and the form.",
      },
      {
        part: "Galaxy",
        role: "Two canvases, for the stars in the track and the light around the thumb.",
      },
    ],
    api: [
      {
        name: "EffortSlider",
        description: "The whole control: card, track and labels.",
        extends: "div",
        props: [
          {
            prop: "levels",
            type: "string[]",
            defaultValue: "Low, Medium, High, Extra, Max, Galaxy",
            description: "One name per stop, from least to most. Names have to be unique.",
          },
          {
            prop: "value",
            type: "number",
            description: "The stop it is on, counted from zero.",
          },
          {
            prop: "defaultValue",
            type: "number",
            defaultValue: "1",
            description: "Where it starts when you are not controlling it.",
          },
          {
            prop: "onValueChange",
            type: "(value: number, level: string) => void",
            description: "Called with the stop and its name.",
          },
          {
            prop: "recommended",
            type: "number | null",
            defaultValue: "1",
            description: "The stop to point out underneath. Null for none.",
          },
          {
            prop: "label",
            type: "string",
            defaultValue: '"Effort"',
            description: "Names the control, for everyone.",
          },
          {
            prop: "low",
            type: "string",
            defaultValue: '"Faster"',
            description: "What the left end means.",
          },
          {
            prop: "high",
            type: "string",
            defaultValue: '"Smarter"',
            description: "What the right end means.",
          },
          {
            prop: "help",
            type: "string",
            description: "Explains the setting. Adds the question mark.",
          },
          {
            prop: "galaxy",
            type: "boolean",
            defaultValue: "true",
            description: "Set false and the last stop is a stop like any other.",
          },
          {
            prop: "name",
            type: "string",
            description: "Submits the stop with a form.",
          },
          {
            prop: "disabled",
            type: "boolean",
            defaultValue: "false",
            description: "Fades the control and takes it out of use.",
          },
          {
            prop: "animated",
            type: "boolean",
            defaultValue: "true",
            description: "Set false and changes happen at once.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the card. Set a font size here to scale it.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "→ ↑",
        does: "One stop more.",
      },
      {
        keys: "← ↓",
        does: "One stop less.",
      },
      {
        keys: "Home",
        does: "The first stop.",
      },
      {
        keys: "End",
        does: "The last stop.",
      },
    ],
    notes: [
      "**It is a range input underneath.** Arrow keys, Home and End, touch and forms work as they do for any other. A screen reader hears the name of the level, not its number.",
      "**It is dark in both themes.** The stars need the dark, so the control does not read your tokens.",
      "**It rests off screen.** The canvases stop drawing when the slider scrolls away, and do not run at all before the last stop.",
      "**Under `prefers-reduced-motion`** the stars appear and hold still, and nothing shakes.",
    ],
  },
  {
    name: "file-attachments",
    title: "File Attachments",
    section: "controls",
    description:
      "A drop zone with rows for files and links, a voice note you can play, and picture thumbnails.",
    kind: "block",
    example:
      'import { FileAttachments } from "@/components/block/file-attachments"\n\nexport function Demo() {\n  return (\n    <FileAttachments\n      className="max-w-[35.6em] text-[16px]"\n      onFiles={(files) => upload(files)}\n      defaultAttachments={[\n        { id: "cv", name: "CV-attachment032.pdf", kind: "file", detail: "32.4MB" },\n        { id: "site", name: "CV-untitled-attachment.com", kind: "link", detail: "Wen" },\n        { id: "voice", name: "Voice note", kind: "audio", duration: 83, position: 12 },\n        { id: "poppies", name: "Poppies.jpg", kind: "image", detail: "324 KB", src: "/poppies.webp" },\n      ]}\n    />\n  )\n}',
    anatomy: [
      {
        part: "Drop zone",
        role: "A label for a real file input. Takes clicks, drops and Space.",
      },
      {
        part: "Row",
        role: "A file, link or picture by name, with its size and an action.",
      },
      {
        part: "Voice note",
        role: "A row that plays, with a wave you can scrub.",
      },
      {
        part: "Thumbnail",
        role: "A picture, with its size and a remove button.",
      },
      {
        part: "Add tile",
        role: "Opens the same file picker as the drop zone.",
      },
    ],
    api: [
      {
        name: "FileAttachments",
        description: "The drop zone and the list under it.",
        extends: "section",
        props: [
          {
            prop: "defaultAttachments",
            type: "Attachment[]",
            defaultValue: "[]",
            description: "What is already attached.",
          },
          {
            prop: "onFiles",
            type: "(files: File[]) => void",
            description: "Handed the real files, to upload.",
          },
          {
            prop: "onAttachmentsChange",
            type: "(attachments: Attachment[]) => void",
            description: "Called with the whole list each time it changes.",
          },
          {
            prop: "maxSize",
            type: "number",
            defaultValue: "500",
            description: "Largest file taken, in megabytes.",
          },
          {
            prop: "accept",
            type: "string",
            description: "What the file picker offers, such as image/*,.pdf.",
          },
          {
            prop: "title",
            type: "string",
            defaultValue: '"Attachments"',
            description: "The heading over the list.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the outer element.",
          },
        ],
      },
      {
        name: "Attachment",
        description: "One attached thing.",
        props: [
          {
            prop: "id",
            type: "string",
            required: true,
            description: "Has to be unique.",
          },
          {
            prop: "name",
            type: "string",
            required: true,
            description: "The file name, or the address of a link.",
          },
          {
            prop: "kind",
            type: '"file" | "link" | "media" | "audio" | "image"',
            required: true,
            description: "Media is a picture shown as a row; image is a thumbnail.",
          },
          {
            prop: "detail",
            type: "string",
            description: "Shown as given: a size, or a day.",
          },
          {
            prop: "src",
            type: "string",
            description: "Where it is. Rows link to it, audio plays it.",
          },
          {
            prop: "duration",
            type: "number",
            description: "Length of a voice note, in seconds.",
          },
          {
            prop: "position",
            type: "number",
            description: "Where a voice note starts, in seconds.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "Tab",
        does: "Drop zone, then each row's action and remove button.",
      },
      {
        keys: "Space",
        does: "On the drop zone, opens the file picker.",
      },
      {
        keys: "← →",
        does: "On the wave, moves through the voice note.",
      },
    ],
    notes: [
      "**The drop zone is a file input.** Tab to it and press Space to browse.",
      "**It is light in both themes.** It has its own finish and does not read your tokens.",
      "**Under `prefers-reduced-motion`** the dashes hold still and rows come and go at once.",
    ],
  },
  {
    name: "place-card",
    title: "Place Card",
    section: "cards",
    description:
      "A postcard with a label, a date, a few lines of prose and a picture that leans after the pointer.",
    kind: "block",
    example:
      'import { PlaceCard } from "@/components/block/place-card"\n\nexport function Demo() {\n  return (\n    <PlaceCard\n      tag="Lush and green"\n      month="JAN"\n      day={25}\n      title="Discovering peace"\n      description="Far from the city’s noise, the green mountains stretch endlessly into the horizon, blanketed with mist and silence."\n      image="/blue-ridge.webp"\n      imageAlt="Low sun over folded green hills"\n      place="Blue Ridge"\n      region="Virginia, USA"\n    />\n  )\n}',
    anatomy: [
      {
        part: "Tag",
        role: "The dark label, top left.",
      },
      {
        part: "Date",
        role: "The month on dark, the day on white.",
      },
      {
        part: "Title and description",
        role: "The heading and a few lines of prose.",
      },
      {
        part: "Picture",
        role: "A window onto a slightly larger image, which leans after the pointer.",
      },
      {
        part: "Place",
        role: "The pin, the place and its region, over the picture.",
      },
    ],
    api: [
      {
        name: "PlaceCard",
        description: "The card.",
        extends: "article",
        props: [
          {
            prop: "title",
            type: "string",
            required: true,
            description: "The heading.",
          },
          {
            prop: "description",
            type: "string",
            required: true,
            description: "Three lines or so.",
          },
          {
            prop: "image",
            type: "string",
            required: true,
            description: "Picture of the place.",
          },
          {
            prop: "imageAlt",
            type: "string",
            required: true,
            description: "What the picture shows.",
          },
          {
            prop: "tag",
            type: "string",
            description: "The dark label, top left.",
          },
          {
            prop: "month",
            type: "string",
            description: "Three letters. Shown with day.",
          },
          {
            prop: "day",
            type: "string | number",
            description: "Shown with month.",
          },
          {
            prop: "place",
            type: "string",
            description: "Beside the pin, over the picture.",
          },
          {
            prop: "region",
            type: "string",
            description: "Under the place.",
          },
          {
            prop: "href",
            type: "string",
            description: "Makes the whole card a link.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the outer element.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "Tab",
        does: "Reaches the card when it has an href.",
      },
      {
        keys: "Enter",
        does: "Follows it.",
      },
    ],
    notes: [
      "**The corners are continuous where the browser can draw them**, and round elsewhere.",
      "**It is white in both themes.** It has its own finish and does not read your tokens.",
      "**Under `prefers-reduced-motion`** the picture holds still.",
    ],
  },
  {
    name: "pricing-section",
    title: "Pricing Section",
    section: "sections",
    description:
      "Plans with a monthly and yearly switch, and testimonials, framed over a painted ground.",
    kind: "block",
    example:
      'import { PricingSection } from "@/components/block/pricing-section"\n\nexport default function Page() {\n  return <PricingSection />\n}',
    anatomy: [
      {
        part: "Backdrop",
        role: "The painted picture behind everything.",
      },
      {
        part: "Frame",
        role: "The white card that holds both panels.",
      },
      {
        part: "Banner",
        role: "The heading, over its own picture.",
      },
      {
        part: "Billing switch",
        role: "Monthly or yearly. Rolls only the digits that differ.",
      },
      {
        part: "Plan",
        role: "Name, price, button, small print and what is included.",
      },
      {
        part: "Quote",
        role: "Stars, a testimonial and who said it.",
      },
      {
        part: "Video",
        role: "A tall picture that plays when it is given a source.",
      },
    ],
    api: [
      {
        name: "PricingSection",
        description: "The frame, with both panels in it.",
        extends: "div",
        props: [
          {
            prop: "pricing",
            type: "PricingPanelProps",
            description: "Everything for the first panel.",
          },
          {
            prop: "testimonials",
            type: "TestimonialsPanelProps",
            description: "Everything for the second.",
          },
          {
            prop: "backdrop",
            type: "string",
            description: "Picture behind the frame.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the outer element.",
          },
        ],
      },
      {
        name: "PricingPanel",
        description: "The banner, the switch and the plans.",
        extends: "section",
        props: [
          {
            prop: "title",
            type: "React.ReactNode",
            description: "The heading on the banner.",
          },
          {
            prop: "description",
            type: "React.ReactNode",
            description: "Under the heading.",
          },
          {
            prop: "plans",
            type: "Plan[]",
            description: "Three fit side by side.",
          },
          {
            prop: "currency",
            type: "string",
            defaultValue: '"$"',
            description: "Set before every price.",
          },
          {
            prop: "yearlyLabel",
            type: "string",
            defaultValue: '"Yearly (Save 20%)"',
            description: "The right-hand side of the switch.",
          },
          {
            prop: "defaultYearly",
            type: "boolean",
            defaultValue: "true",
            description: "Which side it starts on.",
          },
          {
            prop: "banner",
            type: "string",
            description: "Picture behind the heading.",
          },
        ],
      },
      {
        name: "Plan",
        description: "One column.",
        props: [
          {
            prop: "name",
            type: "string",
            required: true,
            description: "Has to be unique.",
          },
          {
            prop: "description",
            type: "string",
            required: true,
            description: "Two lines.",
          },
          {
            prop: "monthly",
            type: "number",
            required: true,
            description: "Price a month, paid monthly.",
          },
          {
            prop: "yearly",
            type: "number",
            required: true,
            description: "Price a month, paid yearly.",
          },
          {
            prop: "action",
            type: "string",
            required: true,
            description: "The button.",
          },
          {
            prop: "href",
            type: "string",
            required: true,
            description: "Where the button goes.",
          },
          {
            prop: "note",
            type: "string",
            description: "The small print beside the button.",
          },
          {
            prop: "noteHref",
            type: "string",
            description: "Where the small print goes. The button's address if left out.",
          },
          {
            prop: "features",
            type: "string[]",
            required: true,
            description: "What is included.",
          },
        ],
      },
      {
        name: "TestimonialsPanel",
        description: "The heading, the quote and the tall picture.",
        extends: "section",
        props: [
          {
            prop: "label",
            type: "string",
            defaultValue: '"Testimonials"',
            description: "The small tag.",
          },
          {
            prop: "title",
            type: "React.ReactNode",
            description: "The heading.",
          },
          {
            prop: "image",
            type: "{ src, alt }",
            description: "The square photograph.",
          },
          {
            prop: "action",
            type: "{ label, href }",
            description: "The button.",
          },
          {
            prop: "quote",
            type: "{ text, name, role, avatar, stars? }",
            description: "The white card.",
          },
          {
            prop: "video",
            type: "{ poster, name, role, src? }",
            description: "The tall picture. Plays when it has a src.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "Space or Enter",
        does: "On the switch, changes between monthly and yearly.",
      },
      {
        keys: "Tab",
        does: "Switch, then each plan's button and small print.",
      },
    ],
    notes: [
      "**Replace the people.** The names and the quote are made up, and the faces are stock photographs from Unsplash. Put real customers in before you publish.",
      "**The painted pictures are original** and come with the component. They load from this site until you host them yourself.",
      "**It is light in both themes.** It does not read your tokens.",
    ],
  },
  {
    name: "sign-up",
    title: "Sign Up",
    section: "sections",
    description: "A split page with a picture on one side and an email form on the other.",
    kind: "block",
    example:
      'import { SignUp } from "@/components/block/sign-up"\n\nexport default function Page() {\n  return <SignUp />\n}',
    anatomy: [
      {
        part: "Aside",
        role: "The picture, with the brand above and a quote below. Hidden on small screens.",
      },
      {
        part: "Login link",
        role: "Top right, for people who have an account.",
      },
      {
        part: "Email form",
        role: "One field and one button. Checks the address, then waits for you.",
      },
      {
        part: "Confirmation",
        role: "Takes the form's place once the link is sent.",
      },
      {
        part: "GitHub button",
        role: "The other way in.",
      },
      {
        part: "Terms",
        role: "The two links under the form.",
      },
    ],
    api: [
      {
        name: "SignUp",
        description: "The page.",
        extends: "main",
        props: [
          {
            prop: "brand",
            type: "string",
            defaultValue: '"Acme Inc"',
            description: "Over the picture, top left.",
          },
          {
            prop: "logo",
            type: "React.ReactNode",
            description: "Beside the brand. A command mark if left out.",
          },
          {
            prop: "title",
            type: "string",
            defaultValue: '"Create an account"',
            description: "The heading.",
          },
          {
            prop: "description",
            type: "string",
            description: "Under the heading.",
          },
          {
            prop: "image",
            type: "string",
            description: "Fills the left half.",
          },
          {
            prop: "quote",
            type: "{ text, author }",
            description: "Over the picture, at the foot.",
          },
          {
            prop: "onEmail",
            type: "(email: string) => void | Promise<void>",
            description: "Sends the link. Throw to show a message.",
          },
          {
            prop: "onGitHub",
            type: "() => void",
            description: "Called by the GitHub button.",
          },
          {
            prop: "loginHref",
            type: "string",
            defaultValue: '"#"',
            description: "Where Login goes.",
          },
          {
            prop: "termsHref",
            type: "string",
            defaultValue: '"#"',
            description: "Terms of Service.",
          },
          {
            prop: "privacyHref",
            type: "string",
            defaultValue: '"#"',
            description: "Privacy Policy.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the outer element.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "Enter",
        does: "In the field, sends the form.",
      },
      {
        keys: "Tab",
        does: "Login, field, button, GitHub, terms.",
      },
    ],
    notes: [
      "**It reads your tokens.** The form uses `background`, `primary`, `input` and the rest, so it arrives in your colours. The preview shows shadcn's neutral ones.",
      "**It renders a `<main>`.** Use it as the page, not inside another one.",
    ],
  },
  {
    name: "run-widget",
    title: "Run Widget",
    section: "widgets",
    description:
      "A streak counter with a dot for every day, a number you can wind back, and a ring that logs today.",
    kind: "block",
    example:
      'import { useState } from "react"\nimport { RunWidget } from "@/components/block/run-widget"\n\nexport function Demo() {\n  const [streak, setStreak] = useState(24)\n  return (\n    <RunWidget\n      label="Morning run"\n      streak={streak}\n      onLog={() => setStreak(streak + 1)}\n    />\n  )\n}',
    anatomy: [
      {
        part: "Title",
        role: "The runner and what the streak is of.",
      },
      {
        part: "Count",
        role: "The big number. Its digits roll.",
      },
      {
        part: "Dots",
        role: "One for each day, filled from the bottom left.",
      },
      {
        part: "Today",
        role: "The ringed dot. A button when you pass onLog.",
      },
    ],
    api: [
      {
        name: "RunWidget",
        description: "The widget.",
        extends: "section",
        props: [
          {
            prop: "streak",
            type: "number",
            required: true,
            description: "Days so far. A new value rolls in.",
          },
          {
            prop: "label",
            type: "string",
            defaultValue: '"Morning run"',
            description: "What the streak is of.",
          },
          {
            prop: "goal",
            type: "number",
            defaultValue: "33",
            description: "Dots drawn, up to 33.",
          },
          {
            prop: "unit",
            type: "React.ReactNode",
            defaultValue: "days in a row",
            description: "Set beside the number, on two lines.",
          },
          {
            prop: "onLog",
            type: "() => void",
            description: "Makes today's ring a button.",
          },
          {
            prop: "animated",
            type: "boolean",
            defaultValue: "true",
            description: "Set false for the still frame.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the outer section. Use it to change the maximum width.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "Tab",
        does: "Reaches today's ring when you pass onLog.",
      },
      {
        keys: "Space or Enter",
        does: "Logs the day.",
      },
    ],
    notes: [
      "**It looks the same in both themes.** The widget does not read your tokens; it is an object with its own finish.",
      "**Winding back is for the pointer.** A screen reader hears the streak and the goal as one sentence instead.",
      "**Under `prefers-reduced-motion`** the widget shows its still frame.",
    ],
  },
  {
    name: "parcel-widget",
    title: "Parcel Widget",
    section: "widgets",
    description:
      "A delivery tracker with three stops along the top and an isometric box that acts each one out.",
    kind: "block",
    example:
      'import { ParcelWidget } from "@/components/block/parcel-widget"\n\nexport function Demo() {\n  return <ParcelWidget stage="transit" status={{ transit: "45 min" }} />\n}',
    anatomy: [
      {
        part: "Stops",
        role: "Packed, in transit, delivered. The pill sits on the one in view.",
      },
      {
        part: "Box",
        role: "Three flat faces, with everything on them laid on in perspective.",
      },
      {
        part: "Tape",
        role: "Unrolls from the far edge, over the near one and down the side.",
      },
      {
        part: "Stickers",
        role: "The carrier's mark, on two faces.",
      },
      {
        part: "Barcode",
        role: "Scanned when you point at the box.",
      },
    ],
    api: [
      {
        name: "ParcelWidget",
        description: "The widget.",
        extends: "section",
        props: [
          {
            prop: "stage",
            type: '"packed" | "transit" | "delivered"',
            defaultValue: '"transit"',
            description: "Where the parcel is.",
          },
          {
            prop: "status",
            type: "Partial<Record<ParcelStage, string>>",
            description: "What the pill says at each stop. About nine characters fit.",
          },
          {
            prop: "carrier",
            type: "React.ReactNode",
            defaultValue: "<DhlMark />",
            description: "SVG for the stickers, on a 24-unit square.",
          },
          {
            prop: "carrierColor",
            type: "string",
            defaultValue: '"#ffcc00"',
            description: "Sticker colour.",
          },
          {
            prop: "onStageChange",
            type: "(stage: ParcelStage) => void",
            description: "Called when a stop is pressed.",
          },
          {
            prop: "animated",
            type: "boolean",
            defaultValue: "true",
            description: "Set false for the still frame.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the outer section. Use it to change the maximum width.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "Tab",
        does: "Moves between the three stops.",
      },
      {
        keys: "Space or Enter",
        does: "Looks at that stop.",
      },
    ],
    notes: [
      "**It looks the same in both themes.** The widget does not read your tokens; it is an object with its own finish.",
      "**The default sticker is DHL's trademark.** It is there to show the artwork in place. Pass your own `carrier` before you ship.",
      "**Under `prefers-reduced-motion`** the widget shows its still frame.",
    ],
  },
  {
    name: "bookmarks-widget",
    title: "Bookmarks Widget",
    section: "widgets",
    description:
      "A browser start page in one square, with a compass that follows the pointer and a row of overlapping sites.",
    kind: "block",
    example:
      'import {\n  BehanceMark,\n  BookmarksWidget,\n  ChatGptMark,\n  DribbbleMark,\n  NotionMark,\n} from "@/components/block/bookmarks-widget"\n\nexport function Demo() {\n  return (\n    <BookmarksWidget\n      bookmarks={[\n        { name: "ChatGPT", href: "https://chatgpt.com", mark: <ChatGptMark /> },\n        { name: "Dribbble", href: "https://dribbble.com", mark: <DribbbleMark /> },\n        { name: "Notion", href: "https://notion.so", mark: <NotionMark /> },\n        { name: "Behance", href: "https://behance.net", mark: <BehanceMark /> },\n      ]}\n      more={8}\n    />\n  )\n}',
    anatomy: [
      {
        part: "Compass",
        role: "Its needle follows the pointer.",
      },
      {
        part: "Heading",
        role: "The label, which gives way to the name of the site you point at.",
      },
      {
        part: "Discs",
        role: "The sites, overlapping. Those to the right move aside.",
      },
      {
        part: "More",
        role: "How many are not shown.",
      },
      {
        part: "Actions",
        role: "Voice, search and privacy.",
      },
    ],
    api: [
      {
        name: "BookmarksWidget",
        description: "The widget.",
        extends: "section",
        props: [
          {
            prop: "bookmarks",
            type: "Bookmark[]",
            required: true,
            description: "Up to five sit comfortably in the row.",
          },
          {
            prop: "more",
            type: "number",
            description: "How many are not shown. Adds the last disc.",
          },
          {
            prop: "moreHref",
            type: "string",
            description: "Makes the last disc a link.",
          },
          {
            prop: "label",
            type: "string",
            defaultValue: '"Bookmarks"',
            description: "The heading at rest.",
          },
          {
            prop: "onVoice",
            type: "(listening: boolean) => void",
            description: "Called as the microphone is switched on and off.",
          },
          {
            prop: "onSearch",
            type: "() => void",
            description: "Called by the search button.",
          },
          {
            prop: "onPrivacy",
            type: "() => void",
            description: "Called by the hand.",
          },
          {
            prop: "animated",
            type: "boolean",
            defaultValue: "true",
            description: "Set false for the still frame.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the outer section. Use it to change the maximum width.",
          },
        ],
      },
      {
        name: "Bookmark",
        description: "One site.",
        props: [
          {
            prop: "name",
            type: "string",
            required: true,
            description: "Read aloud, and shown in place of the heading.",
          },
          {
            prop: "href",
            type: "string",
            required: true,
            description: "Where the disc goes. Has to be unique.",
          },
          {
            prop: "mark",
            type: "React.ReactNode",
            required: true,
            description: "Fills the disc.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "Tab",
        does: "Moves through the sites, opening each, then the actions.",
      },
      {
        keys: "Enter",
        does: "Opens the site.",
      },
      {
        keys: "Space",
        does: "Presses an action.",
      },
    ],
    notes: [
      "**It looks the same in both themes.** The widget does not read your tokens; it is an object with its own finish.",
      "**The marks and the compass belong to other companies.** Use a mark only to link to the site it stands for.",
      "**Under `prefers-reduced-motion`** the widget shows its still frame.",
    ],
  },
  {
    name: "wallet-widget",
    title: "Wallet Widget",
    section: "widgets",
    description:
      "A crypto balance with rolling digits, a stack of coins that open one at a time, and swap and send.",
    kind: "block",
    example:
      'import {\n  BitcoinMark,\n  BnbMark,\n  EthereumMark,\n  UsdcMark,\n  WalletWidget,\n} from "@/components/block/wallet-widget"\n\nexport function Demo() {\n  return (\n    <WalletWidget\n      coins={[\n        { name: "Bitcoin", balance: 6240.5, change: 38.9, mark: <BitcoinMark /> },\n        { name: "BNB", balance: 1318.75, change: -6.24, mark: <BnbMark /> },\n        { name: "USD Coin", balance: 2500, change: 0.12, mark: <UsdcMark /> },\n        { name: "Ethereum", balance: 1940.75, change: 12.54, mark: <EthereumMark /> },\n      ]}\n    />\n  )\n}',
    anatomy: [
      {
        part: "Coins",
        role: "The stack. Pointing at one opens it.",
      },
      {
        part: "Balance",
        role: "The total, or the coin that is open.",
      },
      {
        part: "Change",
        role: "Today's movement. Green for a gain, red for a loss.",
      },
      {
        part: "Swap and Send",
        role: "The two actions, each with a gesture of its own.",
      },
    ],
    api: [
      {
        name: "WalletWidget",
        description: "The widget.",
        extends: "section",
        props: [
          {
            prop: "coins",
            type: "Coin[]",
            required: true,
            description: "Shown as the stack. Four fit as drawn.",
          },
          {
            prop: "balance",
            type: "number",
            defaultValue: "sum of coins",
            description: "Total shown at rest.",
          },
          {
            prop: "change",
            type: "number",
            defaultValue: "sum of coins",
            description: "Today's movement. Red when negative.",
          },
          {
            prop: "currency",
            type: "string",
            defaultValue: '"$"',
            description: "Set before every amount.",
          },
          {
            prop: "onSwap",
            type: "() => void",
            description: "Called by Swap.",
          },
          {
            prop: "onSend",
            type: "() => void",
            description: "Called by Send.",
          },
          {
            prop: "animated",
            type: "boolean",
            defaultValue: "true",
            description: "Set false for the still frame.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the outer section. Use it to change the maximum width.",
          },
        ],
      },
      {
        name: "Coin",
        description: "One coin.",
        props: [
          {
            prop: "name",
            type: "string",
            required: true,
            description: "Read aloud with the balance. Has to be unique.",
          },
          {
            prop: "balance",
            type: "number",
            required: true,
            description: "Held in this coin, in the display currency.",
          },
          {
            prop: "change",
            type: "number",
            required: true,
            description: "Today's movement for this coin.",
          },
          {
            prop: "mark",
            type: "React.ReactNode",
            required: true,
            description: "Fills the disc.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "Tab",
        does: "Moves through the coins, showing each balance, then the actions.",
      },
      {
        keys: "Space or Enter",
        does: "Presses Swap or Send.",
      },
    ],
    notes: [
      "**It looks the same in both themes.** The widget does not read your tokens; it is an object with its own finish.",
      "**Coins are reachable from the keyboard.** Focusing one shows its balance, as pointing does.",
      "**Under `prefers-reduced-motion`** the widget shows its still frame.",
    ],
  },
  {
    name: "music-widget",
    title: "Music Widget",
    section: "widgets",
    description:
      "A now-playing card with a spinning disc that stops upright under the pointer and opens into the full cover.",
    kind: "block",
    example:
      'import { MusicWidget } from "@/components/block/music-widget"\n\nexport function Demo() {\n  return (\n    <MusicWidget\n      title="Highest in the room"\n      artist="Travis scott"\n      cover="/covers/night-ridge.webp"\n      duration={146}\n      defaultElapsed={75}\n    />\n  )\n}',
    anatomy: [
      {
        part: "Disc",
        role: "The cover, turning. One button for the whole thing.",
      },
      {
        part: "Hub",
        role: "The clamp in the middle. Dissolves as the cover opens.",
      },
      {
        part: "Caption",
        role: "The artist and title, printed on the cover.",
      },
      {
        part: "Bars",
        role: "A small equaliser, moving while it plays.",
      },
      {
        part: "Progress",
        role: "How far through the track it is.",
      },
      {
        part: "Clock",
        role: "Time played, whose digits roll, and the length.",
      },
    ],
    api: [
      {
        name: "MusicWidget",
        description: "The widget.",
        extends: "section",
        props: [
          {
            prop: "title",
            type: "string",
            required: true,
            description: "The track.",
          },
          {
            prop: "artist",
            type: "string",
            required: true,
            description: "Who it is by.",
          },
          {
            prop: "cover",
            type: "string",
            required: true,
            description: "URL of square artwork.",
          },
          {
            prop: "duration",
            type: "number",
            required: true,
            description: "Length of the track, in seconds.",
          },
          {
            prop: "elapsed",
            type: "number",
            description: "Seconds played. Leave it out and the widget keeps its own time.",
          },
          {
            prop: "defaultElapsed",
            type: "number",
            defaultValue: "0",
            description: "Where the widget's own clock starts.",
          },
          {
            prop: "playing",
            type: "boolean",
            defaultValue: "true",
            description: "Stops the disc, the bars and the clock.",
          },
          {
            prop: "caption",
            type: "boolean",
            defaultValue: "true",
            description: "Prints the artist and the title on the cover.",
          },
          {
            prop: "onOpenChange",
            type: "(open: boolean) => void",
            description: "Called as the cover opens and closes.",
          },
          {
            prop: "animated",
            type: "boolean",
            defaultValue: "true",
            description: "Set false for the still frame.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the outer section. Use it to change the maximum width.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "Tab",
        does: "Reaches the disc, which stops upright.",
      },
      {
        keys: "Space or Enter",
        does: "Opens the cover, or puts it back.",
      },
    ],
    notes: [
      "**The disc is one button.** Focus it from the keyboard and it stops, as it does under a pointer. Enter opens the cover.",
      "**It does not play anything.** It shows what a player tells it.",
      "**It looks the same in both themes.** The widget does not read your tokens; it is an object with its own finish.",
      "**Under `prefers-reduced-motion`** the disc does not turn, and the cover opens at once.",
    ],
  },
  {
    name: "weather-widget",
    title: "Weather Widget",
    section: "widgets",
    description:
      "A square weather readout with a halftone cloud, rolling digits and a scrolling hourly strip.",
    kind: "block",
    example:
      'import { WeatherWidget } from "@/components/block/weather-widget"\n\nexport function Demo() {\n  return (\n    <WeatherWidget\n      temperature={15}\n      summary={<>No rain is expected in the next <strong>2 hours</strong></>}\n      forecast={[\n        { time: "13:00", temperature: 14 },\n        { time: "14:00", temperature: 14 },\n        { time: "15:00", temperature: 13 },\n        { time: "16:00", temperature: 12 },\n        { time: "17:00", temperature: 12 },\n      ]}\n    />\n  )\n}',
    anatomy: [
      {
        part: "Temperature",
        role: "The reading. New digits roll in.",
      },
      {
        part: "Outlook",
        role: "One sentence, with the part that matters in bold.",
      },
      {
        part: "Cloud",
        role: "A halftone on a canvas. Thins out under the pointer.",
      },
      {
        part: "Hours",
        role: "A strip that scrolls sideways under a fade.",
      },
    ],
    api: [
      {
        name: "WeatherWidget",
        description: "The widget.",
        extends: "section",
        props: [
          {
            prop: "temperature",
            type: "number",
            required: true,
            description: "The current reading. A new value rolls in.",
          },
          {
            prop: "summary",
            type: "React.ReactNode",
            required: true,
            description: "The outlook, up to two lines. Wrap the part that matters in <strong>.",
          },
          {
            prop: "forecast",
            type: "WeatherHour[]",
            required: true,
            description: "The hours ahead. The first three fit; the rest scroll.",
          },
          {
            prop: "condition",
            type: "string",
            defaultValue: '"Cloudy"',
            description: "Accessible name for the cloud.",
          },
          {
            prop: "animated",
            type: "boolean",
            defaultValue: "true",
            description: "Set false for the still frame.",
          },
          {
            prop: "className",
            type: "string",
            description: "Merged onto the outer section. Use it to change the maximum width.",
          },
        ],
      },
      {
        name: "WeatherHour",
        description: "One hour of the strip.",
        props: [
          {
            prop: "time",
            type: "string",
            required: true,
            description: "Shown as given, such as 13:00.",
          },
          {
            prop: "temperature",
            type: "number",
            required: true,
            description: "The reading for that hour, in the same unit as the current one.",
          },
        ],
      },
    ],
    keyboard: [
      {
        keys: "Tab",
        does: "Reaches the strip of hours.",
      },
      {
        keys: "← →",
        does: "Scrolls it.",
      },
    ],
    notes: [
      "**It is black in both themes.** Unlike the other components, the widget does not read your tokens. It has its own finish, like the hardware it imitates.",
      "**The cloud is the only artwork.** `condition` changes what a screen reader hears, not what is drawn.",
      "**The hours are reachable from the keyboard.** Tab to the strip and use the arrow keys.",
      "**Under `prefers-reduced-motion`** the widget shows its still frame.",
    ],
  },
];

export const findEntry = (name: string) => CATALOG.find((entry) => entry.name === name);

export function getEntry(name: string): CatalogEntry {
  const entry = findEntry(name);
  if (!entry) throw new Error(`No component called "${name}" in the catalog`);
  return entry;
}
