const KEY = "travelBucketList";

const form = document.getElementById("addForm");
const list = document.getElementById("list");
const empty = document.getElementById("empty");
const filterButtons = document.querySelectorAll("nav button");

let destinations = load();
let filter = "all";

// Read saved data from the browser
function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(destinations));
  } catch {
    console.warn("Could not save. Browser storage is unavailable.");
  }
}

// Create an element with text (textContent keeps user input safe)
function el(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function render() {
  list.innerHTML = "";

  const shown = destinations.filter(d =>
    filter === "all" || (filter === "visited") === d.visited
  );

  shown.forEach(d => {
    const item = el("li", "", d.visited ? "item done" : "item");

    const title = el("h2", d.place);
    if (d.visited) title.append(el("span", "Visited", "stamp"));

    const toggle = el("button", d.visited ? "Mark as not visited" : "Mark as visited");
    toggle.type = "button";
    toggle.addEventListener("click", () => {
      d.visited = !d.visited;
      update();
    });

    const remove = el("button", "Delete", "delete");
    remove.type = "button";
    remove.addEventListener("click", () => {
      if (!confirm(`Delete ${d.place} from your list?`)) return;
      destinations = destinations.filter(x => x.id !== d.id);
      update();
    });

    const actions = el("div", "", "actions");
    actions.append(toggle, remove);

    item.append(title, el("p", `${d.country}, ${d.priority.toLowerCase()} priority`));
    if (d.notes) item.append(el("p", d.notes));
    item.append(actions);
    list.append(item);
  });

  empty.hidden = shown.length > 0;
  empty.textContent = destinations.length === 0
    ? "Your list is empty. Add your first destination above."
    : "No destinations in this view yet.";

  const visited = destinations.filter(d => d.visited).length;
  document.getElementById("total").textContent = destinations.length;
  document.getElementById("visited").textContent = visited;
  const bar = document.getElementById("progressBar");
  bar.max = destinations.length || 1;
  bar.value = visited;
}

function update() {
  save();
  render();
}

// Change the active filter and highlight its button
function setFilter(name) {
  filter = name;
  filterButtons.forEach(b => b.setAttribute("aria-pressed", b.dataset.filter === name));
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const place = form.querySelector("#place").value.trim();
  const country = form.querySelector("#country").value.trim();
  if (!place || !country) return;

  destinations.push({
    id: Date.now(),
    place,
    country,
    priority: form.querySelector("#priority").value,
    notes: form.querySelector("#notes").value.trim(),
    visited: false
  });

  form.reset();
  setFilter("all"); // make sure the new destination is visible
  update();
});

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    setFilter(button.dataset.filter);
    render();
  });
});

render();