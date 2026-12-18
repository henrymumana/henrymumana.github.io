[![Visit Henry Umana’s portfolio. A sailboat floats on the Charles beneath Boston’s pixel-art skyline at night.](banner-preview.jpg)](https://henrymumana.github.io/)

# [Henry Umana](https://henrymumana.github.io/)

I’m a computer science student at Boston University. I built my portfolio around a nighttime view of Boston’s Back Bay from across the Charles River.

[Courses](https://henrymumana.github.io/#courses) · [Skills and tools](https://henrymumana.github.io/#skills) · [Get in touch](https://henrymumana.github.io/contact.html)

## Explore the skyline

Click a lamp along the Charles. The lights go out in both directions, and their reflections disappear. Click again to bring them back.

- Hover over the crescent moon to see it fill.
- Hover over the CITGO sign to turn it toward you. Move up to the stars to reveal the Big Dipper.
- Skim the water to send ripples toward the sailboat.
- Click elsewhere in the scene to launch a firework.

On a phone, tap the moon, stars, buildings, sign, or water to explore without launching fireworks. Tap an empty patch of sky to set one off. Press **Tab** to reach the keyboard controls for fireworks and lights.

## Behind the scenes

The site runs on GitHub Pages with HTML, CSS, and vanilla JavaScript.

- [`boston.js`](boston.js) draws the city on a canvas and mirrors it into the river one row of pixels at a time.
- [`portfolio.js`](portfolio.js) replays the typing effect as you scroll. With reduced motion enabled, the text appears immediately.
- The [contact form](contact.html) posts directly to FormSubmit, which redirects to the thank-you page after submission. [`contact.js`](contact.js) adds the sender’s name to the subject and copies the draft into the direct email link.
