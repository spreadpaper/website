# SpreadPaper site: art direction

The site is the app's gallery window with the chrome taken off. Dark, quiet, photographic. The photographs do the selling, the type does the talking, and nothing decorates. If a thing on the page is not a photograph, a monitor, a word, or a hairline, it should not be there.

Read `src/styles/style.css` before you write markup. `.rig`, `.cd-section`, `.cd-shell`, `.cd-card`, `.cd-button*`, `.cd-code` and `.cd-eyebrow` already exist. Do not reinvent them.

The front page has one card style and wants no second one. The text pages have three surfaces, added in September 2026 and described under Text pages below, because a help page that has to show a screenshot, a warning and two alternative routes cannot say all three things with one fill.

## What went wrong in the first iteration, since the fix follows from it

Every section put a text column on one side and a visual on the other, and every visual was a band between 3:1 and 6:1. A band cannot reach the height of a paragraph column standing next to it. Measured at 1440, where the shell is 1216px and one column is 79.3px: the hero left 493 by 611 pixels of nothing beside the type, then dropped a 206px ribbon below the fold; the editor stood a 900px text column against a 299px figure and left 601px of void under it; the gallery set a 48px heading in a 286px column. The page read as two unrelated halves because it was two unrelated halves.

The fix is not decoration. It is that the visual has to have vertical mass of its own, which means drawing the monitors as monitors, with frames, stands and feet, instead of floating rounded rectangles. A rig is roughly 1.6:1 to 2.5:1 where a band was 5:1, so it can stand beside a paragraph and hold its ground.

## The composition law

This is the rule the last iteration lacked. It is checkable, so check it.

1. No section may leave more than two of the twelve columns empty at `lg`. A gutter column between two blocks is not empty. A block of air where a reader expects something is.
2. A visual placed beside text must reach at least 70 per cent of that text block's height. If it cannot, the section is wrong: either the visual grows, or the layout changes so the text sits above the visual rather than beside it.
3. A section header that is only an eyebrow, a heading and a lead does not get a row of its own at full width with a 46ch cap. Split it: heading in the left five or six columns, lead in the right five, both starting on the same line. That fills the row without widening a measure past 46ch.
4. No `h2` in a column narrower than five of twelve at `lg`. At 48px in a 286px column a heading breaks to four words a line and looks like an accident.
5. Every section is one composition. Before you commit, ask what the eye lands on first and whether the second thing it finds is related to the first. Two blocks that merely share a `<section>` are not a composition.

## Tokens

The design system is `src/styles/style.css`, and this file is the reasoning behind it. Every value a page needs has a name there, so markup uses the name and never the number.

- Colour: the `--color-cd-*` palette, kept in step with the app's `CoolDarkTheme.swift`, plus the primary button's gradient stops `cd-accent-deep`, `cd-accent-hover` and `cd-accent-hover-deep`.
- Type: `text-ui` (15px, buttons and the wordmark), `text-prose` (17px, text page body), `tracking-display`, `tracking-heading`, `tracking-title`, `leading-display`, `leading-heading`. Everything else is Tailwind's own scale.
- Radius: `rounded-card` (14px, cards and text page panels), `rounded-inset` (12px, a command or a note inside one), `rounded-full` on buttons.
- Width: `max-w-shell` (76rem, the band), `max-w-measure` (44rem, text page prose), `max-w-body` (62ch), `max-w-lead` (46ch).
- Spacing: Tailwind's scale, plus `.cd-section`'s clamp. There is no spacing token of our own because nothing needed one.
- Shadow: none. The one shadow on the site is the rig's, and it lives in `rigs.css`.
- Focus: `focus-ring`, the 2px accent outline at a 2px offset. `.cd-button` carries it already.
- Buttons: `.cd-button` plus `.cd-button-primary` or `.cd-button-secondary`, sized with `.cd-button-sm` (36px, the nav bar), `.cd-button-md` (44px) or `.cd-button-lg` (48px, a section's main action). No other heights.

- Menus: `.cd-select` on a native `<select>`, never a listbox built from divs. 40px beside other fields, 44px under a finger, 8px corners like the inputs next to it. The fill is `cd-bg-elevated` where an input is `cd-canvas`, so a control you pick from does not look like one you type in. Browsers with `appearance: base-select` open a list in the site's own surfaces, the rest open the system's. Put `<button><selectedcontent></selectedcontent></button>` first inside it, so a long label stops before the caret, and group more than about eight options with `<optgroup>`.

An arbitrary value like `text-[0.9375rem]` in markup is a token nobody named yet. Name it in `@theme` or use the one that exists. A one-off that is truly one-off, such as the 7px corner on the nav's app icon, can stay.

## Type scale

Six roles on the front page, each one a utility in `src/styles/style.css`, and no other sizes. Contrast between them is the whole design. The text pages run a seventh, their section heading, which is set out under Text pages and exists only there.

- `type-display`: h1, hero only, one per page. 48, 60 and 72px at base, `sm` and `lg`, extrabold, `leading-display`, `tracking-display`, balanced.
- `type-h2`: one per section. 30, 36 and 48px, bold, `leading-heading`, `tracking-heading`, balanced.
- `type-h3`: inside a section. 20px semibold, `tracking-title`.
- `type-lead`: one paragraph under a heading. 18px, 20px from `sm`, secondary, capped at `max-w-lead`.
- `type-body`: 16px relaxed, secondary, capped at `max-w-body`.
- Meta, captions, credits, labels: `text-sm text-cd-text-secondary`, never tertiary. See the measured table below.
- Eyebrow: the `.cd-eyebrow` class, never styled by hand

A margin or a colour added beside a role class wins over it, so `mt-4 type-h2` and `type-body text-sm` both work.

Every measure is capped. A paragraph that runs the full 76rem shell is a bug. Headings get `text-balance`, paragraphs get `text-pretty`.

## Section rhythm

Every section is `<section class="cd-section"><div class="cd-shell">`. Inside the shell, work on `grid grid-cols-12 gap-x-6 gap-y-10`. Hold to this order, and to these column assignments, which exist to satisfy the composition law rather than for their own sake.

1. nav: sticky, 56px tall, `bg-cd-bg/80 backdrop-blur-md border-b border-cd-border`. Wordmark left, three links and one small primary button right. No logo lockup invention.
2. hero: a composed header across the full twelve, then the rig full width beneath it. The h1 takes columns 1 to 7. The download card takes the rest of the row: one filled button, Homebrew as a line of text under it, the facts, then the star as a quiet row at the foot. It is the only filled button in the first screen, so the nav's Download is a secondary button on this page and primary on every other. Nothing is beside nothing. The rig then runs the full width of the shell, bleeding to the viewport edge below `sm`. A wide subject deserves a wide visual, so the hero visual stays full width; what changes is that it is now tall enough to be the thing you see. Below `lg`, where the header stacks, the rig comes before the download card: eyebrow, h1, lead, switch, rig, card. A phone cannot install a Mac app, so its first screen goes to the claim, and the card follows the proof. This is a CSS `order` change with `.hero-top` set to `display: contents`, never a second copy of the card, which would double its links.
3. bezels: `bg-cd-canvas`, straight after the hero, because lining up across the frames is what a plain image splitter does not do. Two-column header, then the seam between two monitors close up, twice, six columns each: cut at the screen edge on the left, compensated on the right with the slider under it.
4. app: `bg-cd-bg-secondary`, after the bezels. Two-column header, then a real screenshot of the editor across the full twelve. It is the one place on the page a visitor sees the app as it is, before the drawn rigs and the editor bench explain it, so it is a capture from the app repository's `.github/assets`, never a mockup. Its job differs from the editor section's: this one shows the app, that one shows placement.
5. types: dark band, `bg-cd-canvas`. The header takes the left six columns and a vertical tablist of the three kinds takes the right five, which is what fills the half that used to be air: a control, not decoration. Below it one panel at a time, the rig in seven columns and the kind's copy in four starting at column nine, so the right hand rail runs unbroken from the tabs down into the panel. Without JavaScript the three panels render as a stacked list and nothing is hidden.
6. editor: `bg-cd-bg`. Two-column header across the full twelve, then the editor rig in columns 1 to 7 with the three sub-features stacked in columns 9 to 12 beside it.
7. gallery: `bg-cd-bg-secondary`. Two-column header, then the real gallery window across the full twelve. It replaced four drawn preset cards in December 2026: a drawing of the gallery next to a download button is a promise, and the screenshot is the thing itself.
8. download: `bg-cd-canvas`, the quietest section on the page. Header, button and Homebrew command in columns 1 to 6, the first-launch steps beside them in 8 to 12, so nobody has to leave the page to get past the macOS warning. Below a hairline, why macOS warns takes 1 to 6 and the requirements `<dl>` takes 8 to 12.
9. footer: hairline top border, four short columns (this site, the guides, the code, around it), photo credits live here, and on the homepage the invitation to share a desk beside the directory badges. A desk goes on the page only with its owner's permission and credit.

Section backgrounds alternate `bg-cd-bg` and `bg-cd-canvas` or `bg-cd-bg-secondary`. Never two identical backgrounds adjacent, and the seam between two sections stays a hard edge: no gradient bleeding one section into the next.

## Text pages

The site is no longer one page. `/help`, `/project`, `/guides`, `/alternatives`, `/privacy` and `/terms` are text pages, and they are a different kind of object from the homepage: prose a person came to read, not a composition that has to sell anything. They run on `src/layouts/TextPage.astro` with `src/components/Prose.astro` inside it, and a new one adds a page, never a new layout.

This section was rewritten in September 2026, after the help page grew two screenshots and the rules below turned out to be wrong for a page that has pictures in it. What it said before is kept in each paragraph, because the reason a rule changed is more useful than the rule.

They open at the h2 size, not the h1 size. The element is still an `<h1>`, because a page owes its reader one, but it is set at `text-3xl sm:text-4xl lg:text-5xl`. The h1 size is the hero's, and the hero is a claim about the product. None of these pages is the hero, and a privacy policy set at 96px is a joke about itself. That part stands.

What does not stand is the line under it, that an `h2` in `Prose.astro` takes the h3 size so nothing competes with the page heading. At 20px it was too quiet to divide anything, and a page of eleven paragraphs under three whispered headings is the scroll it looked like. The text page section heading is the seventh size: `1.75rem`, weight 700, tracking `-0.02em`, with a `border-cd-border` rule above it and 5rem of air. It is a section opening, not a label. An `h3` under it takes `1.125rem`. Both sit far enough below a 48px page heading to stay out of its way. Body copy on these pages is 17px rather than 16px, which at the measure is about 66 characters a line and is the difference between a page that reads as a document and one that reads as a form.

The header is a stack, not a split. It was a twelve column row, heading in the left six and lead in the right five, which is composition law rule 3. That works where the right column carries something. On `/help` it carried one paragraph and then the grid stopped, so the page opened with a stranded column of air over a narrow measure, which is the exact thing the Banned list ends on. Eyebrow, heading, lead, all on the measure, then a hairline across the band. Rule 3 no longer applies to these pages.

One left edge, two widths, and it took four attempts to get here. `.cd-textpage` in `src/styles/style.css` sets them: `--textpage-measure` at 44rem for running prose, `--textpage-band` at 76rem for everything else. The band is 76rem because that is `.cd-shell`, so the left edge of the page is the left edge of the wordmark in the nav above it, which is the one alignment a reader can check without scrolling. Every block starts at the same x and they differ only in where they stop. The right edge is ragged, and that is what a page with pictures in it looks like.

The three failures are worth naming, because each one is tempting and each one was shown to a reader who rejected it. A twelve column header stranded a single paragraph in a column of its own: "one column is purely reserved for one paragraph of text". Moving the measure onto each block and leaving the shell wide freed the figures and pinned everything else to the left with half the viewport empty beside it, which read as a broken grid. Centring every block on a shared axis then gave the page four different left edges on the way down, since blocks of different widths centred on one axis start at four different places: "centered, left aligned, full width, everything is all over the place". Left align everything. Vary only the right edge.

Text first, then the picture under it. Not text on one side and a picture on the other. The reference for this rhythm is the tailwindcss.com homepage, where a feature is a heading of two or three words, one sentence, and then the visual immediately below it, full width, with no alternation of sides. The copy on these pages is a sentence or two, and a sentence set beside a screenshot strands one of the two whatever the columns are.

A section opening is space and a 28px heading, and no rule. Rules were tried both ways and both were wrong. Across the band, they would have been the only thing on the four prose-only pages reaching that far. On the measure, `/help` ended up with a 704px hairline sitting directly above a 1216px row of values whose own hairlines ran past both of its ends, two hairline widths stacked 100px apart, which is the incoherence this layout exists to remove. Space divides sections perfectly well and it cannot be the wrong width.

A section opening is also not free, so weigh it against what follows. This is the rule the first version of `/help` lacked, and the reader's verdict on the result was "lots of space and it adds absolutely zero value". Above the fold it had a contents card indexing three headings that were already on screen, and then "System requirements" given a 28px heading and 64px of air to introduce four values, the longest of which is "Any number, any arrangement". Between the page heading and the thing every visitor came for sat 583px of almost nothing.

Two things follow, and they generalise past this page. A contents list earns its place only when the reader cannot see the headings it lists; on a page of three sections it is furniture. And a block of facts that qualifies a page rather than advancing it, the requirements here, takes the meta size and a strip, not a section: `.facts` in `Prose.astro`. The same 583px is now 254px and the heading someone arrived for is above the fold.

Every screenshot is a cutout. Crop to the part that answers the question the reader arrived with, then size it so the words inside it are readable, then stop. Do not size a capture by its pixel dimensions: the Finder capture of the disk image is 1444 by 1094 and almost all of it is an empty folder, and run across the full band it swallowed the page. It is now 1220 by 430, the two icons and the chrome around them, shown at the band where its labels read at about 22px. The Gatekeeper dialog is 520 by 384, cropped to its title, its message and its two buttons, the padlock above them being a third of the height and saying nothing the words do not; it shows at 36rem where that text reads at about 21px. The two then stand 429px and 425px tall, so the page keeps one beat.

Crop until an annotation would be unnecessary, and then do not annotate. A red rectangle and an arrow arrived on the first System Settings capture, pointing at one row of a sidebar in a 1428 by 1366 window whose other two thirds showed a pane the reader does not want. The annotation was not the problem, it was doing its job; it was compensating for the crop. Cropped to the sidebar the row becomes the subject of the picture, and the rectangle and the arrow have nothing left to do. Ask what the picture is of. If the answer needs an arrow, the picture is of the wrong thing.

If a crop still leaves you needing to point, because the target is one of several controls that look alike, the marker is `--color-cd-accent` at 2px, never red. Red on this site is `--color-cd-danger`, and the single most important sentence on `/help` is that the blue default button in the warning dialog destroys the app. A red "look here" box on that page would collide with the one meaning red is carrying, on exactly the page where it matters.

Crop off the macOS drop shadow first, and take the window rect from the alpha channel rather than by eye: a screen capture pads the window with its shadow, `Image.open(p).getchannel('A').point(lambda v: 255 if v >= 250 else 0).getbbox()` gives the window exactly. Before that was done the `figure` border was drawing a rounded rectangle around the shadow while the window floated somewhere inside it, which is the single ugliest thing that has been on this site.

Three surfaces, and the list is closed. `.toc` and `.route` are panels: `bg-cd-bg-secondary`, one hairline, 14px radius, the same recipe `.cd-card` uses, so they are one style wearing two names rather than two styles. `.command` is the inverse, `bg-cd-canvas` inset into a panel, because a panel on a panel in the same fill reads as a mistake. `.note` is a callout with a 2px left edge, and `.note-accent` adds an 8 per cent accent wash mixed against `transparent`, so the one rule holds on the page, on a panel and inside a route. Measured rather than assumed: the wash resolves to `#1c1c2a` over `cd-bg` and `#232334` over `cd-bg-secondary`, and secondary copy sits at 6.35:1 and 5.82:1 on them, both clear of the 4.5:1 floor. Secondary on a bare panel is 6.26:1. The `.note` outer hairline measures 1.17:1 against a panel and is therefore invisible there by design: the left edge and the wash carry the callout, and the hairline is only doing work on the page background.

The rest of the composition law does not apply, with one exception that turns out to hold everywhere. Rule 2, that a visual beside text must reach 70 per cent of that text block's height, was written about a rig beside a paragraph, and its inverse is just as true: a 455px tall dialog beside a three line callout strands the callout in the middle of a half empty column, whatever the columns are set to. A `.pair` component was built for exactly that and then deleted, because the only candidate on the site failed it. A tall picture and a short sentence stack. Side by side needs two blocks of comparable mass, which is what `.routes` and `.closing` have and a picture and a caption do not. Rule 1 about empty columns goes with it, but only once the axis is centred: the air either side of a measured paragraph is a margin, and a margin is the measure doing its job. The same air all on one side is the void rule 1 was written about, and that is what went wrong here. What still holds is the colour rules, the focus rules, the ban on em dashes, and every word in Copy.

## The rig

A rig is one photograph shown across a drawn set of monitors. It replaced the bare `.spread` band everywhere on the page. The gallery used to draw its preset cards with small stand-less rigs; those went when the section took the real gallery screenshot. `.spread` is gone from `src/styles/style.css` and nothing should reintroduce it.

One thing the geometry cannot decide for you, found by looking at the hero rather than at the markup. A screen low and to one side of a rig samples the low, far corner of the photograph, and if that corner is much darker than the rest, the screen reads as a different picture even though the drawing is correct. The hero's laptop did exactly this against a sunset whose bottom left is near black foliage, directly under an h1 claiming one photograph across every monitor. So when a rig mixes screen heights, either put the smaller screen on a riser so it shares the others' vertical band, or choose a photograph with an even horizon. Check it by looking, because the markup will be innocent.

Each rig is one inline `<svg>` with a `viewBox`, and it is built in this order:

1. `<defs>` holding a `<clipPath>` with one `<rect>` per screen, plus the gradients that rig needs.
2. One `<image>` covering the union bounding box of every screen rect, with `preserveAspectRatio="xMidYMid slice"`, clipped by that path. One image across every screen is the product claim, so it must be one `<image>` element and never one per screen.
3. The frames: a rounded rect stroked around each screen in `#2a2a32`, 1px, with a `rgb(255 255 255 / 0.10)` inner top edge.
4. The hardware: stands, feet, laptop base, drawn flat in `#1a1a20` with a single hairline highlight along the top edge. No rendering, no bevels, no reflections of the room.
5. The light: a soft ellipse under the rig carrying the section's tint at low opacity, as if the screens were lighting the desk. This is where gradient lives on this page.

Every `id` inside a rig has to be unique across the page, because several rigs share one document and a duplicated `clipPath` id silently clips the wrong thing. Suffix every id with the rig's name.

### Geometry, which is still the law

The old rule was that panels in a row share one height and a panel's width is its aspect ratio times that height. That rule was for a flat band where every display was the same size. A rig shows displays of different physical sizes, so it gets the honest version: pick one constant k, the viewBox units per inch of real screen height, and give every screen a rect of height `k times its real height` and width `height times its aspect ratio`. Screens are then in true proportion to one another, a laptop reads as smaller than a monitor because it is, and the photograph crossing them lands where it would land in the app.

Real screen sizes, so nobody guesses:

| Display | Aspect | Screen, inches | Screen rect at k = 15.09 |
| --- | --- | --- | --- |
| 27-inch 16:9 | 1.774 | 23.5 by 13.25 | 355 by 200 |
| 27-inch turned portrait | 0.564 | 13.25 by 23.5 | 200 by 355 |
| 34-inch 21:9 ultrawide | 2.335 | 31.4 by 13.45 | 474 by 203 |
| 14-inch MacBook Pro | 1.545 | 11.97 by 7.75 | 181 by 117 |
| 16-inch MacBook Pro | 1.545 | 13.75 by 8.9 | 207 by 134 |

k is pinned at 15.09 units per inch, which makes a 27-inch screen exactly 200 units tall. Every rig on the page uses that same k, so a laptop drawn beside a monitor is smaller by the amount it is actually smaller. The first draft of the rigs drew 340 by 200 screens, a 17:10 panel nobody sells, and a laptop whose screen worked out to 10.9 inches tall. Both are the failure this table exists to prevent, so check a new screen rect against it before drawing.

The bezel is the frame stroke, not a gap in the layout: a stroke of twice `--rig-bezel` centred on the screen edge, half of it clipped away by the screen itself, leaves a visible frame of exactly `--rig-bezel`. Two screens six units apart then show about 1.7 inches of housing between them, which is a real monitor.

A monitor stand adds about 6 inches under the screen and a foot about 9 inches across. An open laptop sits with its screen base at desk level, so its screen is lower in the frame than a monitor's. Leave 1 to 1.5 inches of gap between two monitors, which is the housing, and that gap is exactly what the bezel section is about.

### Which rig goes where

| Section | Rig | Why |
| --- | --- | --- |
| hero | 14-inch laptop open at left, two 27-inch monitors on stands beside it | The everyday Mac desk, three screens, the claim at full strength |
| types, Static | Two 27-inch monitors on stands | The plainest rig for the plainest kind |
| types, Light and Dark | A 27-inch monitor with a 14-inch laptop beside it | A second setup, and the pair crossfades on both screens at once |
| types, Dynamic | 27-inch portrait, 27-inch landscape, 27-inch portrait | The tallest rig, which is what this row needs since its text carries a schedule list |
| editor, canvas | A 34-inch ultrawide beside a 27-inch portrait | Matches the copy, and the mixed pair is what the editor is for |
| bezels | The seam between two 27-inch monitors, close up, twice | The comparison is the slice of photograph each screen shows, so the hardware is identical in both. At full rig width the step is too small to see |
| app, gallery | No rig: a real screenshot of the app | A picture of the app, not of a desk |
| download | No visual at all | The quietest section stays quiet |

Photo paths are `/photos/NAME.jpg`, without the prefix. Vite rewrites them to `/SpreadPaper/photos/...` before the browser sees anything, verified by reading the rendered dev output. Do not test this by requesting URLs from the server: that measures what resolves, not what Vite writes into the HTML, and I got it backwards once by doing exactly that. Curl the rendered page and look at the `src` values.

The photographs are 2400 by 559 bands, so a screen rect taller than that band's ratio crops it hard. Prefer the wide rigs for the large photographs and keep the portrait screens showing the part of the band that survives a tall crop.

At phone widths a rig loses screens rather than height. Three screens inside a 375px gutter is a 90px toy. Drop to the two most characteristic screens of that rig, keep them at the same true proportions, and let the rig bleed to the viewport edge in the hero.

## Colour and gradient

The page was almost monochrome and read as cold. More colour, placed where it means something, and gradient only where light would actually fall.

- `text-cd-accent` (#5e5ce6) is the general accent: primary buttons, links, focus rings, and one word of the h1.
- `text-cd-dynamic` (#f5a524) appears only where the Dynamic kind is the subject. Nowhere else, ever.
- `text-cd-appearance` (#7c7cff) appears only where the Light and Dark kind is the subject. Nowhere else.
- `text-cd-success` is kept for the app's own meaning, the preset that is currently applied, and is not used on the page now that the gallery is a screenshot.
- Body copy is `text-cd-text-secondary`, never `text-cd-text-tertiary` for anything a person must read.

Where colour is now allowed that it was not before:

1. One word of the h1 takes the accent. At 96px extrabold it clears the 3:1 bar that large text is held to, with room to spare.
2. The primary button fills with a vertical gradient from #5e5ce6 at the top to #4a48c9 at the bottom. White on the light end measures 5.06:1 and on the dark end 6.86:1, so the label clears AA across the whole run. Do not extend the gradient up towards #7c7cff: white on that is 3.40:1, which fails at button size. The old hover colour #6d6bf0 fails too, at 4.19:1, so hover darkens the gradient rather than lightening it: #5452d4 to #403ead, which puts white at 5.94:1 and 8.36:1.
3. Each rig casts light onto the desk beneath it, as a soft ellipse in the section's own tint: neutral white at 12 per cent for the hero and Static, periwinkle at 14 per cent for Light and Dark, amber at 14 per cent for Dynamic, accent at 12 per cent for the editor. In the types section the light follows the selected kind, so switching tabs changes the temperature of the whole panel rather than recolouring three small marks. That is also how Static gets light without getting a tint it is not entitled to.
4. The three kind markers in the types section take their own tint, on the icon and the label together, the same three glyphs and tints the app's gallery badges carry.
5. The download section sits on a low wash of accent over `cd-canvas`, 8 to 12 per cent, anchored behind the buttons and falling off to nothing, so the closing section reads as an arrival rather than as the quietest thing on the page.
6. One word of the download h2 takes the accent, as one word of the h1 does. Two tinted words on a page, one at the top and one at the bottom, is a pattern. A third would be a habit.
7. A 2px rule at the top of the footer runs indigo to periwinkle to amber, the one place all three kind tints sit together without either claiming to be about its own kind.
8. The nav marks the section you are reading with a 2px accent underline, which survives forced-colors mode where a colour shift does not.

Those numbers went up once the page was looked at rather than reasoned about. The first set, 6 to 10 per cent, could not be seen at all at either width, and a tint nobody can see is not restraint, it is an omission. Measure colour decisions in a browser, not in a stylesheet.

That is five colours present on the page against a near-monochrome ground, all of them from the app's palette, none of them decorating anything.

Static still has no tint of its own. The app is the authority: `WallpaperType.tint` returns tertiary for Static, and `GalleryCardView` tints only the icon, never the label.

Every token measured against `#16161a`, so nobody re-argues it: text 14.78:1, secondary 6.81:1, tertiary 3.59:1, accent 3.57:1, appearance 5.31:1, dynamic 8.84:1, success 8.13:1.

Two rules fall straight out of that table. Accent may fill a button, ring a focus state, or tint one heading word at 24px or bold 19px and up, because 3.57:1 clears the 3:1 bar for non-text UI and large text; it may never be a sentence at body size. Inline links are `.cd-inline-link`: `text-cd-text-secondary` with an underline in `currentColor`, hovering to `text-cd-text`. The underline must be `currentColor` at rest, not a hairline token. An inline link sits in body copy of the same colour, so the underline is carrying the entire distinction, and a `#3a3a44` underline measures 1.61:1 against the background, which is not a distinction anyone can see. In `currentColor` it is 6.81:1, as visible as the text it belongs to. Colouring the link instead does not work here: `cd-text` against surrounding secondary copy is 2.17:1 and the accent is 1.91:1, both under the 3:1 that colour needs when it is the distinguisher, so the underline is the affordance and it has to be legible.

And tertiary is retired as a text colour. At 3.59:1 it fails the 4.5:1 floor for normal text, which means captions, credits, `dt` labels and card meta all take secondary instead. The app uses tertiary freely and we are diverging from it deliberately: a desktop app and a web page are not held to the same bar. Hierarchy between body and meta comes from size and weight, which is the more editorial answer anyway. Tertiary survives only as a hairline or icon colour where nothing has to be read.

Both kind tints clear AA for normal text, so amber and periwinkle are safe wherever their own kind is the subject.

## Icons

The app draws its icons from Phosphor, so the site draws the same set at the same regular weight and the two speak one icon language. Write `<!--@icon name class="..."-->` and the build inlines the real SVG from the package source: about 8KB of markup for the glyphs actually used, against 144KB of woff2 plus a 76KB stylesheet for the 1,512 that are not. An unknown name fails the build. Every icon is `aria-hidden` and sits beside a real text label, never alone as the only name for a thing.

An icon earns its place in exactly two situations, and the list is closed. It marks an affordance, something a person touches, where the glyph does work the word alone does not. Or it names one of the three wallpaper kinds, which the types tablist marks with the same glyph the app uses for the same thing.

- The three kinds: image for Static, circle-half for Light and Dark, clock-clockwise for Dynamic, always in that kind's tint.
- The editor rig's floating control bar, as the app shows it: magnifying-glass-plus, arrows-out, flip-horizontal.
- Affordances: download-simple on the download buttons, github-logo on the GitHub links, copy swapping to check on the copy button, the menu toggle.

Nowhere else, and never beside an `h2` or an `h3`. An icon next to every heading is its own cliche and it is banned below. If you find yourself reaching for a glyph to fill a space, the space is the problem.

The check on the copy button stays in the button's own text colour. Success green means the applied preset, as it does in the app, and any other use makes it a generic "good" colour rather than a specific meaning.

## Surfaces, borders, shadows

One border weight: `border border-cd-border`. `border-cd-border-strong` on an interactive edge, and on the left edge of a plain `.note`, where 2px of it is the whole of the callout. Radii: `rounded-xl` on cards, `rounded-full` on buttons, `rounded-lg` on a spread thumbnail, 14px on a text page panel and 12px on a `.command` or a `.note`. Screens inside a rig take an 8px radius in viewBox units scaled to match. No other radii.

Shadows only under something that genuinely floats: a rig casts one soft shadow on the desk, cards get none, the sticky nav gets none. No glows, no coloured shadows, no ring stacks. The light ellipse under a rig is light, not a shadow, and a rig gets one of each and no more.

Dividers are `border-t border-cd-border`, full width of the shell. Use them instead of a background change when two blocks belong to the same section.

## Overriding the primitives

The primitives, `.rig` and everything in `rigs.css`, `.cd-card`, `.cd-button*`, `.cd-star`, `.cd-section`, `.cd-shell`, `.cd-code` and `.cd-eyebrow`, live in `@layer components` in `src/styles/style.css`, below `@layer utilities`. A Tailwind utility on the same element therefore wins, which is the point: `hidden md:inline-flex` on a `.cd-button` hides it on a phone, and `rounded-none` on a `.cd-card` takes its corners off. Until December 2026 they were unlayered, and unlayered CSS beats every layer regardless of specificity, so those utilities did nothing at all while sitting in the markup. The nav's Download and Star buttons showed on every phone for that reason and pushed the menu toggle 100px off a 375px screen. Two things stay unlayered on purpose and must not move: the `data-reveal` rules, which an `opacity-*` or `transition-*` utility would otherwise defeat, and the reduced-motion block, which has to beat everything. A section `<style>` block is unlayered too, so a scoped rule still beats a primitive, as the hero's full-bleed corner does. Keep such a rule local until a second section needs it; the moment one does, it moves to `src/styles/style.css` as a shared variant rather than being copied.

A third silent failure lives one level up, in Astro's own scoping. A component's `<style>` block is not the CSS you wrote: Astro rewrites every selector to carry a `[data-astro-cid-…]` attribute and stamps that attribute on the elements the component itself renders. Anything a script creates later carries no such attribute, so a scoped rule never reaches it. The editor bench draws its canvas from state in `src/scripts/bench.ts`, and `.bn-hit { fill: transparent }` sat in the section's scoped block doing nothing at all, which put a solid black rectangle over every display, because an SVG `rect` with no fill defaults to black rather than to nothing. `.bn-outline` and every class on a display row went the same way. Styles for markup that JavaScript builds belong in `<style is:global>`, or in `src/styles/` if a second section ever needs them, and a global block earns its keep by prefixing every selector with the section id. This is also why the rig classes looked right throughout while the bench's own did not: `rigs.css` is global already.

Everything in `Prose.astro` is unlayered too, which is the same trap one level down and it has already been walked into. `<p class="mt-12 border-t border-cd-border pt-8">` at the foot of the privacy page rendered with 1rem of margin, because `.prose-cd > * + *` is unlayered and `mt-12` is not. Inside `.prose-cd`, spacing and typography come from a class in that file, never from a utility. `.see-also` is that paragraph's class.

## Motion

Opacity and small translate only, 150ms to 250ms, `ease-out`. The only looping animations on the page are the photograph crossfades inside the types rigs. Scroll reveal is a fade with a 12px rise, once, never staggered by more than 60ms. No parallax, no scroll-jacking, no counters, no marquees, no hover lift on cards. Nothing in a rig moves except the photograph behind the screens: the hardware is furniture and furniture does not animate. The phone menu is the one place motion follows a tap: the panel drops 8px out of the bar over a dimmed page, its rows follow 30ms apart, and the three bars turn into the cross, which is the only rotation on the site. Under `prefers-reduced-motion` every one of these is absent rather than faster, and new motion goes inside a class the existing rules already reach.

The root carries `touch-action: manipulation`, so two quick taps never zoom the page while pinch-zoom stays. Never add `user-scalable=no` or `maximum-scale` to the viewport tag.

Interactivity is rationed to one idea, and the ration is the point. The slider in the bezels section is the centrepiece. It sets the compensation, and the photograph moves behind frames that stay put, so the ridge steps at 0 and meets at 90. Until December 2026 it widened the frames over a photograph that never moved, which meant the ridge always met and the line telling a reader to drag until it did was untrue. The uncompensated seam stays beside it, so a reader who never touches the slider still sees both.

Everything else is deliberately smaller. The types tabs switch a panel, which is navigation rather than a demonstration. The Dynamic loop starts from the reader's real wall clock, as the app's own hero does, so it opens on the photograph that matches their hour instead of an arbitrary one.

Two things were proposed and ruled out, for the same reason. A second slider for the Dynamic schedule, and filter chips that really filter in the gallery. Both are good ideas in isolation and both steal the bezel slider's moment, because a page with three interactive toys has no centrepiece, only demos. When something new wants to be interactive, the question is not whether it would work; it is whether it is better than the slider, and if it is not, it stays still.

## Focus and responsive

Every interactive element gets `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cd-accent`. Accent is fine here: 3.57:1 clears the 3:1 bar that focus indicators are held to. The earlier ring recipe in this file was wrong twice over, so do not reintroduce it: it hardcoded `ring-offset-cd-bg` on a page where two sections are `bg-cd-canvas` and one is `bg-cd-bg-secondary`, which drew a `#16161a` halo against the wrong background, and it leaned on `ring-offset-*` utilities that are absent from the Tailwind 4 documentation though they still compile here. An outline offset shows whatever is actually behind it, so there is no offset colour left to get wrong.

Two traps go with this, both found the hard way. Converting is a replacement, never an addition: `outline-none` compiles in Tailwind 4 to `outline-style: none` and wins on source order over `outline-2`, so leaving it in place beside the new utilities silently deletes every focus state on the page while the markup still looks correct. And the old ring recipe was not merely ugly, it was broken for keyboard users in Windows forced-colors mode, because `ring-*` renders as a box-shadow and box-shadow is not painted there, so `outline-none` plus a ring left those users with no focus indicator at all. A real outline needs no suppression, which is why the problem cannot recur. Keep `outline-offset-2` everywhere: at 3.6:1 the accent clears the 3:1 focus bar without much room, so the offset is a contrast mechanism and not decoration. Tap targets 44px. Where a control is deliberately compact for a mouse, the footer links and the help page's done button, a `@media (pointer: coarse)` rule gives it 44px under a finger and leaves the desktop look alone. The page must work at 375px with a 20px gutter, which `.cd-section` already gives; nothing may scroll the body sideways. One `<h1>`, landmarks for `nav`, `main`, `footer`, and section headings in document order.

Every rig carries `role="img"` and an `aria-label` describing the setup and the photograph on it, since the `<svg>` replaces what used to be an `<img alt>`. The app screenshots carry an `alt` that says what the window shows, because they are content, not decoration.

## Browser support, checked rather than assumed

Checked in September 2026 against MDN, WebKit release notes and caniuse, not from memory. Safe to use with no fallback: `aspect-ratio`, `color-mix()` (Baseline widely available since May 2023), `:has()`, container queries, nesting and cascade layers, all above 92% globally. `text-wrap: pretty` is fine now, including Safari 26, which improves every line rather than only the last few; keep using it on paragraphs. `text-wrap: balance` only counts the first 6 lines in Chromium and 10 in Firefox, which is exactly why it belongs on headings and nowhere else.

Inline SVG with `clipPath` and `<image>` is universal and needs no guard. `preserveAspectRatio="xMidYMid slice"` on an `<image>` is the SVG spelling of `object-fit: cover` and behaves the same everywhere.

Scroll-driven animations sit near 83% and are not a floor to build on. Our scroll reveal stays in the existing IntersectionObserver in `src/main.js`. If anyone wants a CSS scroll timeline, it goes behind `@supports (animation-timeline: view())` and the page must be complete without it.

That `color-mix()` is safe does not make an accent wash across a whole section a good idea. That ban is aesthetic, not technical. A callout is not a section: `.note-accent` washes an 8 per cent accent behind four lines of text and that is the size this stays.

## What the 2026 trend reports say, and why we are not doing it

Worth knowing what everyone else is shipping: roughly seven in ten app landing pages now default to dark, and the recurring trend stack is bento grids, glassmorphism and liquid glass, 3D device mockups and looping video heroes. Read that as a warning, not a brief. Dark is no longer a differentiator, it is the baseline, which means the dark background buys us nothing on its own and the photographs and the type have to do all of the work. Every item in that trend stack is on the banned list below, and a site that adopts them will look like the other seven in ten.

Drawing the monitors is not the 3D mockup trend and must not become it. A rig is flat, straight on, orthographic, in two or three greys. The moment one tilts, gains a perspective vanishing point, a glass reflection or a rendered photograph of a real desk, it has crossed into the thing we are avoiding.

## Banned

Centred everything, which means a centred eyebrow over a centred h1 over a centred lead over centred buttons. Bento grids. Glassmorphism and liquid glass panels. 3D device mockups, tilted or perspective monitors, and looping video heroes. Three identical icon cards in a row. An icon beside every heading. Purple to pink gradients, or any gradient text. Glassmorphism blobs and blurred colour orbs. "Powerful features", "Everything you need", "Why SpreadPaper". Emoji used as an icon. Testimonials, logos of companies, star ratings, download counts, any number we cannot prove. Fake browser or macOS window chrome drawn in divs. Hero screenshots floating at a 3D angle. Animated gradient borders. "Get started in seconds". Badge pills stacked above the h1. A column of air beside a column of text, which is what this iteration exists to undo.

## Copy

Sentence case headings. No em dashes anywhere, use a comma, a full stop, or a colon. No exclamation marks. Banned words: seamlessly, effortlessly, powerful, revolutionary, unleash, supercharge, simply, just. Say what the app does: one image across every display, a Light and Dark pair, up to 16 images on a schedule, bezel compensation, presets, free and open source, macOS 15 and Apple Silicon. Never invent a feature, a user, or a quote. Never hard-wrap prose in the HTML source; a paragraph is one long line.

The editor section leads on placement rather than on the canvas metaphor: exactly where the wallpaper sits, in step with where the monitors sit. That is the sentence the client wants to read there.
