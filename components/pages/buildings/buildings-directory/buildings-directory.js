function initBuildingsDirectory() {
  const root = document.querySelector('.buildings-directory');

  if (!root || root.dataset.initialized === 'true') {
    return;
  }

  root.dataset.initialized = 'true';

  const filters = Array.from(root.querySelectorAll('[data-filter]'));
  const cards = Array.from(root.querySelectorAll('[data-category]'));
  const showMoreButton = root.querySelector('.buildings-directory__show-more');
  const verticalGrid = window.matchMedia('(max-width: 680px)');
  const getInitialVisibleCount = () => (verticalGrid.matches ? 3 : 6);
  const batchSize = 3;
  let selectedCategory = 'all';
  let visibleCount = getInitialVisibleCount();

  function renderCards() {
    let matchingCount = 0;

    cards.forEach((card) => {
      const matchesCategory = (
        selectedCategory === 'all' || card.dataset.category === selectedCategory
      );
      const isVisible = matchesCategory && matchingCount < visibleCount;

      if (matchesCategory) {
        matchingCount += 1;
      }

      card.hidden = !isVisible;
    });

    if (showMoreButton) {
      const hasMoreCards = matchingCount > visibleCount;
      const canCollapse = matchingCount > getInitialVisibleCount();

      showMoreButton.hidden = !canCollapse;
      showMoreButton.textContent = hasMoreCards ? 'Показать еще' : 'Скрыть';
      showMoreButton.setAttribute('aria-expanded', String(!hasMoreCards));
    }
  }

  verticalGrid.addEventListener('change', () => {
    visibleCount = getInitialVisibleCount();
    renderCards();
  });

  filters.forEach((filter) => {
    filter.addEventListener('click', () => {
      selectedCategory = filter.dataset.filter;
      visibleCount = getInitialVisibleCount();

      filters.forEach((item) => {
        const isActive = item === filter;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });

      renderCards();
    });
  });

  if (showMoreButton) {
    showMoreButton.addEventListener('click', () => {
      const matchingCount = cards.filter((card) => (
        selectedCategory === 'all' || card.dataset.category === selectedCategory
      )).length;

      visibleCount = visibleCount >= matchingCount
        ? getInitialVisibleCount()
        : visibleCount + batchSize;

      renderCards();
    });
  }

  renderCards();
}
