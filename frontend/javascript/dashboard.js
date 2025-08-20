const calendarEl = document.getElementById("calendar");

// Days of the week
const daysOfWeek = ["S", "M", "T", "W", "T", "F", "S"];

// Fake REST API response
const fetchEvents = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([{ date: "2025-07-01", event: "Launch" }]);
    }, 500);
  });
};

// Build calendar
async function buildCalendar() {
  const year = 2025;
  const month = 6; // July (0-based index)

  const events = await fetchEvents();

  // Add weekday headers
  daysOfWeek.forEach((day) => {
    const div = document.createElement("div");
    div.textContent = day;
    div.classList.add("day", "header");
    calendarEl.appendChild(div);
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Empty cells for previous month
  for (let i = 0; i < firstDay; i++) {
    const div = document.createElement("div");
    div.classList.add("day", "empty");
    calendarEl.appendChild(div);
  }

  // Populate days
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-07-${String(day).padStart(2, "0")}`;
    const div = document.createElement("div");
    div.classList.add("day");

    // Highlight weekends
    const currentDate = new Date(year, month, day);
    const isSaturday = currentDate.getDay() === 6;
    if (isSaturday) div.classList.add("weekend");

    // Highlight events
    const event = events.find((e) => e.date === dateStr);
    if (event) {
      div.classList.add("event");
      div.title = event.event;
    }

    div.textContent = day;
    calendarEl.appendChild(div);
  }
}

buildCalendar();
