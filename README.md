# Quick Syntax Checker

A lightweight, web-based syntax checker designed for high-school workshop students. It validates short code snippets in **real-time**, offering friendly, immediate feedback for common syntax problems.

## Features
- **Real-time feedback** as students type.
- Supports **JavaScript (real parser)**, **Python (heuristic checks)**, and **Java (heuristic checks)**.
- Accessible UI with labels and `aria-live` results for screen readers.
- Clear, student-friendly error messages.
- Sample snippets and clear code comments for easy teaching.

## Files
- `index.html` — main UI.
- `style.css` — basic styling; accessible and mobile-friendly.
- `script.js` — validation logic and UI wiring.
- `README.md` — this file.

## How to use
1. Open `index.html` in any modern browser (Chrome, Firefox, Edge).
2. Choose a language in the dropdown.
3. Paste or type a snippet into the textarea. Feedback appears below automatically.
4. Use **Load Sample** to populate example code.

## Notes for instructors
- JavaScript uses the browser's parser (`new Function(...)`) for accurate syntax checks.
- Python & Java checks are heuristic: they catch common problems (unbalanced brackets, missing colons in Python, possible missing semicolons in Java), but are **not** full compilers or linters.
- For deeper static analysis or exact error locations for Python/Java, consider integrating server-side tools (e.g., `pyflakes` / `pylint` for Python or `javac` diagnostics for Java). This project intentionally stays client-side for safety and ease of use in workshops.

## Accessibility
- The result area uses `aria-live="polite"` so screen readers announce errors.
- Form controls have labels and a clear visual focus.

## License
MIT — feel free to adapt for your classroom.

## Development notes (for students)
- The code is heavily commented; open `script.js` to see how each heuristic works.
- Want to extend? Add more heuristics, integrate a client-side WASM parser, or connect to a simple server to run real linters.

