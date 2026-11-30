const checkbox = document.querySelector("#enabled");
const theme = document.querySelector("#theme");

chrome.storage.sync.get({ enabled: true, theme: "codex" }, ({ enabled, theme: savedTheme }) => {
  checkbox.checked = enabled;
  theme.value = savedTheme;
});

checkbox.addEventListener("change", () => {
  chrome.storage.sync.set({ enabled: checkbox.checked });
});

theme.addEventListener("change", () => {
  chrome.storage.sync.set({ theme: theme.value });
});
