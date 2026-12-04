const STORAGE_KEY = "focus-list-todos";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const emptyState = document.getElementById("empty-state");
const meta = document.getElementById("todo-meta");
const template = document.getElementById("todo-item-template");

/** @type {{ id: string, text: string, done: boolean, createdAt: number }[]} */
let todos = loadTodos();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  todos = [
    {
      id: crypto.randomUUID(),
      text,
      done: false,
      createdAt: Date.now(),
    },
    ...todos,
  ];

  saveTodos();
  render();
  form.reset();
  input.focus();
});

list.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || target.type !== "checkbox") return;

  const item = target.closest(".todo");
  if (!(item instanceof HTMLElement)) return;

  const id = item.dataset.id;
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, done: target.checked } : todo
  );

  saveTodos();
  render();
});

list.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const button = target.closest(".todo__delete");
  if (!(button instanceof HTMLButtonElement)) return;

  const item = button.closest(".todo");
  if (!(item instanceof HTMLElement)) return;

  const id = item.dataset.id;
  todos = todos.filter((todo) => todo.id !== id);

  saveTodos();
  render();
});

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.text === "string" &&
          typeof item.done === "boolean"
      )
      .map((item) => ({
        id: item.id,
        text: item.text,
        done: item.done,
        createdAt: typeof item.createdAt === "number" ? item.createdAt : Date.now(),
      }));
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function render() {
  list.replaceChildren();

  for (const todo of todos) {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.id = todo.id;
    node.classList.toggle("is-done", todo.done);

    const checkbox = node.querySelector(".todo__checkbox");
    const text = node.querySelector(".todo__text");
    const deleteBtn = node.querySelector(".todo__delete");

    checkbox.checked = todo.done;
    checkbox.setAttribute("aria-label", `Отметить: ${todo.text}`);
    text.textContent = todo.text;
    deleteBtn.setAttribute("aria-label", `Удалить: ${todo.text}`);

    list.appendChild(node);
  }

  const total = todos.length;
  const done = todos.filter((todo) => todo.done).length;

  emptyState.hidden = total > 0;

  if (total === 0) {
    meta.textContent = "Пока пусто";
  } else if (done === total) {
    meta.textContent = `${total} · все выполнены`;
  } else {
    meta.textContent = `${done} из ${total} выполнено`;
  }
}

render();
input.focus();
