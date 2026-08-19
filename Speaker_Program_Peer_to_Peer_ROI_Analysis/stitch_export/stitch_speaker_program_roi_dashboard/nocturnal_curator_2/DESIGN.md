---
name: Nocturnal Curator
colors:
  surface: '#10131a'
  surface-dim: '#10131a'
  surface-bright: '#363940'
  surface-container-lowest: '#0b0e14'
  surface-container-low: '#181c22'
  surface-container: '#0F141A'
  surface-container-high: '#272a31'
  surface-container-highest: '#31353c'
  on-surface: '#e0e2eb'
  on-surface-variant: '#c0c6d5'
  inverse-surface: '#e0e2eb'
  inverse-on-surface: '#2d3037'
  outline: '#8b919f'
  outline-variant: '#414753'
  surface-tint: '#a7c8ff'
  primary: '#a7c8ff'
  on-primary: '#003060'
  primary-container: '#3894ff'
  on-primary-container: '#002c58'
  inverse-primary: '#005eb1'
  secondary: '#bdf4ff'
  on-secondary: '#00363d'
  secondary-container: '#00e3fd'
  on-secondary-container: '#00616d'
  tertiary: '#ebc23e'
  on-tertiary: '#3c2f00'
  tertiary-container: '#cda721'
  on-tertiary-container: '#4e3d00'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d5e3ff'
  primary-fixed-dim: '#a7c8ff'
  on-primary-fixed: '#001c3b'
  on-primary-fixed-variant: '#004787'
  secondary-fixed: '#9cf0ff'
  secondary-fixed-dim: '#00daf3'
  on-secondary-fixed: '#001f24'
  on-secondary-fixed-variant: '#004f58'
  tertiary-fixed: '#ffe087'
  tertiary-fixed-dim: '#ebc23e'
  on-tertiary-fixed: '#241a00'
  on-tertiary-fixed-variant: '#574500'
  background: '#10131a'
  on-background: '#e0e2eb'
  surface-variant: '#31353c'
  surface-base: '#05070A'
  surface-elevated: '#1A2129'
  accent-orange: '#FF7043'
  text-primary: '#FFFFFF'
  text-secondary: '#B0B8C4'
  border-sharp: '#2D343F'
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
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 8px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 64px
  container-max: 1200px
---

## Brand & Style

The design system is an "After-Hours Archive"—a sophisticated, high-contrast environment designed for deep focus and digital curation. It evokes the atmosphere of a private, high-tech library where scholarly rigor meets modern precision.

The style is **High-Contrast Minimalism**. It moves away from "foggy" depth in favor of absolute clarity and structural stability. By utilizing deep blacks and vibrant, luminous accents, the system creates a focused, high-energy workspace that feels premium and authoritative. The emotional response is one of clarity, intellectual power, and meticulous organization.

## Colors

The palette is anchored in **pure nocturnal blacks** to eliminate visual noise and "fogginess."

- **Foundation:** The base surface is a deep, near-black (`#05070A`), providing a stable foundation that allows elements to pop.
- **Accents:** Primary (Blue), Secondary (Teal), and Tertiary (Gold) colors are tuned for high luminosity. These colors should "glow" against the dark background, using high saturation to signify interactivity and hierarchy.
- **Contrast:** Typography is pushed toward pure white (`#FFFFFF`) for maximum legibility. Secondary text uses a crisp, cool grey to maintain hierarchy without losing definition.

## Typography

The typographic system relies on extreme clarity. **Noto Serif** provides editorial authority for headlines, while **Inter** ensures body text is utilitarian and legible against dark pixels. 

To prevent the "halpation" effect (where white text bleeds into black backgrounds), line heights are kept disciplined and letter spacing for small labels is increased. **Public Sans** is utilized for metadata, presented in uppercase with generous tracking to mimic archival cataloging.

## Layout & Spacing

This system utilizes a **fixed-center grid** to anchor content. The layout philosophy is centered on "Information Density with Breathing Room." 

- **Grid:** A 12-column grid on desktop with wide 64px margins creates a focused "stage" for content.
- **Rhythm:** Spacing follows a strict 8px increment. Horizontal rules are replaced by purposeful vertical gaps to maintain a clean, architectural feel.
- **Adaptation:** On mobile, margins shrink to 16px and the layout becomes fluid, ensuring that the high-contrast serif headlines remain the focal point.

## Elevation & Depth

To eliminate the "foggy" appearance, the design system replaces soft shadows and heavy blurs with **Defined Borders** and **Tonal Stepping**.

- **Tonal Layers:** Depth is achieved by stepping the background color slightly lighter as elements move "closer" to the user (e.g., a card is `#0F141A` on a `#05070A` background).
- **Clean Borders:** Instead of shadows, use 1px solid borders (`border-sharp`) to define the edges of containers. 
- **Reduced Opacity:** Translucency is kept to a minimum (95%+) and only used for floating navigation bars to ensure background elements do not muddy the foreground text.

## Shapes

The shape language is **Soft-Geometric**. By using a subtle `0.25rem` (4px) base radius, the system maintains a professional and sharp appearance while avoiding the coldness of perfect 90-degree angles. This "Soft" approach provides just enough modern refinement without compromising the serious, archival nature of the product.

## Components

- **Buttons:** 
  - **Primary:** Solid `primary` color with black text for maximum punch. 
  - **Secondary:** Solid `border-sharp` outline with `primary` colored text.
- **Cards:** Defined by `surface-container` background and a `border-sharp` outline. No shadows are permitted.
- **Inputs:** Deep `surface-base` background with a `border-sharp` outline. On focus, the border changes to the `secondary` color with a 1px solid stroke.
- **Chips & Badges:** Use the `tertiary` gold color with dark text for high-priority status, or a dark-fill with a vibrant accent border for categories.
- **Lists:** Items are separated by 1px horizontal lines (`border-sharp`) rather than just whitespace, ensuring data rows are easily trackable in high-contrast mode.
- **Navigation:** Floating headers use a subtle backdrop blur but maintain a high-opacity background to ensure text remains crisp over shifting content.