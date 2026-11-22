# HyperFrames format, as Motioncut uses it

Checked against HyperFrames 0.9.81.

## Root composition (`index.html`)

```html
<html lang="en" data-composition-variables='[{"id": "mc-bg", "type": "color", "default": "#fbfaf6"}, ...]'>
<head>
  <meta name="viewport" content="width=1920, height=1080" />
  <script src="assets/gsap.min.js"></script>
  <style> html, body { width: 1920px; height: 1080px; overflow: hidden; } </style>
</head>
<body>
  <div id="root" data-composition-id="main" data-start="0" data-duration="24"
       data-width="1920" data-height="1080">
    <div id="intro" data-composition-id="intro" data-composition-src="compositions/intro.html"
         data-variable-values='{"headline": "..."}'
         data-start="0" data-duration="4" data-track-index="1" data-width="1920" data-height="1080"></div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    const DUR = 24;
    tl.set({}, {}, DUR);
    window.__timelines["main"] = tl;
  </script>
</body>
</html>
```

- The root `data-duration` is the video length. Keep it equal to the end of the last
  scene. `block_add` updates it and `const DUR = n;` for you; after hand edits, fix both.
- A scene host's `id`, `data-composition-id` and the scene's timeline key are the same
  scene id.
- `data-variable-values` is JSON inside single quotes. Write `'` as `&#39;`.
- Frame sizes: 16:9 1920x1080, 9:16 1080x1920, 1:1 1080x1080, 4:5 1080x1350.

## Scene file (`compositions/<scene>.html`)

```html
<template>
  <style> #intro-stage { position: absolute; inset: 0; color: var(--mc-text); } </style>
  <div id="root" data-composition-id="intro" data-width="1920" data-height="1080"
       data-composition-variables='[{"id": "headline", "type": "string", "default": "Hi"}]'>
    <div id="intro-stage" class="clip" data-start="0" data-duration="4" data-track-index="0">
      <h1 id="intro-headline" data-var-text="headline">Hi</h1>
    </div>
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      tl.fromTo("#intro-headline", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.6 }, 0.1);
      tl.set({}, {}, 4);
      window.__timelines["intro"] = tl;
    })();
  </script>
</template>
```

- Everything in a `<template>`. Every visible element sits inside a `.clip` with
  `data-start`, `data-duration` and `data-track-index`.
- Prefix every id and class with the scene id, so scenes never clash.
- One paused GSAP timeline per scene, registered in `window.__timelines["<scene id>"]`,
  padded to the scene length with `tl.set({}, {}, DUR)`.
- `data-var-text="<param>"` fills an element's text from the scene's params.
- Animate only with GSAP on the timeline. No `setTimeout`, `requestAnimationFrame`,
  CSS animations or `Math.random()`; the renderer seeks frames, it does not play them.
- Have the title or key image on screen at frame 0 of the video (check flags an empty
  first frame).
