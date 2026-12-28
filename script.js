const STORAGE_KEY = "habitTrackerData";
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

let habits = [];
let completions = {};
let displayedYear = new Date().getFullYear();
let selectedDateKey = formatDateKey(new Date());

const currentYearLabel = document.getElementById("current-year");
const prevYearButton = document.getElementById("prev-year-button");
const nextYearButton = document.getElementById("next-year-button");
const todayButton = document.getElementById("today-button");

const totalCompletedText = document.getElementById("total-completed");
const currentStreakText = document.getElementById("current-streak");
const longestStreakText = document.getElementById("longest-streak");
const completionPercentText = document.getElementById("completion-percent");

const monthLabelsRow = document.getElementById("month-labels");
const calendarGrid = document.getElementById("calendar-grid");

const addHabitForm = document.getElementById("add-habit-form");
const newHabitInput = document.getElementById("new-habit-input");
const habitList = document.getElementById("habit-list");

const selectedDateTitle = document.getElementById("selected-date-title");
const daySummary = document.getElementById("day-summary");
const dayChecklistItems = document.getElementById("day-checklist-items");

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ habits: habits, completions: completions }));
}

function loadData() {
    const savedText = localStorage.getItem(STORAGE_KEY);
    if (savedText === null) {
        return;
    }

    try {
        const savedData = JSON.parse(savedText);
        habits = Array.isArray(savedData.habits) ? savedData.habits : [];
        completions = savedData.completions && typeof savedData.completions === "object" ? savedData.completions : {};
    } catch (error) {
        habits = [];
        completions = {};
    }
}

function formatDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
}

function parseDateKey(dateKey) {
    const parts = dateKey.split("-");
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

function formatLongDate(dateKey) {
    return parseDateKey(dateKey).toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });
}

function addDays(date, amount) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

function getDaysInYear(year) {
    return new Date(year, 1, 29).getMonth() === 1 ? 366 : 365;
}

function getCompletedHabitIds(dateKey) {
    return completions[dateKey] || [];
}

function isHabitDone(dateKey, habitId) {
    return getCompletedHabitIds(dateKey).includes(habitId);
}

function hasActivity(dateKey) {
    return getCompletedHabitIds(dateKey).length > 0;
}

function countHabitDaysInYear(habitId) {
    const yearPrefix = displayedYear + "-";
    return Object.keys(completions).filter(function (dateKey) {
        return dateKey.startsWith(yearPrefix) && completions[dateKey].includes(habitId);
    }).length;
}

function toggleHabitForDate(dateKey, habitId) {
    let doneIds = getCompletedHabitIds(dateKey);

    if (doneIds.includes(habitId)) {
        doneIds = doneIds.filter(function (id) {
            return id !== habitId;
        });
    } else {
        doneIds = doneIds.concat(habitId);
    }

    if (doneIds.length === 0) {
        delete completions[dateKey];
    } else {
        completions[dateKey] = doneIds;
    }

    saveData();
    renderAll();
}

function getActivityLevel(dateKey) {
    const doneCount = getCompletedHabitIds(dateKey).length;

    if (doneCount === 0 || habits.length === 0) {
        return 0;
    }

    const fractionDone = doneCount / habits.length;

    if (fractionDone <= 0.25) {
        return 1;
    }
    if (fractionDone <= 0.5) {
        return 2;
    }
    if (fractionDone <= 0.75) {
        return 3;
    }
    return 4;
}

function makeTooltipText(dateKey) {
    const dateText = formatLongDate(dateKey);
    const doneNames = habits
        .filter(function (habit) {
            return isHabitDone(dateKey, habit.id);
        })
        .map(function (habit) {
            return habit.name;
        });

    if (doneNames.length === 0) {
        return dateText + ": nothing completed";
    }
    return dateText + ": " + doneNames.join(", ");
}

function renderCalendar() {
    calendarGrid.innerHTML = "";
    monthLabelsRow.innerHTML = "";

    const daysInYear = getDaysInYear(displayedYear);
    const firstDayOfYear = new Date(displayedYear, 0, 1);
    const emptyCellsAtStart = (firstDayOfYear.getDay() + 6) % 7;

    const columnCount = Math.ceil((emptyCellsAtStart + daysInYear) / 7);
    calendarGrid.style.gridTemplateColumns = "repeat(" + columnCount + ", 12px)";
    monthLabelsRow.style.gridTemplateColumns = "repeat(" + columnCount + ", 12px)";

    for (let i = 0; i < emptyCellsAtStart; i++) {
        const placeholder = document.createElement("div");
        placeholder.className = "day-square empty";
        calendarGrid.appendChild(placeholder);
    }

    let lastLabelColumn = -10;

    for (let dayIndex = 0; dayIndex < daysInYear; dayIndex++) {
        const date = new Date(displayedYear, 0, 1 + dayIndex);
        const columnIndex = Math.floor((emptyCellsAtStart + dayIndex) / 7);

        if (date.getDate() === 1 && columnIndex - lastLabelColumn >= 3) {
            addMonthLabel(date, columnIndex);
            lastLabelColumn = columnIndex;
        }

        calendarGrid.appendChild(createDaySquare(date));
    }
}

function addMonthLabel(date, columnIndex) {
    const label = document.createElement("span");
    label.textContent = MONTH_NAMES[date.getMonth()];
    label.style.gridColumnStart = columnIndex + 1;
    monthLabelsRow.appendChild(label);
}

function createDaySquare(date) {
    const dateKey = formatDateKey(date);
    const isSelected = dateKey === selectedDateKey;
    const isToday = dateKey === formatDateKey(new Date());
    const tooltip = makeTooltipText(dateKey);

    const square = document.createElement("button");
    square.type = "button";
    square.className = "day-square level-" + getActivityLevel(dateKey);
    square.title = tooltip;
    square.setAttribute("aria-label", tooltip);
    square.setAttribute("aria-pressed", String(isSelected));

    if (isSelected) {
        square.classList.add("selected");
    }
    if (isToday) {
        square.classList.add("today");
    }

    square.addEventListener("click", function () {
        selectedDateKey = dateKey;
        renderAll();
    });

    return square;
}

function getDaysSoFarInDisplayedYear() {
    const today = new Date();

    if (displayedYear < today.getFullYear()) {
        return getDaysInYear(displayedYear);
    }
    if (displayedYear > today.getFullYear()) {
        return 0;
    }

    const startOfYear = new Date(displayedYear, 0, 1);
    return Math.round((today - startOfYear) / (24 * 60 * 60 * 1000)) + 1;
}

function calculateTotalCompleted() {
    const yearPrefix = displayedYear + "-";
    let total = 0;

    Object.keys(completions).forEach(function (dateKey) {
        if (dateKey.startsWith(yearPrefix)) {
            total = total + completions[dateKey].length;
        }
    });

    return total;
}

function calculateCurrentStreak() {
    let day = new Date();

    if (!hasActivity(formatDateKey(day))) {
        day = addDays(day, -1);
    }

    let streak = 0;
    while (hasActivity(formatDateKey(day))) {
        streak = streak + 1;
        day = addDays(day, -1);
    }

    return streak;
}

function calculateLongestStreak() {
    const activeDateKeys = Object.keys(completions)
        .filter(hasActivity)
        .sort();

    let longest = 0;
    let currentRun = 0;
    let previousDate = null;

    activeDateKeys.forEach(function (dateKey) {
        if (previousDate !== null && formatDateKey(addDays(previousDate, 1)) === dateKey) {
            currentRun = currentRun + 1;
        } else {
            currentRun = 1;
        }

        longest = Math.max(longest, currentRun);
        previousDate = parseDateKey(dateKey);
    });

    return longest;
}

function calculateCompletionPercent() {
    const possibleCompletions = habits.length * getDaysSoFarInDisplayedYear();

    if (possibleCompletions === 0) {
        return 0;
    }

    return Math.round((calculateTotalCompleted() / possibleCompletions) * 100);
}

function renderStats() {
    totalCompletedText.textContent = calculateTotalCompleted();
    currentStreakText.textContent = calculateCurrentStreak();
    longestStreakText.textContent = calculateLongestStreak();
    completionPercentText.textContent = calculateCompletionPercent() + "%";
}

function appendEmptyMessage(list, text) {
    const message = document.createElement("li");
    message.className = "empty-message";
    message.textContent = text;
    list.appendChild(message);
}

function renderHabitList() {
    habitList.innerHTML = "";

    if (habits.length === 0) {
        appendEmptyMessage(habitList, "No habits yet. Add one above to start tracking.");
        return;
    }

    habits.forEach(function (habit) {
        const item = document.createElement("li");
        item.className = "habit-item";

        const info = document.createElement("div");
        info.className = "habit-info";

        const nameText = document.createElement("span");
        nameText.className = "habit-name";
        nameText.textContent = habit.name;

        const metaText = document.createElement("span");
        metaText.className = "habit-meta";
        const count = countHabitDaysInYear(habit.id);
        metaText.textContent = count + (count === 1 ? " day" : " days") + " in " + displayedYear;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.setAttribute("aria-label", "Delete " + habit.name);
        deleteButton.addEventListener("click", function () {
            deleteHabit(habit.id);
        });

        info.appendChild(nameText);
        info.appendChild(metaText);
        item.appendChild(info);
        item.appendChild(deleteButton);
        habitList.appendChild(item);
    });
}

addHabitForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const habitName = newHabitInput.value.trim();

    if (habitName === "") {
        newHabitInput.focus();
        return;
    }

    habits.push({
        id: Date.now(),
        name: habitName
    });

    newHabitInput.value = "";
    saveData();
    renderAll();
    newHabitInput.focus();
});

function deleteHabit(habitId) {
    const habit = habits.find(function (item) {
        return item.id === habitId;
    });

    if (!habit || !window.confirm('Delete "' + habit.name + '" and its full history?')) {
        return;
    }

    habits = habits.filter(function (item) {
        return item.id !== habitId;
    });

    Object.keys(completions).forEach(function (dateKey) {
        const remainingIds = completions[dateKey].filter(function (id) {
            return id !== habitId;
        });

        if (remainingIds.length === 0) {
            delete completions[dateKey];
        } else {
            completions[dateKey] = remainingIds;
        }
    });

    saveData();
    renderAll();
}

function renderDayChecklist() {
    dayChecklistItems.innerHTML = "";
    selectedDateTitle.textContent = formatLongDate(selectedDateKey);

    if (habits.length === 0) {
        daySummary.textContent = "";
        appendEmptyMessage(dayChecklistItems, "Add a habit to start tracking.");
        return;
    }

    const doneCount = habits.filter(function (habit) {
        return isHabitDone(selectedDateKey, habit.id);
    }).length;
    daySummary.textContent = doneCount + " of " + habits.length + " done";

    habits.forEach(function (habit) {
        const item = document.createElement("li");

        const label = document.createElement("label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = isHabitDone(selectedDateKey, habit.id);
        checkbox.addEventListener("change", function () {
            toggleHabitForDate(selectedDateKey, habit.id);
        });

        const nameText = document.createElement("span");
        nameText.className = "check-name";
        nameText.textContent = habit.name;

        label.appendChild(checkbox);
        label.appendChild(nameText);
        item.appendChild(label);
        dayChecklistItems.appendChild(item);
    });
}

prevYearButton.addEventListener("click", function () {
    displayedYear = displayedYear - 1;
    renderAll();
});

nextYearButton.addEventListener("click", function () {
    displayedYear = displayedYear + 1;
    renderAll();
});

todayButton.addEventListener("click", function () {
    const today = new Date();
    displayedYear = today.getFullYear();
    selectedDateKey = formatDateKey(today);
    renderAll();
});

function renderAll() {
    currentYearLabel.textContent = displayedYear;
    renderCalendar();
    renderStats();
    renderHabitList();
    renderDayChecklist();
}

loadData();
renderAll();
