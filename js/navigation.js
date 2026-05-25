import { dom } from "./dom.js";
import { setSectionVisibility } from "./utils.js";

export function showLogin() {
  dom.loginScreen.classList.remove("hidden");
  dom.appScreen.classList.add("hidden");
}

export function showApp() {
  dom.loginScreen.classList.add("hidden");
  dom.appScreen.classList.remove("hidden");
}

export function showSection(sectionId) {
  setSectionVisibility(dom.sections, sectionId);
}

export function setActiveMenu(sectionId) {
  dom.menuButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.screen === sectionId);
  });
}

export function activateTab(tabId) {
  dom.tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabId);
  });

  dom.tabContents.forEach((content) => {
    content.classList.toggle("active", content.id === tabId);
  });
}
