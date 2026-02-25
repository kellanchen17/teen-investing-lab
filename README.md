# Teen Investing Lab

Teen-focused investing course in plain HTML/CSS/JS with branched learning paths.

## New flow

1. `index.html` -> real placement quiz (topic questions, not self-rating)
2. `levels.html` -> ordered branch path generated from quiz results
3. `courses.html` -> module hub with path-based locking
4. `course-*.html` -> one full module per page
5. `courses.html` -> simulator URL settings + completion handoff

## Completion rules per module

- Must finish all reading checks
- Must pass scenario interaction
- Must unlock and pass final module quiz with 90%+
- Then can click "Mark Module Complete"

## Theme

- Sidebar + card dashboard layout inspired by the simulator UI
- Light neutral palette with teal/green/red market accents

## Simulator handoff

- Open `courses.html`
- In **Simulator Link**, paste your investing simulator URL/path
  - Example relative path: `../PaperPulse/index.html`
  - Example absolute URL: `https://...`
- After course completion, students can launch simulator practice from:
  - completion cards on `levels.html` and `courses.html`
  - module completion pages (`course-*.html`)

## Files

- `index.html` placement quiz
- `levels.html` branch path
- `courses.html` module hub
- `course-stock-basics.html`
- `course-risk-return.html`
- `course-pe.html`
- `course-roe.html`
- `course-revenue-growth.html`
- `course-free-cash-flow.html`
- `course-dcf.html`
- `glossary.html`
- `styles.css`
- `script.js`

## Notes

Progress and path state are stored in browser localStorage.
