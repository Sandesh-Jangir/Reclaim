# Reclaim — Design System

> "Reclaim your voice." Reclaim is a Twitter-like social app. The design is fast,
> calm and confident: a deep **Reclaim Violet** brand on clean neutral surfaces,
> generous whitespace, pill-shaped controls and soft elevation.

All design decisions are implemented in two files (the frontend builds strictly on
top of them):

- `apps/web/tailwind.config.ts` — Tailwind theme (colors, type, radius, shadows, motion)
- `apps/web/app/globals.css` — CSS variables (`:root` / `.dark`) + base styles + component classes

---

## 1. Brand

- **Name / wordmark:** `Reclaim` — set in the sans stack, bold, with the logo mark in brand violet.
- **Brand color — "Reclaim Violet"** (identical in light and dark themes — it *is* the identity):

| Scale | Hex       | Use                    |
| ----- | --------- | ---------------------- |
| 50    | `#F4F2FF` | chips, subtle tints    |
| 100   | `#EBE7FF` | hover tints            |
| 200   | `#D9D0FF` |                    |
| 300   | `#BFA9FF` |                    |
| 400   | `#A17CFF` | dark-theme links/icons |
| 500   | `#844DFF` | hover (primary)        |
| 600   | `#7226F5` | **primary** buttons, active nav, links |
| 700   | `#611BD9` | pressed/active         |
| 800   | `#5018B0` |                    |
| 900   | `#421890` |                    |
| 950   | `#280A5C` | dark-theme chip bg     |

Brand contrast (text on brand): `#FFFFFF` (`--brand-contrast`).

## 2. Color system (semantic tokens)

Tokens are CSS variables holding `R G B` triplets, so Tailwind opacity modifiers work
(`bg-brand-600/20`). Light = `:root`, dark = `.dark` on `<html>`.

| Token (CSS var → Tailwind) | Light | Dark |
| --- | --- | --- |
| `--background` → `bg-background` | `#FFFFFF` | `#0E0B1A` |
| `--foreground` → `text-foreground` | `#1A1A28` | `#F0EEFA` |
| `--card` / `--card-foreground` → `bg-card`, `text-card-foreground` | `#FFFFFF` / `#1A1A28` | `#18142A` / `#F0EEFA` |
| `--muted` / `--muted-foreground` → `bg-muted`, `text-muted-foreground` | `#F6F5FB` / `#676080` | `#221D38` / `#A59EC2` |
| `--border` → `border-border` (also default `border-*`) | `#E9E7F3` | `#302C4C` |
| `--ring` → `ring-ring` | `#7226F5` | `#A17CFF` |
| `--destructive` / `--destructive-foreground` | `#E11D48` / `#FFFFFF` | `#FB7185` / `#28070F` |

Dark mode: `darkMode: "class"` in Tailwind; toggle adds/removes `.dark` on `<html>`,
persisted in `localStorage("reclaim-theme")`, initialized from `prefers-color-scheme`
via an inline script in `app/layout.tsx` (no FOUC). `color-scheme` is set per theme.

## 3. Typography

System font stack only (no webfont downloads):
`ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif`
(+ emoji fonts). Mono: `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.

Scale: xs `12/16` · sm `14/20` · base `16/24` · lg `18/28` · xl `20/28` · 2xl `24/32` · 3xl `30/36` · 4xl `36/40`.
Body: `font-sans antialiased`, `text-rendering: optimizeLegibility`, font-feature-settings `cv02 cv03 cv04 cv11`.

## 4. Spacing, radius, elevation, z-index

- Radius: sm `6px` · DEFAULT `8px` · md `10px` · lg `12px` · xl `16px` · 2xl `20px` · 3xl `28px` · full pill.
- Shadows: `shadow-soft` (1px hairline), `shadow-card` (elevated surface), `shadow-pop` (modals/popovers).
- Z: base 0 · raised 10 · sticky 20 · overlay 30 · modal 40 · popover 50 · toast 60 · tooltip 70.
- Layout widths: `max-w-shell` = 1216px (3-column shell), `max-w-feed` = 600px (main column).

## 5. Motion

Easings: `ease-out-expo` `cubic-bezier(0.22,1,0.36,1)` · `ease-back-out` `cubic-bezier(0.34,1.56,0.64,1)`.

Animations (Tailwind `animate-*`):

| Name | Duration | Use |
| --- | --- | --- |
| `fade-in` | 150ms ease-out | page/section entrances, toasts |
| `slide-up` | 200ms out-expo | cards, dropdowns, sheets entering from below |
| `slide-down` | 200ms out-expo | headers, menus entering from above |
| `pop` | 180ms back-out | modals, composer popover (scale 0.92→1) |
| `shimmer` | 1.6s linear infinite | `.skeleton` loading placeholders |
| `heart-burst` | 350ms | like button when liking (scale 1→1.45→0.9→1) |

`prefers-reduced-motion: reduce` disables all animation/transition globally (already in base layer).

## 6. Layout

- **Desktop (≥1024px):** `.container-shell` centered grid of 3 columns — left sidebar (sticky, ~240px), main feed (`max-w-feed`, bordered column), right rail (~320px, hidden below `lg`). Sticky top bars with `backdrop-blur` + translucent `bg-background/80`.
- **Mobile (<768px):** single column, fixed bottom nav (icon bar), top bar with page title; sidebar hidden.
- Feed column has left/right `border-border` dividers on desktop; posts separated by `border-b border-border`, hover `bg-muted/50`.

## 7. Component reference (classes from `globals.css`)

| Class | Syntax / variants | Notes |
| --- | --- | --- |
| `.container-shell` | — | centered shell, `max-w-shell`, px-4 sm:px-6 |
| `.card` | — | `rounded-2xl border bg-card shadow-card` |
| `.btn` | + `.btn-primary` `.btn-ghost` `.btn-danger` `.btn-danger-ghost` `.btn-sm` `.btn-lg` | pill buttons, h-10 base, focus ring |
| `.icon-btn` | — | 40px round icon button; **always pair with `aria-label`** |
| `.input` | + `.input-error` | rounded-xl field, focus ring; textarea same class |
| `.skeleton` | — | shimmer placeholder (`animate-shimmer bg-muted rounded-md`) |
| `.link-underline` | — | brand-colored inline link |
| `.chip` | — | hashtag/topic pill (`bg-brand-50 text-brand-700`, dark inverse) |
| `.nav-link` | + `.nav-link-active` | sidebar/bottom-nav item, rounded-full, text-lg |

### App-component blueprints (built from the classes above + utilities)

- **Sidebar (desktop):** logo wordmark (brand violet, bold, text-2xl) top; nav items `.nav-link` with icon + label — Home `/`, Explore `/explore`, Search `/search`, Profile `/<me>`; active gets `.nav-link-active`; bottom: theme toggle + user chip (avatar + @username) linking to profile, logout icon-button. Primary CTA `.btn .btn-primary .btn-lg w-full` "Post" → `/` composer focus.
- **BottomNav (mobile):** fixed bottom bar, 4 icon `.icon-btn`s (home, compass, search, user) with active state, `border-t bg-background/90 backdrop-blur`.
- **TopBar:** sticky top, `backdrop-blur bg-background/80 border-b`, page title + optional back button.
- **PostCard:** row: Avatar (md) | column: header (displayName bold, @username + · + timeAgo in `text-muted-foreground text-sm`), RichText content (`whitespace-pre-wrap break-words`), action row of 4 icon+count buttons (`text-muted-foreground hover:text-brand-600` etc.): reply (message-circle → `/post/[id]`), repost (repeat, green/brand when active), like (heart, filled `text-destructive` + `animate-heart-burst` when active), share (copies URL, toast). Delete: own posts get a more/trash `.icon-btn` (danger). Repost entries show a **RepostBanner** above: repeat icon + "{name} reposted" in `text-muted-foreground text-sm`, linking to the reposter's profile.
- **Composer:** `.card` p-4; row Avatar + textarea `.input border-0 ring-0 focus-visible:ring-0 bg-transparent` auto-growing, placeholder "What's happening?" (Reclaim flavor: "What are you reclaiming today?"); footer: hashtag hint, char counter (e.g. `text-sm text-muted-foreground`, turns `text-destructive` when >260, shows remaining), `.btn .btn-primary .btn-sm` "Post" disabled when empty or >280.
- **Avatar:** sizes sm 32 / md 40 / lg 48 / xl 96; `rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-200 font-semibold` with initials fallback; `img` when `avatarUrl` set.
- **FollowButton:** `.btn .btn-primary .btn-sm` "Follow" ↔ `.btn .btn-ghost .btn-sm` "Following" (hover → danger "Unfollow"); on own profile hidden.
- **Profile header (`/[username]`):** cover strip `h-32 bg-gradient-to-r from-brand-700 via-brand-600 to-brand-400`; Avatar xl overlapping `-mt-12 border-4 border-background`; displayName xl bold, @username muted; bio; joined "Month Year" + counts "X Following · Y Followers"; FollowButton right.
- **TrendingList (right rail):** `.card` p-4, title "Trending" with flame icon; rows: `#tag` (chip-style link to `/hashtag/[tag]`) + "N posts" muted; links to `/explore` "Show more".
- **SearchBar:** `.input rounded-full pl-10` with search icon absolute; submits to `/search?q=`.
- **AuthCard (`/login`, `/signup`):** centered `.card max-w-md p-8`, logo, title, `.input` fields with labels + error text (`text-destructive text-sm`), submit `.btn .btn-primary w-full`, switch link `.link-underline`, server error banner.
- **EmptyState:** centered icon + title + muted description + optional CTA.
- **PostSkeleton:** `.skeleton` rows mimicking PostCard (avatar circle, two lines, action row).
- **Toast:** fixed bottom center, `.card px-4 py-3 shadow-pop animate-slide-up`, auto-dismiss 2.5s.
- **Modal/Sheet:** overlay `fixed inset-0 bg-black/50 z-overlay animate-fade-in`; panel `z-modal .card p-6 max-w-lg mx-auto mt-24 animate-pop`.

## 8. Iconography

Inline SVG React components only (no icon package). Rules: `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `strokeWidth={1.75}`, `strokeLinecap/Linejoin="round"`, sized via `className` (w-5 h-5 default, w-6 h-6 in nav).

Required set (feather-style paths): `logo`, `home`, `compass`, `search`, `bell`, `mail`, `bookmark`, `user`, `penSquare`, `heart`, `repeat`, `messageCircle`, `share`, `moreHorizontal`, `trash`, `settings`, `logOut`, `plus`, `check`, `x`, `flame`, `sun`, `moon`, `arrowLeft`.

## 9. Accessibility

- `:focus-visible` → 2px `ring` outline + offset (global, WCAG 2.4.7).
- Contrast: foreground/background pairs exceed WCAG AA (4.5:1) in both themes; brand-600 on white ≈ 5.9:1.
- Every `.icon-btn` has an `aria-label`; nav uses `<nav aria-label="Primary">`; posts use `<article>`; icon-only counts include `aria-label="N likes"` etc. or visually-hidden text.
- Keyboard: all actions are real `<button>`/`<a>`; modals trap focus and close on Esc; skip-to-content link to `#main`.
- Reduced motion respected globally; `color-scheme` set per theme for form controls/scrollbars.

## 10. Dark mode toggle

`.dark` class on `<html>`. Toggle button (sun/moon) in sidebar/bottom-nav. Persist
`localStorage["reclaim-theme"]` ∈ `light|dark`; on first visit use
`matchMedia("(prefers-color-scheme: dark)")`. Inline init script in `app/layout.tsx`
runs before hydration to avoid flash.
