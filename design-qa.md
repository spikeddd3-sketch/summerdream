# Design QA — Summer Whale Invitation

- Source visual truth: `src/assets/whale-summer-invitation.png`
- Background track: `src/assets/heat-waves.mp3`
- Desktop implementation evidence: `qa-invitation-desktop.png`
- Mobile implementation evidence: `qa-invitation-mobile.png`
- Short-landscape evidence: `qa-invitation-landscape.png`
- Success-state evidence: `qa-invitation-success.png`
- Combined source/implementation comparison: `qa-invitation-comparison.png`
- Viewports: desktop `1440 × 900`; mobile `390 × 844`; short landscape `844 × 390`
- States: opening invitation dialog, activity choice, food choice, date/time, review, missing-email-config error, and Korean success preview

## Findings

No actionable P0, P1, or P2 visual findings remain.

- Fonts and typography: the Korean opening and success copy use Gowun Batang with Noto Sans KR fallbacks. The opening question keeps the exact Korean spelling and punctuation, adds a quieter Chinese line beneath it, and wraps without clipping at both target viewports.
- Spacing and layout rhythm: the dialog occupies the lower visual field and keeps the whale, sun, surfboards, flags, and open-water composition legible. Desktop and mobile controls stay within the viewport with practical tap targets.
- Colors and visual tokens: the glass surface stays inside the source image's cobalt/azure palette. The lower-water overlay improves copy contrast without replacing or obscuring the generated artwork.
- Image quality and asset fidelity: the selected generated PNG is used directly as the full-bleed hero. Desktop retains the source composition; mobile prioritizes the whale and bright water surface through a centered cover crop.
- Copy and content: the opening pairs `다른 색깔도 한번 보고 싶어요?` with `想看看不一样的颜色吗？`; its CTA pairs `네, 보고 싶어요` with `是的，想看看`, while the kicker keeps Korean and Chinese side by side. The success state exactly reads `이제부터는 저한테 맡겨 주세요. 만날 날을 정말 기대하고 있을게요.`
- Icons: no icon set is required; every action is expressed as a labeled semantic button.
- Accessibility: the dialog has an accessible name, language attributes are applied to Korean copy and CTA controls, focus is moved to the dialog without a decorative focus ring, focus remains trapped while open and returns to `다시 보기` after close, errors use live alerts, and reduced-motion preferences disable movement.
- Audio: the supplied track loads without a media error (`238.805s`, ready state `4`), uses `autoplay`, `loop`, and `preload=auto`, and exposes a keyboard-accessible `MUSIC ON / OFF` control inside the active dialog or beside the reopen control.

## Full-view comparison evidence

`qa-invitation-comparison.png` places the normalized source image and the desktop implementation in one comparison image. Subject scale, whale placement, sunlight direction, surfboards, flags, color temperature, and water texture remain consistent. The dialog is an intentional product layer placed in the source image's lower open-water region.

## Focused region comparison evidence

- `qa-invitation-mobile.png` verifies Korean line wrapping, dialog padding, close control, primary CTA size, and the mobile crop.
- `qa-invitation-landscape.png` verifies that the dialog stays inside an `844 × 390` viewport and becomes internally scrollable when later steps need more height.
- `qa-invitation-success.png` verifies the exact Korean success copy, readable line breaks, and the reset control at `390 × 844`.

## Comparison history

1. Initial desktop/mobile capture found a P2 polish issue: programmatic focus produced a large visible focus frame around the close or primary button before keyboard interaction.
2. The dialog itself now receives initial focus with `tabIndex=-1`; keyboard focus indicators remain available for subsequent navigation.
3. Post-fix evidence in `qa-invitation-desktop.png` and `qa-invitation-mobile.png` confirms the opening is visually clean with no unintended focus frame.
4. Independent review found a P1 short-viewport crop risk, a P1 submit/navigation race, and P2 issues in the Formspree subject field, close-focus restoration, and Korean CTA language metadata.
5. The dialog layer is now viewport-fixed with no minimum shell height, submit-time navigation is disabled, Formspree uses the documented `subject` field, close returns focus to the reopen control, and the Korean CTA has `lang=ko`.
6. Post-fix evidence at `844 × 390` confirms the dialog stays within the viewport; later content scrolls inside the dialog. Browser checks also confirm focus returns to `다시 보기` and the next selectable time aligns to a 15-minute interval.

## Primary interactions tested

- Korean opening CTA → activity choice.
- `喝一杯` → date/time → review summary.
- `出去找点乐子` → `日料` → date/time → review summary.
- Empty/invalid time validation retains the current step.
- Missing `VITE_FORMSPREE_FORM_ID` shows an error without losing the visitor's choices.
- Korean success state was rendered through the development-only `?preview=success` QA route.
- Background music immediately requests playback and retries on the visitor's first pointer or keyboard interaction when audible autoplay is blocked by browser policy. The in-app automated browser intentionally keeps audible media paused, so audible output itself requires a normal user browser session to confirm.
- Browser console: no warning or error entries.
- Production build: passed with Vite 6.4.2.

## External integration note

Real Formspree delivery and inbox receipt cannot be tested until a verified Formspree form ID is supplied. The submission adapter and its error state are implemented; this external configuration gap does not change the visual QA result.

## Follow-up polish

- Optional P3: once a public URL is requested, test the hero crop on the exact phone used by the recipient.

final result: passed
