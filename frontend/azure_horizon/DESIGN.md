# Design System Document

## 1. Overview & Creative North Star: "The Fluid Concierge"
The "Fluid Concierge" is a design philosophy that rejects the rigid, box-heavy layouts of traditional booking engines. Instead of treating a ticket purchase as a series of forms, this system treats it as a curated journey. 

We achieve a high-end, editorial feel by prioritizing **Negative Space as a Component**. We break the "template" look through intentional asymmetry—such as offset headline placements—and by using tonal depth instead of structural lines. This system is designed to feel "breathable," where the user’s eye is led by typographic scale and soft transitions rather than borders and grids.

---

## 2. Colors & Surface Logic
The palette is rooted in a professional Deep Blue, but its sophistication comes from how we layer neutrals.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders for sectioning content. Boundaries must be defined solely through background color shifts. Use `surface-container-low` (#f0f4f8) to distinguish a new section against the `background` (#f6fafe). If a section needs to feel "tucked in," use `surface-dim` (#d6dade).

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers.
- **Layer 0 (Base):** `surface` (#f6fafe) — The vast canvas.
- **Layer 1 (Sections):** `surface-container-low` (#f0f4f8) — Subtle grouping for large content areas.
- **Layer 2 (Cards/Modules):** `surface-container-lowest` (#ffffff) — Floating elements that need to pop.
- **Layer 3 (Modals/Overlays):** `surface-bright` (#f6fafe) with backdrop blur.

### The "Glass & Gradient" Rule
To avoid a flat "Bootstrap" appearance, use Glassmorphism for floating navigation or ticket previews. Apply `surface-container-lowest` at 70% opacity with a `20px` backdrop-blur. 
- **Signature Texture:** Use a subtle linear gradient (135°) from `primary` (#00236f) to `primary_container` (#1e3a8a) for hero CTAs to add "soul" and dimension.

---

## 3. Typography: Editorial Authority
We use **Inter** as our single typeface, relying on extreme scale variance to create a premium hierarchy.

*   **Display Scale:** Use `display-lg` (3.5rem) for high-impact booking headers. Apply `tracking-tighter` (-0.02em) to give it a "custom-set" editorial look.
*   **Headline Scale:** `headline-md` (1.75rem) should be used for section titles. Ensure generous `16` (5.5rem) spacing above headlines to let the content breathe.
*   **The Utility Duo:** Pair `title-md` (Medium weight) for labels with `body-md` (Regular weight) for input data. This contrast ensures the user never confuses "Instruction" with "Input."

---

## 4. Elevation & Depth
Depth in this system is a result of **Tonal Layering**, not geometry.

### The Layering Principle
Avoid "shadow-heavy" designs. To lift a ticket card, place a `surface-container-lowest` (#ffffff) card on a `surface-container` (#eaeef2) background. The shift in hex code provides enough contrast for the eye to perceive elevation naturally.

### Ambient Shadows
When a floating element (like a Date Picker) is required:
- **Shadow:** 0px 20px 40px rgba(23, 28, 31, 0.06).
- **Logic:** The shadow color is a tinted version of `on_surface`, never pure black. It should feel like an ambient glow, not a dark drop.

### The "Ghost Border" Fallback
If contrast ratios fail for accessibility, use a **Ghost Border**: `outline-variant` (#c5c5d3) at **15% opacity**. It should be felt, not seen.

---

## 5. Components

### Primary Booking Buttons
- **Style:** `surface-tint` (#4059aa) or `secondary` (#9d4300) for high-conversion actions.
- **Rounding:** `xl` (1.5rem) to evoke a friendly, tactile feel.
- **Motion:** On hover, shift background to `on_primary_container` (#90a8ff) and increase elevation via a subtle `1.5` (0.5rem) lift.

### Ticket Cards
- **Construction:** Strictly forbid divider lines. 
- **Separation:** Use a vertical `4` (1.4rem) spacing gap or a `surface-container-high` (#e4e9ed) background for the "stub" portion of the ticket.
- **Corners:** Use `lg` (1rem) for the outer container and `md` (0.75rem) for nested elements.

### Smart Inputs
- **State:** `surface-container-lowest` background with a `2` (0.7rem) internal padding. 
- **Focus:** No heavy borders. On focus, the background transitions to `primary_fixed` (#dce1ff) with a soft `4%` shadow.

### Status Chips
- **Selection:** Use `tertiary_container` (#004b1e) with `on_tertiary_container` (#22c55e) text for "Available" states. 
- **Shape:** `full` (9999px) for a "pill" aesthetic that contrasts against the `xl` card corners.

---

## 6. Do’s and Don’ts

### Do:
*   **Do** use asymmetrical layouts. A flight search result can have the price offset to the top right, breaking the standard "row" alignment.
*   **Do** use the `20` (7rem) spacing token between major content blocks. Whitespace is a luxury signal.
*   **Do** use `secondary_container` (#fd761a) for "Book Now" buttons to create a vibrant focal point.

### Don’t:
*   **Don't** use 100% black text. Always use `on_surface` (#171c1f) for better readability and a softer, high-fidelity feel.
*   **Don't** use dividers (`<hr>`). Use a `0.5` (0.175rem) vertical gap or a tonal background shift instead.
*   **Don't** use "default" Inter. Always adjust line-height to `1.5` for body and `1.1` for headlines to achieve that editorial polish.