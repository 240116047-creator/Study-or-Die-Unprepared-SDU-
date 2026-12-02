## Project information

- **Student Names:** Kumisbek Zhannur, Tussip Adilya
- **Student IDs:** 240116047, 240116070
- **Course:** PED 379 — Web Programming
- **Section:** 04-P
- **Assignment:** Midterm 2 Project



# AI Instructions for Study or Die Unprepared (SDU)

## Project structure

- Use semantic HTML5 in `index.html`, external CSS in `styles.css`, and vanilla JavaScript in `app.js`.
- Use `server.mjs` for server-side API requests.
- Keep the student names, IDs, course, section, and assignment comments at the top of each source file.
- Put images in `assets/images/` and give every meaningful `<img>` a descriptive `alt` attribute.

## Design and accessibility

- Follow the Canva design and preserve the Home, Planner, My Exams, and Practice navigation.
- Keep the desktop and mobile layouts usable with Flexbox, Grid, and media queries.
- Connect each form label to its input using matching `for` and `id` values.

## Forms and APIs

- Use event listeners and `event.preventDefault()` for custom form validation. Show clear messages for invalid input.
- Use `fetch()`, `async/await`, and `try/catch` for API requests. Show loading, success, empty, and error states where applicable.
- Use Nager.Date for Kazakhstan's public holidays. Exclude holidays and the exam day from study hours. Keep the countdown in calendar days.
- Use Open Trivia DB for computer science quiz questions. Preserve the existing quiz scoring.
- Use Gemini in the Ask AI panel to answer the student's typed follow-up after an incorrect answer. Send the quiz question and both answers as context. Reply in the student's requested language and prevent late replies from appearing under a different question.
- Read `GEMINI_API_KEY` from the server environment. Keep `.env` out of Git and the Moodle ZIP. Never expose the key in browser code, logs, or documentation.

## Making and reviewing changes

- Read the relevant files before editing. Limit changes to the requested task and preserve existing behaviour.
- Use descriptive names and consistent indentation. Explain what changed and how the team can test it.
- Report which checks passed and which still need to be run. Record meaningful AI contributions in `README.md`.