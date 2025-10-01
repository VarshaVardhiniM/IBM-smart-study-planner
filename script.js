document.addEventListener("DOMContentLoaded", () => {
  const taskForm = document.getElementById("taskForm");
  const calendar = document.getElementById("calendar");
  const themeToggle = document.getElementById("theme-toggle");

  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

  function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

  function renderCalendar() {
    calendar.innerHTML = "";
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));

    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(weekStart);
      dayDate.setDate(weekStart.getDate() + i);

      const dayDiv = document.createElement("div");
      dayDiv.classList.add("day");
      dayDiv.dataset.date = dayDate.toISOString().split("T")[0];
      dayDiv.innerHTML = `<h3>${dayDate.toDateString()}</h3>`;

      const dayTasks = tasks.filter(t => t.date === dayDiv.dataset.date);
      dayTasks.sort((a, b) => a.time.localeCompare(b.time));

      dayTasks.forEach((task) => {
        const taskDiv = document.createElement("div");
        taskDiv.classList.add("task");
        if (task.completed) taskDiv.classList.add("completed");
        taskDiv.style.borderLeft = `6px solid ${task.color}`;
        taskDiv.draggable = true;

        taskDiv.innerHTML = `
          <strong>${task.name}</strong>
          <span>${task.time}</span>
          <div class="task-actions">
            <button onclick="editTask(${tasks.indexOf(task)})">Edit</button>
            <button onclick="deleteTask(${tasks.indexOf(task)})">Delete</button>
            <button onclick="toggleComplete(${tasks.indexOf(task)})">${task.completed ? "Undo" : "Done"}</button>
          </div>
        `;

        taskDiv.addEventListener("dragstart", e => {
          e.dataTransfer.setData("text/plain", tasks.indexOf(task));
        });

        dayDiv.appendChild(taskDiv);
      });

      dayDiv.addEventListener("dragover", e => e.preventDefault());
      dayDiv.addEventListener("drop", e => {
        const taskIndex = e.dataTransfer.getData("text/plain");
        tasks[taskIndex].date = dayDiv.dataset.date;
        saveTasks();
        renderCalendar();
      });

      calendar.appendChild(dayDiv);
    }
  }

  // Form submit
  taskForm.addEventListener("submit", e => {
    e.preventDefault();
    const task = document.getElementById("task").value;
    const date = document.getElementById("date").value;
    const time = document.getElementById("time").value;
    const color = document.getElementById("color").value;

    tasks.push({ name: task, date, time, color, completed: false });
    saveTasks();
    taskForm.reset();
    renderCalendar();
  });

  // Edit task
  window.editTask = index => {
    const newName = prompt("Edit task name:", tasks[index].name);
    if (newName !== null) tasks[index].name = newName;
    saveTasks();
    renderCalendar();
  };

  // Delete task
  window.deleteTask = index => {
    tasks.splice(index, 1);
    saveTasks();
    renderCalendar();
  };

  // Toggle complete
  window.toggleComplete = index => {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderCalendar();
  };

  // Dark mode toggle
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
    localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
  });

  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
  }

  renderCalendar();
});
