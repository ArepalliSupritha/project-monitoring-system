# Project Monitoring System

A single-user dashboard for tracking project owners, deadlines and task completion. Open **index.html** in Chrome or Edge. The app runs offline with plain HTML, CSS and JavaScript.

## Quick demonstration

1. Inspect the five fictional projects. Filter by Overdue to find unfinished work past its due date.
2. Choose New project, enter a name, owner and deadline, then add two tasks and save.
3. Open the project by name, check one task and save. Progress becomes 50%. Complete both to reach 100%.
4. Search by owner and export the matching project summaries as CSV.
5. Remove sample projects to discard untouched examples. Saving edits to an example keeps it as a regular project.

## How tracking works

Each project stores its name, owner, local due date and a list of tasks with completion flags. All tasks carry equal weight. The dashboard calculates overall completion across all tasks. Search and filters affect the table and CSV only.

A project with at least one task and all tasks checked is Completed. Other projects become Overdue the day after the deadline. Otherwise, partial completion means In progress and zero completed tasks means Not started.

## Data and limitations

The app uses browser localStorage. Use the same file location and browser profile to keep accessing your data. Clearing browser data, moving the file or closing a private session may make records unavailable. CSV exports contain summaries only. There is no server, login, team synchronization or backup service.

## Files and testing

- index.html contains the interface and responsive styling.
- app.js manages records, status calculations, rendering and export.
- test.cjs runs browser checks in a temporary Chrome profile.
- README.md contains these instructions.

With Node.js, Chrome and Playwright already available, run `node test.cjs` from this directory. If Playwright is outside Node's module search locations, set PLAYWRIGHT_MODULE to its installed module directory for the test process. The application itself needs only a browser.
