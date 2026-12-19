(() => {
  "use strict";

  const ROOT_SELECTOR = ".prices-tech";
  const BUTTON_SELECTOR = ".prices-tech__accordion-toggle";
  const BODY_SELECTOR = ".prices-tech__accordion-body";
  const CARD_GROUP_SELECTOR = ".prices-tech__cards";
  const CARD_TITLE_SELECTOR = ".prices-tech__card-title";
  const DESKTOP_SLOT_SELECTOR = ".prices-tech__cards-desktop-slot";
  const TABLET_SLOT_SELECTOR = ".prices-tech__cards-slot";
  const CARD_CONTENT = [
    [
      ["Снеговые нагрузки", "Региональные значения для площадки строительства"],
      ["Ветровые нагрузки", "Расчет воздействия ветра на конструкцию"],
      ["Сейсмика", "Учет сейсмических условий региона"],
      ["Нормативная база", "Применимые стандарты и требования"],
    ],
    [
      ["Назначение здания", "Решения под задачи будущего объекта"],
      ["Технологический процесс", "Учет оборудования и рабочих зон"],
      ["Условия эксплуатации", "Требования к температуре и среде"],
      ["Параметры объекта", "Габариты, пролеты и высота здания"],
    ],
    [
      ["Расчет каркаса", "Определение нагрузок и усилий в элементах"],
      ["Подбор профилей", "Сечения под расчетные требования"],
      ["Металлоемкость", "Точная оценка расхода стали"],
      ["Оптимизация", "Баланс прочности и массы конструкции"],
    ],
    [
      ["Объемная модель", "Наглядное представление будущего здания"],
      ["Геометрия", "Проверка размеров и компоновки"],
      ["Конструктивные узлы", "Визуальная оценка соединений"],
      ["Варианты проекта", "Сравнение решений до реализации"],
    ],
    [
      ["Рабочие чертежи", "Документация для изготовления и монтажа"],
      ["Спецификации", "Состав элементов и материалов"],
      ["Расчетные данные", "Параметры, использованные в проекте"],
      ["Комплект проекта", "Структурированные материалы для работы"],
    ],
    [
      ["Архитектурная часть", "Функциональная и рациональная планировка"],
      ["Стальной каркас", "Конструктивная схема под задачи объекта"],
      ["Инженерные решения", "Учет требований к эксплуатации здания"],
      ["Экономика проекта", "Рациональное использование материалов"],
    ],
    [
      ["Задача заказчика", "Анализ исходных требований и ограничений"],
      ["Техническая оценка", "Проверка реализуемости проекта"],
      ["Подбор решения", "Согласование технологии и конструкции"],
      ["Практический результат", "Решение с учетом целей проекта"],
    ],
  ];
  const initializedRoots = new WeakSet();

  function syncCardTitleHeights(group) {
    const titles = Array.from(group.querySelectorAll(CARD_TITLE_SELECTOR));

    if (!titles.length || !group.clientWidth) {
      return;
    }

    titles.forEach((title) => {
      title.style.height = "";
    });

    const maxHeight = Math.max(
      ...titles.map((title) => title.getBoundingClientRect().height)
    );

    titles.forEach((title) => {
      title.style.height = `${maxHeight}px`;
    });
  }

  function updateCardsContent(cards, itemIndex) {
    const content = CARD_CONTENT[itemIndex];

    if (!content) {
      return;
    }

    const cardTitles = cards.querySelectorAll(CARD_TITLE_SELECTOR);
    const cardDescriptions = cards.querySelectorAll(".prices-tech__card-price");

    content.forEach(([title, description], index) => {
      if (cardTitles[index]) {
        cardTitles[index].textContent = title;
      }

      if (cardDescriptions[index]) {
        cardDescriptions[index].textContent = description;
      }
    });

    syncCardTitleHeights(cards);
  }

  function moveCards(root, cards, desktopSlot, items) {
    const isTablet = window.matchMedia
      ? window.matchMedia("(max-width: 1100px)").matches
      : root.clientWidth <= 1100;

    if (!isTablet) {
      desktopSlot.append(cards);
      return;
    }

    const activeItem = items.find(
      (item) => item.button.getAttribute("aria-expanded") === "true"
    );
    const tabletSlot = activeItem?.body.querySelector(TABLET_SLOT_SELECTOR);

    if (tabletSlot) {
      tabletSlot.append(cards);
    } else {
      desktopSlot.append(cards);
    }
  }

  function collectRoots(scope) {
    const roots = new Set();

    if (scope.matches?.(ROOT_SELECTOR)) {
      roots.add(scope);
    }

    scope.querySelectorAll(ROOT_SELECTOR).forEach((root) => roots.add(root));

    return roots;
  }

  function initializeRoot(root) {
    if (initializedRoots.has(root)) {
      return;
    }

    const cards = root.querySelector(CARD_GROUP_SELECTOR);
    const desktopSlot = root.querySelector(DESKTOP_SLOT_SELECTOR);

    const items = Array.from(root.querySelectorAll(BUTTON_SELECTOR))
      .map((button) => {
        const bodyId = button.getAttribute("aria-controls");
        const body = Array.from(root.querySelectorAll(BODY_SELECTOR))
          .find((element) => element.id === bodyId);

        return body ? { button, body } : null;
      })
      .filter(Boolean);

    if (!items.length || !cards || !desktopSlot) {
      return;
    }

    const syncItem = ({ button, body }, expanded) => {
      button.setAttribute("aria-expanded", String(expanded));
      body.classList.toggle("is-open", expanded);
    };

    const activeItem = items.find(
      (item) => item.button.getAttribute("aria-expanded") === "true"
    );

    updateCardsContent(cards, activeItem ? items.indexOf(activeItem) : 0);

    items.forEach((item) => {
      syncItem(item, item === activeItem);

      item.button.addEventListener("click", () => {
        const expanded = item.button.getAttribute("aria-expanded") !== "true";

        items.forEach((currentItem) => syncItem(currentItem, false));

        if (expanded) {
          syncItem(item, true);
          updateCardsContent(cards, items.indexOf(item));
        }

        moveCards(root, cards, desktopSlot, items);
      });
    });

    moveCards(root, cards, desktopSlot, items);

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver((entries) => {
        entries.forEach(({ target }) => {
          if (target === root) {
            moveCards(root, cards, desktopSlot, items);
          } else if (target === cards) {
            syncCardTitleHeights(cards);
          }
        });
      });

      observer.observe(root);
      observer.observe(cards);
    } else {
      syncCardTitleHeights(cards);
    }

    initializedRoots.add(root);
  }

  window.initPricesTech = function (scope = document) {
    if (!scope?.querySelectorAll) {
      return;
    }

    collectRoots(scope).forEach(initializeRoot);
  };
})();
