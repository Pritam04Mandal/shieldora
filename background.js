const DEFAULT_SETTINGS = {
  enabled: true,
  protectedDomains: [],
  allowedDomains: []
};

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
    label.length > 0 &&
    label.length <= 63 &&
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)
  );
}

async function getSettings() {
  const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...stored };
}

async function rebuildRules() {
  const settings = await getSettings();
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const rules = [];

  if (settings.enabled) {
    const protectedDomains = [...new Set(settings.protectedDomains.map(normalizeDomain).filter(isValidDomain))];
    const allowedDomains = [...new Set(settings.allowedDomains.map(normalizeDomain).filter(isValidDomain))];

    protectedDomains.forEach((sourceDomain, index) => {
      rules.push({
        id: index + 1,
        priority: 1,
        action: { type: "block" },
        condition: {
          initiatorDomains: [sourceDomain],
          excludedRequestDomains: [sourceDomain, ...allowedDomains],
          resourceTypes: ["main_frame"]
        }
      });
    });
  }

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existing.map((rule) => rule.id),
    addRules: rules
  });
}

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get(null);
  await chrome.storage.local.set({ ...DEFAULT_SETTINGS, ...stored });
  await rebuildRules();
});

chrome.runtime.onStartup.addListener(() => {
  rebuildRules().catch((error) => console.error("Shieldora rule update failed:", error));
});

chrome.storage.onChanged.addListener(() => {
  rebuildRules().catch((error) => console.error("Shieldora rule update failed:", error));
});
