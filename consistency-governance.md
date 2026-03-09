# Design Consistency and Governance Guidelines

This document outlines the core principles, design system tokens, and governance rules to maintain aesthetic and structural consistency throughout the WeatherNow Dashboard application.

## 1. Core Principles

-   **Consistency:** Use predefined utility classes and component patterns over ad-hoc styling.
-   **Clarity:** Prioritize readability of weather data with high contrast and legible typography.
-   **Modularity:** Build reusable React components (e.g., metric cards, hourly forecast items) rather than sprawling layouts.

## 2. Design Tokens (Tailwind CSS)

### 2.1 Colors

A strict, limited color palette is enforced. Do not introduce new hex codes outside of this configuration.

*   `primary`: `#2b8cee` (Used for active states, key data accents, and navigation)
*   `background-light`: `#f6f7f8` (Default application background for Light Mode)
*   `background-dark`: `#101922` (Default application background for Dark Mode)
*   `slate-900` to `slate-400`: Used for typography depending on desired emphasis.

### 2.2 Typography

*   **Primary Font:** `Inter` (sans-serif)
*   Ensure the `font-display` class is applied correctly for all main headings and structural elements to maintain the brand aesthetic.
*   **Weights:** Normal (400), Medium (500), SemiBold (600), Bold (700), and Black (900) are explicitly used for establishing hierarchy. 

### 2.3 Layering & Depth

Shadows and blurs generate our visual hierarchy:
*   Use `shadow-2xl` combined with transparent blurred wrappers for the main banner areas.
*   Use `shadow-sm` and `border border-primary/5` to delineate distinct standard cards from the background.

### 2.4 Icons

*   **Icon Library:** Material Symbols Outlined
*   **Usage Pattern:** Include `style={{ fontVariationSettings: "'FILL' 1" }}` for filled variants of icons (e.g., the sun symbol), and default variations for structural indicators.

## 3. Governance Process

Maintaining the design system requires a governed process for any visual changes.

1.  **Component Encapsulation:** Any visual pattern used more than once (e.g., standard data cards, weather icon displays) MUST be extracted into a standalone React component.
2.  **Pull Request (PR) Requirements:** 
    - PRs modifying the `tailwind.config` must include a justification for the new token.
    - No raw CSS overrides are permitted in standard component files. Custom CSS should only be placed in `index.css` (e.g., custom scrollbars).
3.  **Audits:** Periodically ensure components remain compliant with these designated styles and no hardcoded static colors map directly apart from the Tailwind classes.
