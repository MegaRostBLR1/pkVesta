function initNews() {
  document.querySelectorAll(".press-news__card").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.closest('a, button, input, select, textarea, [role="button"], [role="link"]')) return;
      window.location.hash = "/news-item";
    });
  });
}
