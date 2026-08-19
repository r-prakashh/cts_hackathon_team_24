---
name: Nocturnal Curator
colors:
  surface: '#0f141a'
  surface-dim: '#0f141a'
  surface-bright: '#252E38'
  surface-container-lowest: '#0a0f14'
  surface-container-low: '#171c22'
  surface-container: '#1A2129'
  surface-container-high: '#252a31'
  surface-container-highest: '#30353c'
  on-surface: '#dee3eb'
  on-surface-variant: '#c1c7d3'
  inverse-surface: '#dee3eb'
  inverse-on-surface: '#2c3137'
  outline: '#8b919d'
  outline-variant: '#414751'
  surface-tint: '#a4c9ff'
  primary: '#a4c9ff'
  on-primary: '#00315d'
  primary-container: '#4d93e5'
  on-primary-container: '#002a51'
  inverse-primary: '#0060ac'
  secondary: '#45d8ed'
  on-secondary: '#00363d'
  secondary-container: '#00bacd'
  on-secondary-container: '#00444d'
  tertiary: '#e9c349'
  on-tertiary: '#3c2f00'
  tertiary-container: '#cca72f'
  on-tertiary-container: '#4e3d00'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d4e3ff'
  primary-fixed-dim: '#a4c9ff'
  on-primary-fixed: '#001c39'
  on-primary-fixed-variant: '#004883'
  secondary-fixed: '#98f0ff'
  secondary-fixed-dim: '#45d8ed'
  on-secondary-fixed: '#001f24'
  on-secondary-fixed-variant: '#004f58'
  tertiary-fixed: '#ffe088'
  tertiary-fixed-dim: '#e9c349'
  on-tertiary-fixed: '#241a00'
  on-tertiary-fixed-variant: '#574500'
  background: '#0f141a'
  on-background: '#dee3eb'
  surface-variant: '#30353c'
  surface-base: '#0F141A'
  accent-teal: '#26C6DA'
  accent-orange: '#FF8A65'
  archival-gold: '#D4AF37'
typography:
  display-lg:
    fontFamily: Noto Serif
    fontSize: 56px
    fontWeight: '700'
    lineHeight: 64px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Noto Serif
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Noto Serif
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 32px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 28px
  label-md:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.08em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 64px
---

## Brand & Style
The design system evolves into an "After-Hours Archive" aesthetic—a sophisticated, dark-mode environment for deep research and digital curation. It maintains its high-end editorial authority by shifting from the bright paper of a morning broadsheet to the hushed, premium atmosphere of a private moonlit library.

The style is **Editorial Minimalism** with **Glassmorphic** accents. It prioritizes legibility and atmospheric depth, using subtle tonal shifts instead of harsh lines. The emotional response is one of calm focus, intellectual rigor, and premium exclusivity.

## Colors
The palette abandons pure black for a **deep navy-grey base** (`#0F141A`), providing a softer contrast for long-form reading. 

- **Primary:** A luminous, desaturated blue that vibrates against the dark background without causing eye strain.
- **Surface Tiers:** Hierarchy is established through incremental lightness. The base layer is the darkest, with interactive or elevated containers becoming progressively lighter (`#1A2129`, `#252E38`).
- **Accents:** Vibrant teals and oranges from the original system are shifted to their "luminous" equivalents—retaining their hue but adjusted for dark-surface luminosity.
- **Tertiary:** The "Archival Gold" is preserved as a signature highlight color for metadata, badges, and scholarly notations.

## Typography
The typographic hierarchy remains the core of the editorial experience. 

- **Noto Serif** handles the narrative weight, used for headlines and long-form introductions. It should be set with generous leading to ensure the dark background doesn't "swallow" the letterforms.
- **Inter** provides high-functionality for body text and dense data, ensuring maximum readability at smaller scales.
- **Public Sans** is reserved for the "Archival Metadata"—labels, tags, and small utility text. These should frequently use increased letter-spacing and uppercase styling to mimic the feel of cataloged artifacts.

## Layout & Spacing
This design system uses a **fixed-center grid** for desktop reading to maintain focus, transitioning to a fluid layout for mobile. 

The rhythm is based on an 8px square grid. Whitespace is used as a functional separator in place of lines. Margins are intentionally wide on desktop (64px+) to create a "gallery" feel for the content. On mobile, the grid collapses to 4 columns with 16px margins, ensuring the serif type remains the protagonist of the layout.

## Elevation & Depth
In this dark mode iteration, depth is conveyed through **chromatic layering** and **glassmorphism** rather than traditional shadows.

1. **Tonal Layers:** Objects closer to the user are lighter in value. A "Surface-Bright" card sits on a "Surface-Base" background.
2. **Backdrop Blurs:** Floating navigation and toolbars use 85% opacity surfaces with a 24px backdrop blur. This allows the colors of the content below to bleed through subtly, maintaining the "Digital Curator" vibe.
3. **Ghost Outlines:** Where absolute separation is required, use a 1px border with 10% opacity white, creating a subtle "rim light" effect rather than a hard boundary.

## Shapes
A "Rounded" philosophy is applied to soften the intellectual rigor of the typography. All primary containers and buttons use a 0.5rem (8px) base radius. Large editorial cards or hero sections may scale up to 1rem (16px) to emphasize the premium, modern feel. Sharp 90-degree corners are strictly prohibited to maintain the approachable, scholarly aesthetic.

## Components
- **Buttons:** 
  - **Primary:** Linear gradient from `primary` to `secondary` with white text. 
  - **Secondary:** Transparent fill with a `ghost border` and primary-colored text. 
  - **Tertiary:** Text-only with an underline that appears on hover.
- **Cards:** No borders. Differentiation is achieved via a subtle shift from `surface-base` to `surface-container`.
- **Inputs:** `surface-bright` background with a subtle inner glow. Focus state triggers a primary-colored glow (4px spread, 20% opacity).
- **Badges:** Use `tertiary` (Archival Gold) background with dark text to denote "Featured" or "Verified" scholarly content.
- **Lists:** Separated by generous vertical padding (24px+) instead of horizontal rules.