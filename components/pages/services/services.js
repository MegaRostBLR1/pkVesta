function initServices() {
    const categories = Array.from(document.querySelectorAll('.listing-header__category'));
    const panels = Array.from(document.querySelectorAll('.services-list__panel'));
    const mobileQuery = window.matchMedia('(max-width: 680px)');
    let expanded = false;

    if (!categories.length || !panels.length) {
        return;
    }

    const updateActivePanel = () => {
        const activePanel = panels.find((panel) => !panel.hidden);

        if (!activePanel) {
            return;
        }

        const cards = Array.from(activePanel.querySelectorAll('.service-card'));
        const moreButton = activePanel.querySelector('.services-list__more');

        cards.forEach((card, index) => {
            card.hidden = mobileQuery.matches && !expanded && index >= 3;
        });

        if (!moreButton) {
            return;
        }

        moreButton.hidden = !mobileQuery.matches || cards.length <= 3;
        moreButton.setAttribute('aria-expanded', String(expanded));
        moreButton.textContent = expanded ? 'Скрыть' : 'Показать ещё';
    };

    const activateCategory = (category, moveFocus = false) => {
        const panelId = category.getAttribute('aria-controls');

        categories.forEach((item) => {
            const isActive = item === category;

            item.classList.toggle('is-active', isActive);
            item.setAttribute('aria-selected', String(isActive));
            item.tabIndex = isActive ? 0 : -1;
        });

        panels.forEach((panel) => {
            panel.hidden = panel.id !== panelId;
        });

        expanded = false;
        updateActivePanel();

        if (moveFocus) {
            category.focus();
        }
    };

    categories.forEach((category, index) => {
        category.addEventListener('click', () => {
            activateCategory(category);
        });

        category.addEventListener('keydown', (event) => {
            let nextIndex = index;

            if (event.key === 'ArrowRight') {
                nextIndex = (index + 1) % categories.length;
            } else if (event.key === 'ArrowLeft') {
                nextIndex = (index - 1 + categories.length) % categories.length;
            } else if (event.key === 'Home') {
                nextIndex = 0;
            } else if (event.key === 'End') {
                nextIndex = categories.length - 1;
            } else {
                return;
            }

            event.preventDefault();
            activateCategory(categories[nextIndex], true);
        });
    });

    panels.forEach((panel) => {
        const moreButton = panel.querySelector('.services-list__more');

        if (!moreButton) {
            return;
        }

        moreButton.addEventListener('click', () => {
            expanded = !expanded;
            updateActivePanel();
        });
    });

    mobileQuery.addEventListener('change', () => {
        expanded = false;
        updateActivePanel();
    });

    const initiallyActive = categories.find((category) => category.getAttribute('aria-selected') === 'true')
        || categories[0];

    activateCategory(initiallyActive);
}