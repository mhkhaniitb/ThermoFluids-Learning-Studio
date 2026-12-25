# Games for Teaching — accessibility development standard

Apply this standard to all current and future teaching games and virtual labs. The aim is for students with colour vision deficiency to receive equivalent scientific information and assessment opportunities, without requiring a separate version of the learning activity.

## Required design rules

- Never encode meaning through hue alone. Pair colour with text, line patterns, marker shapes, hatching, symbols or position. Apply this to apparatus, plots, selected controls, alerts and feedback.
- Prefer blue–orange and neutral palettes inspired by colour-universal-design palettes. Provide a true monochrome option. No colour palette by itself covers every form of colour vision deficiency.
- Use sequential, perceptually ordered maps (e.g. Cividis) for temperature and scalar fields; show a numerically labelled colour bar, units and explicit min/max. Use meaningful labels, isolines or a numerical table alongside the map. Avoid rainbow/Jet as a default.
- Target WCAG 2.2 AA minimum contrast: normal text 4.5:1, large text 3:1, essential graphical elements and control boundaries 3:1 relative to adjacent colours. Verify actual rendered states, including focus and selection.
- Provide numerical alternatives to scientific graphics. Preserve exactly the same information timing and task constraints across themes, especially during assessments. Never reveal model answers early in the alternative representation.
- Support keyboard navigation, visible focus, native controls and semantic accessible names. Do not use colour or sound as the only feedback.
- Retain existing simulation parameters, assessment rules, export schema and progress when changing appearance.

## Release checklist

- [ ] Palette token contrast checks pass (`python tools/check_accessibility.py`).
- [ ] Inspect rendered screens using protanopia, deuteranopia, tritanopia and greyscale simulation.
- [ ] Inspect desktop and mobile layouts; test keyboard-only operation, focus, zoom and screen reader alternatives.
- [ ] Check plot lines/legends, hatching, data tables and feedback without colour cues.
- [ ] Test both explore and challenge workflows; confirm no answer is revealed prematurely.
- [ ] Compare numerical and assessment results against the baseline.
- [ ] Test SCORM in the actual LMS; verify completion, resume and record export.
- [ ] Invite students with colour vision deficiency to test and provide feedback where feasible.

This is a development standard, not a certification of WCAG compliance. Review the fully rendered UI and perform user testing before claiming conformance.

References:
- https://www.w3.org/WAI/WCAG22/Understanding/use-of-color
- https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum
- https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast

## HT-G01 V0.3 implementation

The shared CSS and theme manager provide Accessible Laboratory, Accessible Engineering, High-Contrast Classroom and Monochrome. Core/insulation are differentiated by fill versus hatch; heat flow by arrows; graph series by distinct line styles, letters C/B and circle/square markers; resistance fractions by hatching, text and percentages. Plotted values are available in an expandable table. The full model samples are only disclosed when the existing full-curve condition is met.

Source-level verification: 30 token-pair checks per theme, numerical regression across 480 operating points and four mission optima, syntax checks, theme storage mock, canvas and challenge-gating mock. Full browser simulation, keyboard/screen-reader audit and Moodle integration testing are still pending.

## V0.4 geometry preview
The preview uses live geometric dimensions, explicit tested/proposed thickness labels and a dashed previous outer-radius outline. The pending state is conveyed in text, not hue. Thermal arrows are withheld during an uncommitted trial; all thermal results remain linked to the last tested design.
