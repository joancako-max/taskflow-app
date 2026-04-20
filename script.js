const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const count = document.getElementById("count");
const filterButtons = document.querySelectorAll("[data-filter]");
const STORAGE_KEY = "taskflow_tasks";

let tasks = [];
let filter = "all";

const makeId = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const load = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    tasks = Array.isArray(stored) ? stored : [];
  } catch {
    tasks = [];
  }
};

const save = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

const setCount = () => {
  count.textContent = `${tasks.length} tasks`;
};

const matchesFilter = (task) => {
  if (filter === "active") return !task.done;
  if (filter === "done") return task.done;
  return true;
};

const render = () => {
  list.innerHTML = "";
  const visible = tasks.filter(matchesFilter);
  emptyState.hidden = visible.length !== 0;
  visible.forEach((task) => {
    const item = document.createElement("li");
    item.className = task.done ? "completed" : "";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const text = document.createElement("span");
    text.textContent = task.text;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteTask(task.id));

    item.append(checkbox, text, remove);
    list.append(item);
  });
  setCount();
};

const addTask = () => {
  const value = input.value.trim();
  if (!value) return;
  tasks.unshift({ id: makeId(), text: value, done: false });
  input.value = "";
  save();
  render();
};

const toggleTask = (id) => {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task
  );
  save();
  render();
};

const deleteTask = (id) => {
  tasks = tasks.filter((task) => task.id !== id);
  save();
  render();
};

addBtn.addEventListener("click", addTask);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTask();
  }
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    render();
  });
});

load();
render();
