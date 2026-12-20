function initCalculator() {
  document.querySelectorAll(".calculator-features").forEach((features) => {
    if (features.dataset.tabsInitialized === "true") return;
    features.dataset.tabsInitialized = "true";

    const tabs = Array.from(features.querySelectorAll('.calculator-features__tabs [role="tab"]'));

    const activateTab = (selectedTab) => {
      tabs.forEach((tab) => {
        const active = tab === selectedTab;
        const panel = document.getElementById(tab.getAttribute("aria-controls"));

        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        tab.classList.toggle("calculator-features__tabs--active", active);

        if (panel) panel.hidden = !active;
      });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));

      tab.addEventListener("keydown", (event) => {
        const lastIndex = tabs.length - 1;
        const nextIndex = {
          ArrowRight: index === lastIndex ? 0 : index + 1,
          ArrowLeft: index === 0 ? lastIndex : index - 1,
          Home: 0,
          End: lastIndex,
        }[event.key];

        if (typeof nextIndex !== "number") return;

        event.preventDefault();
        activateTab(tabs[nextIndex]);
        tabs[nextIndex].focus();
      });
    });

    activateTab(tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0]);
  });
  
  // Крестик закрывает подсказку «Что включает демонстрация?»
  const tooltipDemo = document.querySelector('.tooltip-demo');
  const tooltipDemoClose = tooltipDemo?.querySelector('.tooltip-demo__close');

  if (tooltipDemoClose && tooltipDemo.dataset.initialized !== 'true') {
    tooltipDemo.dataset.initialized = 'true';

    tooltipDemoClose.addEventListener('click', () => {
      tooltipDemo.open = false;
    });
  }
}
