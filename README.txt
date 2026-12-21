KEEPTRACK - PHASES 1 TO 4

Project structure:
KeepTrack/
  index.html
  css/style.css
  js/script.js

How to run:
1. Extract the KeepTrack folder.
2. Open the folder in Visual Studio Code.
3. Install the Live Server extension if it is not already installed.
4. Right-click index.html and choose "Open with Live Server".

Features:
- Dashboard and statistics
- Light and dark themes
- Add, edit, delete and complete tasks
- LocalStorage persistence
- Search, status filters, priority filters and sorting
- Upcoming deadlines and overdue indicators
- Monthly calendar and selected-date task list
- Productivity analytics and weekly completion chart

Notes:
- Font Awesome and Google Fonts are loaded from online CDNs.
- Task data is saved in the browser's LocalStorage.
- The weekly chart uses completedAt timestamps. Tasks completed before
  this version may not have a completion timestamp until toggled again.


PHASE 5 - RECURRING TASKS, REMINDERS AND NOTIFICATIONS
- Set a task due date and optional due time.
- Set an optional reminder date/time in the task form.
- Choose daily, weekly or monthly repetition. Completing a recurring task creates its next pending occurrence.
- Click Enable reminders in the top bar and allow browser notifications.
- Keep the KeepTrack page open for scheduled notifications; this browser-only version does not send alerts while the page/browser is closed.
- Reminder and recurrence settings are stored with tasks in localStorage.
