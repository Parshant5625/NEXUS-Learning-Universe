# AI Study Assistant

A zero-build personal tutor project that runs locally in the browser.

## Features

- Ask-anything tutor chat with structured explanations
- Notes summarizer with keywords, memory hooks, and study steps
- Auto quiz generator with interactive scoring
- Optional browser voice input and text-to-speech
- Syllabus tracker with confidence scoring and next-step recommendations

## Run it

1. Open a terminal in this folder.
2. Run `python server.py`
3. Visit `http://127.0.0.1:8000`

You can also use `python -m http.server 8000`, but `server.py` adds no-cache headers for easier testing.

## Files

- `index.html` - app layout
- `styles.css` - visual design and responsive styling
- `app.js` - tutor, summary, quiz, syllabus, persistence, and voice logic
- `server.py` - tiny local static server

## Notes

- The app stores summaries, quiz state, and syllabus progress in browser local storage.
- Voice support depends on browser support for Web Speech APIs.
- Everything works locally with no extra packages required.
