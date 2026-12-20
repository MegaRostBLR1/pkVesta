const APP_CONFIG = {
  header: {
    html: './components/layout/header/header.html',
    css: './components/layout/header/header.css',
    js: './components/layout/header/header.js'
  },
  footer: {
    html: './components/layout/footer/footer.html',
    css: './components/layout/footer/footer.css',
    js: './components/layout/footer/footer.js'
  },
  cookies: {
    html: './components/layout/popups/cookies/cookies.html',
    css: './components/layout/popups/cookies/cookies.css',
    js: './components/layout/popups/cookies/cookies.js'
  },
  subscribe: {
    html: './components/layout/popups/subscribe/subscribe.html',
    css: './components/layout/popups/subscribe/subscribe.css',
    js: './components/layout/popups/subscribe/subscribe.js'
  },
  modal: {
    html: './components/layout/popups/main-modal/main-modal.html',
    css: './components/layout/popups/main-modal/main-modal.css',
    js: './components/layout/popups/main-modal/main-modal.js',
    init: 'initMainModal'
  },
  callbackModal: {
    html: './components/layout/popups/callback-modal/callback-modal.html',
    css: './components/layout/popups/callback-modal/callback-modal.css',
    js: './components/layout/popups/callback-modal/callback-modal.js',
    init: 'initCallbackModal'
  },
  defaultPage: 'home',
  pages: {
    'home': {
      title: 'Главная',
      html: './components/pages/home/home.html',
      js: './components/pages/home/home.js',
      init: 'initHome'
    },
    'services': {
      title: 'Услуги',
      html: './components/pages/services/services.html',
      js: './components/pages/services/services.js',
      init: 'initServices'
    },
    'laser': {
      title: 'Лазерная резка металла',
      html: './components/pages/services/laser/laser.html',
      css: './components/pages/services/laser/laser.css',
      js: './components/pages/services/laser/laser.js',
      init: 'initLaser'
    },
    'buildings': {
      title: 'Быстровозводимые здания',
      html: './components/pages/buildings/buildings.html',
      js: './components/pages/buildings/buildings.js',
      init: 'initBuildings'
    },
    'fast-buildings': {
      title: 'Быстровозводимые здания',
      html: './components/pages/fast-buildings/fast-buildings.html',
      js: './components/pages/fast-buildings/fast-buildings.js',
      init: 'initFastBuildings'
    },
    'buildings-directory': {
      title: 'Каталог зданий',
      html: './components/pages/buildings/buildings-directory/buildings-directory.html',
      css: './components/pages/buildings/buildings-directory/buildings-directory.css',
      js: './components/pages/buildings/buildings-directory/buildings-directory.js',
      init: 'initBuildingsDirectory'
    },
    'objects': {
      title: 'Объекты',
      html: './components/pages/objects/objects.html',
      css: './components/pages/objects/objects.css',
      js: './components/pages/objects/objects.js',
      init: 'initObjects'
    },
    'object-page': {
      title: 'Объект',
      html: './components/pages/objects/object-page/object-page.html',
      css: './components/pages/objects/object-page/object-page.css',
      js: './components/pages/objects/object-page/object-page.js',
      init: 'initObjectPage'
    },
    'press-center': {
      title: 'Пресс-центр',
      html: './components/pages/press-center/press-center.html',
      css: './components/pages/press-center/press-center.css',
      js: './components/pages/press-center/press-center.js',
      init: 'initPressCenter'
    },
    'news': {
      title: 'Новости',
      html: './components/pages/press-center/news/news.html',
      css: './components/pages/press-center/news/news.css',
      js: './components/pages/press-center/news/news.js',
      init: 'initNews'
    },
    'news-item': {
      title: 'Новость',
      html: './components/pages/press-center/news-item/news-item.html',
      css: './components/pages/press-center/news-item/news-item.css',
      js: './components/pages/press-center/news-item/news-item.js',
      init: 'initNewsItem'
    },
    'video': {
      title: 'Видео',
      html: './components/pages/press-center/video/video.html',
      css: './components/pages/press-center/video/video.css',
      js: './components/pages/press-center/video/video.js',
      init: 'initVideo'
    },
    'faq': {
      title: 'F.A.Q.',
      html: './components/pages/press-center/faq/faq.html',
      css: './components/pages/press-center/faq/faq.css',
      js: './components/pages/press-center/faq/faq.js',
      init: 'initFaq'
    },
    'articles': {
      title: 'Статьи',
      html: './components/pages/press-center/articles/articles.html',
      css: './components/pages/press-center/articles/articles.css',
      js: './components/pages/press-center/articles/articles.js',
      init: 'initArticles'
    },
    'article-item': {
      title: 'Статья',
      html: './components/pages/press-center/article-item/article-item.html',
      css: './components/pages/press-center/article-item/article-item.css',
      js: './components/pages/press-center/article-item/article-item.js',
      init: 'initArticleItem'
    },
    'about': {
      title: 'О компании',
      html: './components/pages/about/about.html',
      css: './components/pages/about/about.css',
      js: './components/pages/about/about.js',
      init: 'initAbout'
    },
    'prices': {
      title: 'Цены',
      html: './components/pages/prices/prices.html',
      css: './components/pages/prices/prices.css'
    },
    'calculator': {
      title: 'Онлайн калькулятор',
      html: './components/pages/calculator/calculator.html',
      css: './components/pages/calculator/calculator.css',
      js: './components/pages/calculator/calculator.js',
      init: 'initCalculator'
    },
    'contacts': {
      title: 'Контакты',
      html: './components/pages/contacts/contacts.html',
      css: './components/pages/contacts/contacts.css',
      js: './components/pages/contacts/contacts.js',
      init: 'initContacts'
    },
    'search-result': {
      title: 'Результаты поиска',
      html: './components/pages/search-result/search-result.html',
      css: './components/pages/search-result/search-result.css',
      js: './components/pages/search-result/search-result.js',
      init: 'initSearchResult'
    }
  }
};

const loadedScripts = new Map();
const loadedStylesheets = new Map();

let renderRequestId = 0;
let currentPageName = null;

const OBJECT_SECTION_ROUTES = {
  'object-detail': { panel: 'object-detail', title: 'Объект' },
  'object-characteristics': { panel: 'object-characteristics', title: 'Характеристики объекта' },
  'object-parameters': { panel: 'object-parameters', title: 'Параметры объекта' }
};

const ROUTE_ALIASES = {
  'page-1': 'objects',
  'page-2': 'services',
  'page-3': 'objects',
  'page-4': 'press-center',
  'page-5': 'about',
  'page-6': 'prices',
  'page-7': 'contacts',
  'buildings-characteristics': 'buildings',
  'buildings-why-pk-vesta': 'buildings',
  'buildings-comparison': 'buildings',
  'buildings-prices': 'buildings',
  'buildings-faq': 'buildings'
};

const BUILDINGS_LEGACY_TABS = {
  'buildings-characteristics': 'characteristics',
  'buildings-why-pk-vesta': 'why-pk-vesta',
  'buildings-comparison': 'comparison',
  'buildings-prices': 'prices',
  'buildings-faq': 'faq'
};

const BUILDINGS_TAB_KEYS = new Set([
  'description',
  'characteristics',
  'why-pk-vesta',
  'comparison',
  'prices',
  'faq'
]);

const BUILDINGS_ROUTE_TITLES = {
  description: 'Быстровозводимые здания',
  characteristics: 'Характеристики быстровозводимых зданий',
  'why-pk-vesta': 'Почему PK Vesta',
  comparison: 'Сравнение',
  prices: 'Цены',
  faq: 'Вопросы'
};

const NAVIGATION_ROUTES = {
  'Продукция': 'buildings',
  'Быстровозводимые здания': 'fast-buildings',
  'Легкие металлоконструкции': 'objects',
  'Сэндвич панели': 'objects',
  'Комплектующие для ворот': 'objects',
  'Оцинкованный профиль': 'objects',
  'Услуги': 'services',
  'Лазерная резка': 'laser',
  'Лизинг зданий': 'services',
  'Консалтинг': 'services',
  'Проектирование': 'services',
  'Изготовление': 'services',
  'Фундамент': 'services',
  'Доставка': 'services',
  'Монтаж': 'services',
  'Объекты': 'objects',
  'Пресс-центр': 'press-center',
  'Новости': 'news',
  'Видео': 'video',
  'F.A.Q.': 'faq',
  'Telegram канал': 'press-center',
  'Статьи': 'articles',
  'Завод': 'about',
  'Цены': 'prices',
  'Контакты': 'contacts'
};

const PAGE_SHARED_MODULES = [
  {
    selector: '[data-press-center-filters]',
    js: './components/pages/press-center/press-center.js',
    init: 'initPressCenterFilters'
  },

  {
    selector: '.completed-projects',
    js: './components/shared/completed-projects.js',
    init: 'initCompletedProjects'
  },
  {
    selector: '[data-application]',
    html: './components/shared/application.html',
    css: './components/shared/application.css',
    js: './components/shared/application.js',
    init: 'initApplication'
  },
  {
    selector: '.company-faq',
    js: './components/shared/company-faq.js',
    init: 'initCompanyFaq'
  },
  {
    selector: '.company-advantages',
    js: './components/shared/company-advantages.js',
    init: 'initCompanyAdvantages'
  },
  {
    selector: '.steel-building-process',
    js: './components/shared/steel-building-process.js',
    init: 'initSteelBuildingProcess'
  },
  {
    selector: '.prices-table',
    js: './components/shared/prices/prices.js',
    init: 'initPricesSection'
  },
  {
    selector: '.prices-tech',
    css: './components/shared/prices-tech.css',
    js: './components/shared/prices-tech.js',
    init: 'initPricesTech'
  },
  {
    selector: '.documents-section',
    css: './components/shared/documents-section.css',
    js: './components/shared/documents-section.js',
    init: 'initDocumentsSection'
  },
  {
    selector: '.photo-gallery',
    js: './components/shared/photo-gallery.js',
    init: 'initPhotoGallery'
  }
];

async function loadHtml(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Не удалось загрузить ${url}: HTTP ${response.status}`);
  }

  return response.text();
}

function loadStylesheet(url) {
  if (!url) {
    return Promise.resolve();
  }

  if (loadedStylesheets.has(url)) {
    return loadedStylesheets.get(url);
  }

  const existingLink = document.querySelector(`link[data-page-style="${url}"]`);

  if (existingLink) {
    if (existingLink.sheet) {
      loadedStylesheets.set(url, Promise.resolve());
      return Promise.resolve();
    }

    const existingPromise = new Promise((resolve, reject) => {
      existingLink.addEventListener('load', resolve, { once: true });
      existingLink.addEventListener('error', () => {
        existingLink.remove();
        loadedStylesheets.delete(url);
        reject(new Error(`Не удалось загрузить таблицу стилей: ${url}`));
      }, { once: true });
    });

    loadedStylesheets.set(url, existingPromise);
    return existingPromise;
  }

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  link.dataset.pageStyle = url;

  const promise = new Promise((resolve, reject) => {
    link.addEventListener('load', resolve, { once: true });

    link.addEventListener('error', () => {
      link.remove();
      loadedStylesheets.delete(url);
      reject(new Error(`Не удалось загрузить таблицу стилей: ${url}`));
    }, { once: true });
  });

  loadedStylesheets.set(url, promise);
  document.head.append(link);

  return promise;
}

function loadScript(url) {
  if (!url) {
    return Promise.resolve();
  }

  if (loadedScripts.has(url)) {
    return loadedScripts.get(url);
  }

  const script = document.createElement('script');
  script.src = url;
  script.async = false;

  const promise = new Promise((resolve, reject) => {
    script.addEventListener('load', resolve, { once: true });

    script.addEventListener('error', () => {
      script.remove();
      loadedScripts.delete(url);
      reject(new Error(`Не удалось загрузить скрипт: ${url}`));
    }, { once: true });
  });

  loadedScripts.set(url, promise);
  document.body.append(script);

  return promise;
}

async function loadComponent(target, component) {
  if (!target || !component?.html) {
    return;
  }

  const [html] = await Promise.all([
    loadHtml(component.html),
    loadStylesheet(component.css)
  ]);

  target.innerHTML = html;

  await loadScript(component.js);
}

async function prepareSharedModule(template, module) {
  const { selector, html, css } = module;

  if (!html) {
    return;
  }

  const targets = Array.from(template.content.querySelectorAll(selector));
  const [componentHtml] = await Promise.all([
    loadHtml(html),
    loadStylesheet(css)
  ]);

  if (componentHtml !== null) {
    targets.forEach((target) => {
      target.outerHTML = componentHtml;
    });
  }
}

function getBuildingsTabName() {
  const hash = window.location.hash || '';
  const route = hash
    .replace(/^#\/?/, '')
    .split(/[?&]/, 1)[0]
    .trim()
    .toLowerCase();

  if (BUILDINGS_LEGACY_TABS[route]) {
    return BUILDINGS_LEGACY_TABS[route];
  }

  if (route !== 'buildings') {
    return 'description';
  }

  const query = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '';
  const tabParameter = query.split('&').find((parameter) => parameter.startsWith('tab='));
  let tab = '';

  try {
    tab = decodeURIComponent((tabParameter?.slice(4) || '').replace(/\+/g, ' '));
  } catch {
    return 'description';
  }

  return BUILDINGS_TAB_KEYS.has(tab) ? tab : 'description';
}

function getPageName() {
  const hashRoute = window.location.hash
    .replace(/^#\/?/, '')
    .split(/[?&]/, 1)[0]
    .trim()
    .toLowerCase();

  const route = hashRoute || APP_CONFIG.defaultPage;

  if (APP_CONFIG.pages[route] || OBJECT_SECTION_ROUTES[route]) {
    return route;
  }

  return ROUTE_ALIASES[route] || APP_CONFIG.defaultPage;
}

function getPageConfig(pageName) {
  const isObjectSection = Boolean(OBJECT_SECTION_ROUTES[pageName]);
  const configPageName = isObjectSection ? 'object-page' : pageName;
  const page = APP_CONFIG.pages[configPageName] || APP_CONFIG.pages[APP_CONFIG.defaultPage];

  return { isObjectSection, configPageName, page };
}

function initializePage(page, pageName) {
  const initializer = page.init ? window[page.init] : null;

  if (typeof initializer === 'function') {
    if (pageName === 'buildings') {
      initializer(getBuildingsTabName());
      return;
    }

    initializer(pageName);
  }
}

async function renderPage(pageName) {
  if (pageName === 'buildings' && currentPageName === 'buildings') {
    window.setBuildingsTab?.(getBuildingsTabName());
    return;
  }

  const { isObjectSection, configPageName, page } = getPageConfig(pageName);

  if (isObjectSection && currentPageName === 'object-page') {
    setObjectPageSection(pageName);
    document.title = `pkVesta — ${OBJECT_SECTION_ROUTES[pageName].title}`;
    return;
  }

  const requestId = ++renderRequestId;
  const main = document.querySelector('#app-main');

  if (!main) {
    console.error('Не найден контейнер страницы #app-main.');
    return;
  }

  window.destroyMobilePriceFilter?.();
  window.destroyBuildings?.();
  window.destroySteelBuildingProcess?.(main);
  window.destroyDocumentsSection?.(main);
  window.destroyAbout?.();
  currentPageName = null;
  main.innerHTML = '<p class="loading">Загрузка страницы…</p>';

  try {
    const [html] = await Promise.all([
      loadHtml(page.html),
      loadStylesheet(page.css)
    ]);

    if (requestId !== renderRequestId) {
      return;
    }

    const pageTemplate = document.createElement('template');
    pageTemplate.innerHTML = html;

    const sharedModules = PAGE_SHARED_MODULES.filter(({ selector }) =>
      pageTemplate.content.querySelector(selector)
    );

    await Promise.all(
      sharedModules.map((module) => prepareSharedModule(pageTemplate, module))
    );

    if (requestId !== renderRequestId) {
      return;
    }

    main.innerHTML = pageTemplate.innerHTML;

    await Promise.all([
      loadScript(page.js),
      ...sharedModules.map(({ css, js }) =>
        Promise.all([
          loadStylesheet(css),
          loadScript(js)
        ])
      )
    ]);

    if (requestId !== renderRequestId) {
      return;
    }

    sharedModules.forEach(({ init }) => {
      const initializer = window[init];

      if (typeof initializer === 'function') {
        initializer(main);
      }
    });

    initializePage(page, pageName);

    document.title = pageName === 'buildings'
      ? `pkVesta — ${BUILDINGS_ROUTE_TITLES[getBuildingsTabName()]}`
      : isObjectSection
        ? `pkVesta — ${OBJECT_SECTION_ROUTES[pageName].title}`
        : `pkVesta — ${page.title}`;

    currentPageName = configPageName;
  } catch (error) {
    if (requestId !== renderRequestId) {
      return;
    }

    console.error(error);
    main.innerHTML = '<p class="error">Не удалось загрузить страницу. Проверьте пути к файлам и запустите проект через локальный HTTP-сервер.</p>';
  }
}

function initNavigationRouting() {
  const calculatorLink = document.querySelector('.app-header .header-bottom__action-calculation');

  if (calculatorLink) {
    calculatorLink.href = '#/calculator';
  }

  const navigationLinks = document.querySelectorAll(
    '.app-header a.nav-link, .app-header a.nav-list__nested-list-link'
  );

  navigationLinks.forEach((link) => {
    const label = link.textContent.trim().replace(/\s+/g, ' ');
    const route = NAVIGATION_ROUTES[label];

    if (route) {
      link.href = `#/${route}`;
    }
  });
}

function initializeConfiguredComponent(component, target) {
  if (!target || !component?.init) {
    return;
  }

  const initializer = window[component.init];

  if (typeof initializer === 'function') {
    initializer();
  }
}

async function initApp() {
  const components = [
    { target: document.querySelector('#app-header'), config: APP_CONFIG.header },
    { target: document.querySelector('#app-footer'), config: APP_CONFIG.footer },
    { target: document.querySelector('#app-cookies'), config: APP_CONFIG.cookies },
    { target: document.querySelector('#app-subscribe'), config: APP_CONFIG.subscribe },
    { target: document.querySelector('#app-main-modal'), config: APP_CONFIG.modal },
    { target: document.querySelector('#app-callback-modal'), config: APP_CONFIG.callbackModal }
  ];

  const componentPromises = components.map(({ target, config }) =>
    loadComponent(target, config)
  );

  // Страница начинает загружаться одновременно с общими компонентами.
  const pagePromise = renderPage(getPageName());

  const results = await Promise.allSettled(componentPromises);

  results.forEach((result) => {
    if (result.status === 'rejected') {
      console.error(result.reason);
    }
  });

  components.forEach(({ target, config }) => {
    initializeConfiguredComponent(config, target);
  });

  initNavigationRouting();
  await pagePromise;
}

window.addEventListener('hashchange', () => {
  const pageName = getPageName();

  if (pageName === 'buildings' && currentPageName === 'buildings') {
    window.setBuildingsTab?.(getBuildingsTabName());
    return;
  }

  renderPage(pageName);
});

document.addEventListener('DOMContentLoaded', initApp);
