const byId = (id) => document.getElementById(id);
let currentDomain = "";

function normalizeDomain(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^\*\./, "")
    .split(/[/?#]/, 1)[0]
    .replace(/:\d+$/, "");
}

function isValidDomain(value) {
  const domain = normalizeDomain(value);
  if (!domain || domain.length > 253 || domain.startsWith(".")) return false;
  return domain.split(".").every((label) =>
    label.length > 0 && label.length <= 63 &&
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)
  );
}

async function load() {
  const state = await chrome.storage.local.get({
    enabled: true,
    protectedDomains: [],
    allowedDomains: []
  });

  byId("enabled").checked = state.enabled;
  renderList("protectedList", state.protectedDomains, "protectedDomains");
  renderList("allowedList", state.allowedDomains, "allowedDomains");

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    currentDomain = new URL(tab?.url).hostname.toLowerCase();
  } catch {
    currentDomain = "";
  }
  byId("currentDomain").textContent = currentDomain
    ? `Current website: ${currentDomain}`
    : "This page cannot be added (for example, a Chrome internal page).";
  byId("protectCurrent").disabled = !isValidDomain(currentDomain);
}

function renderList(elementId, values, storageKey) {
  const list = byId(elementId);
  list.replaceChildren();

  for (const value of values) {
    const item = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = value;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "secondary";
    remove.textContent = "Remove";
    remove.addEventListener("click", async () => {
      const state = await chrome.storage.local.get({ [storageKey]: [] });
      await chrome.storage.local.set({
        [storageKey]: state[storageKey].filter((entry) => entry !== value)
      });
      await load();
      showStatus("Domain removed.");
    });

    item.append(name, remove);
    list.append(item);
  }
}

function showStatus(message) {
  byId("status").textContent = message;
}

async function addDomain(inputId, storageKey) {
  const input = byId(inputId);
  const value = normalizeDomain(input.value);
  if (!isValidDomain(value)) {
    showStatus("Enter a valid domain, such as example.com.");
    return;
  }

  const state = await chrome.storage.local.get({ [storageKey]: [] });
  if (!state[storageKey].includes(value)) {
    await chrome.storage.local.set({ [storageKey]: [...state[storageKey], value] });
  }
  input.value = "";
  await load();
  showStatus("Domain saved.");
}

byId("enabled").addEventListener("change", async (event) => {
  await chrome.storage.local.set({ enabled: event.target.checked });
  showStatus(event.target.checked ? "Protection enabled." : "Protection paused.");
});

byId("addProtected").addEventListener("click", () => addDomain("protectedInput", "protectedDomains"));
byId("addAllowed").addEventListener("click", () => addDomain("allowedInput", "allowedDomains"));
byId("protectCurrent").addEventListener("click", async () => {
  if (!isValidDomain(currentDomain)) return;
  const state = await chrome.storage.local.get({ protectedDomains: [] });
  if (!state.protectedDomains.includes(currentDomain)) {
    await chrome.storage.local.set({ protectedDomains: [...state.protectedDomains, currentDomain] });
  }
  await load();
  showStatus(`${currentDomain} is now protected.`);
});

load().catch((error) => {
  console.error("Shieldora popup failed:", error);
  showStatus("Could not load Shieldora settings.");
});
