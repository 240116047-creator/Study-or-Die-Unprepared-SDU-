## Project information

- **Student Names:** Kumisbek Zhannur, Tussip Adilya
- **Student IDs:** 240116047, 240116070
- **Course:** PED 379 — Web Programming
- **Section:** 04-P
- **Assignment:** Midterm 2 Project




# Study or Die Unprepared (SDU)

Study or Die Unprepared is a web application that helps students plan for exams, account for public holidays in Kazakhstan, and practise with computer science quizzes.

## Features

- **Home** shows the number of planned exams, the countdown to the next exam, and the best quiz score.
- **Planner** lets students choose a subject, enter an exam date, and set daily study hours. It checks that the date is valid and has not passed, and that the hours are a whole number from 1 to 12.
- **My Exams** shows the calendar countdown, public holidays marked as days off, and the total study hours. Study time excludes public holidays and the exam day.
- **Practice** offers multiple-choice computer science questions with a choice of difficulty and question count.
- **Ask AI** lets students ask a follow-up question after an incorrect answer. Gemini uses the quiz question, the selected answer, the correct answer, and the student's own message.
- **Responsive layout** uses Flexbox, CSS Grid, and media queries to adapt to smaller screens.

## How to run locally

1. Install Node.js 20.6 or newer.
2. Open the project folder in VS Code.
3. Create a `.env` file in the same folder as `server.mjs` and add your Gemini API key:

   ```env
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. Start the server from the project folder:

   ```sh
   node --env-file=.env server.mjs
   ```

5. Open the local address shown in the terminal.
6. To test Gemini, start a quiz in **Practice**, choose an incorrect answer, type `Why is my answer wrong?` or `Қазақша түсіндірші`, and select **Ask AI**.

The Node.js server reads the Gemini key from the environment. Keep the `.env` file out of GitHub and the Moodle ZIP archive.

Optional environment variables: `GEMINI_MODEL` (default `gemini-flash-lite-latest`), `PORT` (default `3000`) and `HOST` (default `127.0.0.1`; use `0.0.0.0` on a hosting service).

## Project structure

```text
project-root/
├── index.html        # four views: Home, Planner, My Exams, Practice
├── styles.css        # all styles, Flexbox/Grid, media queries
├── app.js            # routing, form validation, quiz, holidays, Ask AI
├── server.mjs        # static files + /api/holidays + /api/explain-mistake
├── README.md
├── AGENTS.md
└── assets/
    └── images/
        └── logo.jpeg
```

## APIs

| API | Purpose |
| --- | --- |
| Nager.Date | Provides public holidays for Kazakhstan through `GET /api/holidays`. |
| Open Trivia DB | Provides multiple-choice questions from the Computer Science category. |
| Google Gemini API | Answers follow-up questions about incorrect quiz answers through `POST /api/explain-mistake`. |

The frontend uses HTML5, external CSS, and vanilla JavaScript. The Node.js server serves the site and handles requests for holiday data and Gemini explanations.

## Design and project links

- **Canva design:** https://www.canva.com/d/r2zXvEFUeLUUgAC
- **Public GitHub repository:** [Add the repository URL.]
- **Live application:** [Add the deployed URL if available, or remove this line.]

## Team and individual contributions

| Team member | Role and work completed | GitHub commits |
| --- | --- | --- |
| Kumisbek Zhannur | [Add role and actual contributions.] | [Add commit links.] |
| Tussip Adilya | [Add role and actual contributions.] | [Add commit links.] |

## AI assistance disclosure

**ChatGPT** helped interpret the assignment, suggested how the holiday calendar and AI explanations could fit the project, drafted an initial prototype based on the Canva design, prepared Copilot prompts, helped troubleshoot the setup, formatted the CSS, and drafted this README.

**Claude (Anthropic)** helped explain the assignment requirements, suggest and compare project ideas, and plan the exam planner + quiz concept. It created the Dark Focus page designs and built and edited the Canva design (Practice page with the Ask AI panel and API state chips) and proposed the SDU logo. It also reviewed the finished code against the requirements and made these fixes:

- **Layout.** Fixed horizontal overflow on the Planner page (the hidden date-picker input became full width) and on My Exams cards, and made the Planner buttons and mobile navigation fit small screens.
- **Footer.** Replaced the almost invisible "Exam prep hub" footer with the team, course and API credits from the Canva design.
- **Quiz scores.** Best scores are now saved with the number of questions (e.g. 11/12) and compared as percentages, instead of always showing "/10".
- **Ask AI.** Added a custom validation message when the question field is empty, and let Gemini reply in the language the student asks for (not only Kazakh or English).
- **Cleanup.** Removed the unused `/api/quiz` endpoint from `server.mjs`, moved the logo to `assets/images/`, and made the Gemini model, port and host configurable through environment variables.

**GitHub Copilot** helped implement and debug the following features:

- **Ask AI.** Copilot edited `index.html`, `styles.css`, `app.js`, and `server.mjs` to connect the existing panel to Gemini. It restored the text input and made the request include the student's own message. It added loading and error feedback and prevented late responses from appearing under a different quiz question.
- **Gemini troubleshooting.** Copilot traced the HTTP 404 and 503 errors, revised the prompt, and updated the model configuration. It reported successful live responses for `explain` and `қазақша түсіндірші`.
- **Favicon.** Copilot identified an older server process that returned HTTP 404 for the logo. After restarting the server, it verified that `/images/logo.jpeg` returned HTTP 200 with the correct image content type.
- **Holiday-aware planning.** Copilot updated `app.js` and `styles.css` to show holidays, study days, and total study hours on exam cards. It also checked the loading, empty, and error displays.
- **Setup and key handling.** Copilot added `.env` to `.gitignore` and documented how to run the server with the key stored locally.

**Team verification.** We tested the Ask AI feature after an incorrect answer, checked that holiday-aware study details appeared in My Exams, and opened the site in Chrome's mobile preview.