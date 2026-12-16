# Auth screens mockup — implementation lock

**Status:** approved and implemented in `frontend` (login + signup account).  
**Rule for agents:** copy this mockup **as-is**. Do not restyle, reinterpret, or “improve” spacing/colors/type. Match `index.html` + this spec 1:1.

## Goals (from review)

1. No ugly white gutters when the screen “falls away” (full-bleed brand surface).
2. Login: keep structure; fix focus + password parity + edge bleed.
3. Signup: **new** layout (sheet form), not the cramped absolute 3-field stack.
4. All text inputs (including password) share the **same** rest + focus chrome.

## Tokens (locked)

| Token | Value |
| --- | --- |
| Frame | `402 × 887` (phone-shell) |
| Navy | `#060071` |
| Blue | `#4B6DFE` |
| Sky | `#BAD3FF` |
| Gold | `#FFF38C` |
| Input fill | `#FFFFFF` |
| Font | Instrument Sans / `--xek-font` |
| Label | 13px / 600 / navy |
| Input text | 13px / 600 / navy |
| Input height | `48px` |
| Input radius | `29px` |
| Input border rest | `1.5px solid #060071` |
| Input border focus | `2px solid #060071` + `box-shadow: 0 0 0 3px rgba(6,0,113,0.18)` |
| Tab track | navy, height `48px`, radius `30px` |
| CTA | navy fill, white 16px/600, height `44px`, radius `36px` |

**Password must not** use larger font-size, extra bottom padding, or different letter-spacing than email/usuario. Use `type="password"` with the same 13px metrics; placeholder `·······` at 13px.

## Screen A — Login (tweaked current)

- Full-bleed: `.phone-stage` / art background is gold or continuous landscape — **never** bare `#fff` bands above logo or below CTA.
- Keep: logo, montanas, pradera, tab (Iniciar sesión active), Email + Contraseña, Siguiente.
- Change vs live:
  - Extend pradera / gold to bottom safe area.
  - Logo fully inside safe top padding (no crop).
  - Email + password **identical** chrome (focus included).
  - On API/network fail: error stays **inside** the yellow band (already), never blank the shell to white.

## Screen B — Signup (new)

Replace absolute % stacking with:

1. **Hero** (~38%): white/sky + logo + smaller montanas (same assets).
2. **Sheet** (from ~36% to bottom): gold `#FFF38C`, `border-radius: 28px 28px 0 0`, padding `20px 24px 28px`, flex column, gap `14px`.
3. Tab: Registrarte active.
4. Title: `Crea tu cuenta` — 20px / 600 / navy / center.
5. Fields stacked: Usuario → Email → Contraseña (label + input pairs, gap `6px` inside pair, `14px` between pairs).
6. Helper under password: `Mín. 8 caracteres` — 12px / 600 / `#4B6DFE`.
7. CTA full width of sheet content: `Siguiente`.
8. Footer link: `¿Ya tienes cuenta? Inicia sesión` — 13px / 600 / navy; “Inicia sesión” underlined.

Character step (after Siguiente) is **out of scope** for this mockup; keep existing character step until a later pass.

## Focus (mobile web)

- Do **not** rely on browser default focus (Safari/Chrome differ for `type=password`).
- Explicit shared class: `.xek-field:focus` / `:focus-visible` as above.
- `outline: none` only when the custom focus ring is applied.
- iOS: `font-size: 16px` on inputs **only if** needed to stop zoom; if used, apply to **all** fields equally (not password alone). Prefer keeping 13px if the phone-shell already prevents zoom.

## White-screen / AI-down (follow-up, not this mockup)

When chat/AI fails or empties, do not leave `.phone-shell` / `.xek-chat` as raw white. Keep branded empty/error inside the yellow/navy chrome. Track as a separate fix after auth mockup approval.

## Source of truth

- Visual + interactive: `ai/auth-screens-mockup/index.html`
- Concept stills (logo may be imperfect in AI stills — **HTML wins**): `login-concept.jpg`, `signup-concept.jpg`
