# Style format

A style is a folder `styles/<id>/` (see `styles/README.md` in the app):

| File | What it holds |
| --- | --- |
| `tokens.json` | Every value a composition reads: palette, type, sizes per ratio, layout, motion, shape, captions, sound, fonts |
| `style.md` | The same rules in words: Palette roles, Type, Layout, Motion, Graphics kit, Captions, Sound, Never |
| `starter/` | What `project_create` copies: `index.html`, `compositions/*.html`, `hyperframes.json` |

Read a style with `style_read(style)` before writing scenes. Follow its **Never**
section exactly.

## Variables

`index.html` declares the project's copy of the tokens as `--mc-*` variables. Scenes
read them in CSS (`var(--mc-accent)`) and in scripts (`getComputedStyle(...)`).
Number variables arrive unitless: write `calc(var(--mc-radius) * 1px)`.

| Group | Variables |
| --- | --- |
| Colour | `mc-bg`, `mc-surface`, `mc-text`, `mc-muted`, `mc-line`, `mc-accent`, `mc-on-accent`, `mc-highlight`, `mc-on-highlight`, `mc-series-1` … `mc-series-6` |
| Type | `mc-font-display`, `mc-font-body`, `mc-weight-display`, `mc-weight-body`, `mc-case`, `mc-tracking` |
| Sizes (px, this ratio) | `mc-size-display`, `mc-size-title`, `mc-size-body`, `mc-size-caption`, `mc-size-figure`, `mc-margin`, `mc-text-max` (% width) |
| Shape | `mc-radius`, `mc-stroke`, `mc-shadow` |
| Motion | `mc-enter`, `mc-exit`, `mc-ease-in`, `mc-ease-out`, `mc-energy`, `mc-stagger`, `mc-shot-len`, `mc-hold` |
| Captions, sound | `mc-captions`, `mc-caption-position`, `mc-caption-style`, `mc-wpm` |

To change the look of one project, edit the `default` of a variable in `index.html`
with `file_edit`. Do not edit scenes to change colours.
