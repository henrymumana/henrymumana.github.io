[![Visit Henry Umana’s portfolio, featuring a pixel-art view of Boston across the Charles River at night](banner-preview.jpg)](https://henrymumana.github.io/)

# [henrymumana.github.io](https://henrymumana.github.io/)

I’m Henry Umana, a computer science student at Boston University. My portfolio covers my coursework, the languages I’m learning, and the tools I use.

**Try the skyline.** Hover over the buildings to light up windows, or skim the Charles to send ripples through the reflections. Click or tap anywhere in the opening scene to launch a firework.

## Behind the scenes

I built the site with HTML, CSS, and vanilla JavaScript. It runs on GitHub Pages.

- I drew the [**Back Bay skyline**](boston.js) on an HTML canvas. To make the water ripple, I mirrored the skyline one row of pixels at a time and shifted each row slightly.
- The [**typewriter effect**](portfolio.js) uses `IntersectionObserver` to replay as each section comes into view. With reduced motion enabled, the text appears immediately.
