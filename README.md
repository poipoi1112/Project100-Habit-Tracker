# Project100 Habit Tracker

A minimal, GitHub-style habit tracker that runs entirely in your browser. Add habits, check them off each day, and watch your year fill up with activity. No account, no server, no installation.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The page structure |
| `style.css` | The dark theme, layout, and responsive styles |
| `script.js` | Habit logic, calendar drawing, statistics, and saving |
| `README.md` | This guide |

Keep all four files in the same folder.

## Getting started

1. Open the folder and double-click `index.html`, or drag it into a browser window.
2. Type a habit into the **New habit** box and press Enter or click **Add habit**.
3. Click a day in the calendar, then tick the habits you finished that day.

That's it. Your data is saved automatically.

## How to use it

### Adding habits

Type a name in the input at the top of the **Habits** panel and click **Add habit**. Names are trimmed of extra spaces and can be up to 60 characters. Blank names are ignored.

### Logging a day

1. Click any square in the calendar. The selected square gets an outline, and the panel on the right shows that date.
2. Tick each habit you completed that day. Untick it to undo.
3. The summary under the date shows progress, for example "2 of 4 done".

You can log past days, or days later in the year, by clicking their squares.

### Reading the calendar

Each square is one day. The shade shows how many of your habits you completed that day:

- **Gray:** nothing completed
- **Darkest green to brightest green:** a greater share of your habits completed

A square with a thin white border is today. Hover over any square (or focus it with the keyboard) to see the date and the habits completed.

### Switching years

- Use **←** and **→** next to the year to move between years.
- Click **Today** to jump back to the current year and today's date.

### Statistics

The four cards at the top summarize the year shown:

- **Total completed:** every habit ticked during the year.
- **Current streak:** consecutive days with at least one habit completed, counting back from today. If you haven't logged anything yet today, the streak counts from yesterday, so it doesn't reset early.
- **Longest streak:** the longest run of consecutive active days ever recorded.
- **Completion:** completed habits divided by all possible habit-days so far in the year. Past years count every day; future years show 0%.

### Habit list

Each habit shows how many days you completed it in the year on screen. Click **Delete** to remove a habit.

> **Warning:** deleting a habit also deletes its entire history. You'll be asked to confirm first.

## Keyboard and accessibility

- Calendar squares are buttons, so you can move between them with <kbd>Tab</kbd> and select one with <kbd>Enter</kbd> or <kbd>Space</kbd>.
- Checkboxes, buttons, and the input all have visible focus outlines.
- Motion is turned off for people who have reduced motion enabled in their system settings.

## Where your data lives

Data is stored in your browser's `localStorage` under the key `habitTrackerData`. This means:

- Data stays on your device and is never uploaded anywhere.
- Data is tied to the browser and the location of the file. Opening the same file in a different browser, or on a different computer, starts with an empty tracker.
- Clearing your browser's site data or history erases your habits and completions.

### Backing up

Open the browser's developer console (F12) and run:

```js
copy(localStorage.getItem("habitTrackerData"))
```

Paste the result into a text file and save it. To restore, run the following in the console on the same page, replacing the text with your saved data:

```js
localStorage.setItem("habitTrackerData", 'PASTE_YOUR_SAVED_TEXT_HERE')
```

Then reload the page.

## Customizing

Colors live in one place at the top of `style.css`:

```css
:root {
  --bg-color: #0d1117;
  --card-color: #161b22;
  --accent-color: #238636;
  --level-4: #39d353;
  /* ... */
}
```

Change a value there to restyle the whole tracker. The four `--level-*` variables control the calendar's green shades.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Nothing happens when I click | Make sure `script.js` is in the same folder as `index.html`, and that the browser isn't blocking scripts. |
| The page looks unstyled | Check that `style.css` is in the same folder and that the file name matches exactly. |
| My habits disappeared | The data is saved per browser. Use the same browser and file location you used before, or restore a backup. |
| The calendar scrolls sideways on my phone | This is intentional. The calendar is kept at full size so squares stay readable. |

## Browser support

Any modern browser: Chrome, Edge, Firefox, Safari, and their mobile versions.
