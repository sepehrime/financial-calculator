// Shows one calculator at a time, with mouse, touch or keyboard.

/** Which tab a key press moves to, or null if the key does nothing. */
export function nextTabIndex(key, currentIndex, tabCount) {
  switch (key) {
    case "ArrowRight":
      return (currentIndex + 1) % tabCount;
    case "ArrowLeft":
      return (currentIndex - 1 + tabCount) % tabCount;
    case "Home":
      return 0;
    case "End":
      return tabCount - 1;
    default:
      return null;
  }
}

export function setUpTabs(tabList) {
  const tabs = [...tabList.querySelectorAll('[role="tab"]')];
  const panelId = (tab) => tab.getAttribute("aria-controls");

  function select(selectedTab) {
    for (const tab of tabs) {
      const isSelected = tab === selectedTab;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      document.getElementById(panelId(tab)).hidden = !isSelected;
    }
  }

  function selectAndRemember(tab) {
    select(tab);
    // Keeps the same tab open after a refresh, without jumping down the page.
    history.replaceState(null, "", `#${panelId(tab)}`);
  }

  function selectFromAddress() {
    const tab = tabs.find((candidate) => `#${panelId(candidate)}` === location.hash);
    if (tab) select(tab);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectAndRemember(tab));
    tab.addEventListener("keydown", (event) => {
      const nextIndex = nextTabIndex(event.key, index, tabs.length);
      if (nextIndex === null) return;
      event.preventDefault();
      selectAndRemember(tabs[nextIndex]);
      tabs[nextIndex].focus();
    });
  });

  window.addEventListener("hashchange", selectFromAddress);
  selectFromAddress();
}
