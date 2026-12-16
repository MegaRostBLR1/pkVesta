function initNews() {
  document.querySelectorAll(".press-news__card").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.closest('a, button, input, select, textarea, [role="button"], [role="link"]')) return;
      window.location.hash = "/news-item";
    });
  });

  const loadMoreButton = document.querySelector(".press-center__load-more");
  const cardsContainer = document.querySelector(".press-news__grid");
  if (!loadMoreButton || !cardsContainer) return;

  function checkButtonVisibility() {
    const totalCards = cardsContainer.querySelectorAll(".press-news__card").length;
    let visibleByDefault = 6;
    if (window.matchMedia("(max-width: 1300px)").matches) visibleByDefault = 4;
    if (window.matchMedia("(max-width: 680px)").matches) visibleByDefault = 1;
    loadMoreButton.hidden = totalCards <= visibleByDefault;
  }

  loadMoreButton.addEventListener("click", () => {
    const isExpanded = loadMoreButton.getAttribute("aria-expanded") === "true";
    loadMoreButton.setAttribute("aria-expanded", String(!isExpanded));
    loadMoreButton.textContent = isExpanded ? "Показать еще" : "Скрыть";
    cardsContainer.classList.toggle("is-expanded", !isExpanded);
  });

  checkButtonVisibility();
  window.addEventListener("resize", checkButtonVisibility);
}
