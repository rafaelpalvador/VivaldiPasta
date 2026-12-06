/**
 * VivaldiPasta — Zen Browser-style Space & Folders for Vivaldi Vertical Tabs
 *
 * Cria uma seção minimizável/maximizável chamada "Space" na barra de abas laterais
 * (abaixo dos apps fixados e acima das abas normais), com pastas aninhadas para
 * organizar PDFs abertos, sites, arquivos locais e abas — igual ao Zen Browser.
 */
(() => {
  'use strict';

  if (window.__VIVALDI_PASTA_INITIALIZED__) return;
  window.__VIVALDI_PASTA_INITIALIZED__ = true;

  const STORAGE_KEY = 'vivaldi_pasta_space_v1';

  const FOLDER_COLORS = [
    { name: 'Padrão', value: '' },
    { name: 'Índigo', value: '#818cf8' },
    { name: 'Azul', value: '#38bdf8' },
    { name: 'Verde', value: '#34d399' },
    { name: 'Âmbar', value: '#fbbf24' },
    { name: 'Laranja', value: '#fb923c' },
    { name: 'Rosa', value: '#f472b6' },
    { name: 'Vermelho', value: '#f87171' },
  ];

  // =========================================================================
  // Ícones SVG inline (nítidos em qualquer tema claro ou escuro)
  // =========================================================================
  const ICONS = {
    chevron:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>',
    space:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2.5" width="12" height="11" rx="2.2"/><path d="M6 2.5v11"/></svg>',
    folderClosed:
      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.25 4.75A1.75 1.75 0 0 1 4 3h2.6c.48 0 .93.22 1.23.6l.64.8c.3.38.75.6 1.23.6H14a1.75 1.75 0 0 1 1.75 1.75v6.5A1.75 1.75 0 0 1 14 15H4a1.75 1.75 0 0 1-1.75-1.75v-8.5z"/></svg>',
    folderOpen:
      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 5.2A1.7 1.7 0 0 1 4.2 3.5h2.5c.46 0 .9.21 1.19.57l.62.76c.29.36.73.57 1.19.57h3.8a1.7 1.7 0 0 1 1.7 1.7v.65H4.9a1.6 1.6 0 0 0-1.53 1.15L2.5 12.2v-7z"/><path d="M2.7 13.7l1.2-4.4a1.3 1.3 0 0 1 1.25-.95h10.1a1 1 0 0 1 .96 1.28l-1.15 4.1a1.5 1.5 0 0 1-1.45 1.07H3.6a1 1 0 0 1-.9-1.1z" fill="currentColor" fill-opacity="0.16"/></svg>',
    plus:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',
    folderPlus:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.4l1.3 1.5h5.3A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5v-7z"/><path d="M8 7v3.6M6.2 8.8h3.6"/></svg>',
    dots:
      '<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="3.2" cy="8" r="1.25"/><circle cx="8" cy="8" r="1.25"/><circle cx="12.8" cy="8" r="1.25"/></svg>',
    close:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6"/></svg>',
    minus:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3.5 8h9"/></svg>',
    trash:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.2h11M6 4.2V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.2M4.3 4.2l.6 8.3a1.2 1.2 0 0 0 1.2 1.1h3.8a1.2 1.2 0 0 0 1.2-1.1l.6-8.3"/></svg>',
    edit:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M11.2 2.4l2.4 2.4-7.8 7.8-3.1.7.7-3.1 7.8-7.8z"/></svg>',
    tabs:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3.5" width="12" height="9" rx="1.6"/><path d="M2 6.5h12M6.5 3.5v3"/></svg>',
    link:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 9.2l2.4-2.4M5.4 10.6a2.3 2.3 0 0 1 0-3.25l1.6-1.6a2.3 2.3 0 0 1 3.25 0M10.6 5.4a2.3 2.3 0 0 1 0 3.25l-1.6 1.6a2.3 2.3 0 0 1-3.25 0"/></svg>',
    external:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h4v4M13.5 2.5L7.5 8.5M12 9.5v3a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3"/></svg>',
    pdf:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M4 1.8h5.2L12.5 5v9.2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2.8a1 1 0 0 1 1-1z"/><path d="M9 1.8V5.2h3.5"/><path d="M5.2 9.8h5.6M5.2 12h3.6"/></svg>',
    file:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M4 1.8h5.2L12.5 5v9.2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2.8a1 1 0 0 1 1-1z"/><path d="M9 1.8V5.2h3.5"/></svg>',
    globe:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="5.8"/><path d="M2.4 8h11.2M8 2.2c1.6 1.6 2.4 3.5 2.4 5.8S9.6 12.2 8 13.8C6.4 12.2 5.6 10.3 5.6 8S6.4 3.8 8 2.2z"/></svg>',
    download:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.5M5 7.5L8 10.5l3-3M2.5 12.5h11"/></svg>',
    upload:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10.5V3M5 5.5L8 2.5l3 3M2.5 12.5h11"/></svg>',
    collapseAll:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4-3 4 3M4 10l4 3 4-3"/></svg>',
  };

  // =========================================================================
  // Utilitários
  // =========================================================================
  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function normalizeUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    let url = raw.trim();
    if (!url) return '';
    try {
      url = decodeURI(url);
    } catch (_) {
      // mantém original se decodeURI falhar
    }
    if (/^https?:\/\//i.test(url)) {
      url = url.replace(/\/+$/, '');
    }
    return url.toLowerCase();
  }

  function isPdfUrl(url) {
    if (!url) return false;
    const clean = url.split(/[?#]/)[0].toLowerCase();
    return clean.endsWith('.pdf') || /\/pdf\b/i.test(url);
  }

  function isLocalFileUrl(url) {
    return typeof url === 'string' && /^file:\/\//i.test(url.trim());
  }

  function inferTitleFromUrl(url) {
    if (!url) return 'Sem título';
    try {
      if (isLocalFileUrl(url)) {
        const decoded = decodeURIComponent(url.replace(/^file:\/+/i, ''));
        const parts = decoded.split(/[/\\]/).filter(Boolean);
        return parts[parts.length - 1] || decoded;
      }
      const parsed = new URL(url);
      if (isPdfUrl(url)) {
        const segs = parsed.pathname.split('/').filter(Boolean);
        if (segs.length) return decodeURIComponent(segs[segs.length - 1]);
      }
      return parsed.hostname.replace(/^www\./i, '') + (parsed.pathname !== '/' ? parsed.pathname : '');
    } catch (_) {
      return url;
    }
  }

  function ensureUrlProtocol(input) {
    const val = (input || '').trim();
    if (!val) return '';
    // Caminho Windows local (ex: C:\Users\...\doc.pdf)
    if (/^[a-zA-Z]:[\\/]/.test(val)) {
      return 'file:///' + val.replace(/\\/g, '/');
    }
    // Caminho POSIX local (ex: /home/user/doc.pdf)
    if (val.startsWith('/')) {
      return 'file://' + val;
    }
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(val)) {
      return val;
    }
    return 'https://' + val;
  }

  function getFallbackFavicon(url) {
    if (!url || !/^https?:\/\//i.test(url) || isPdfUrl(url)) return '';
    try {
      const host = new URL(url).hostname;
      if (!host || host === 'localhost') return '';
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=32`;
    } catch (_) {
      return '';
    }
  }

  function ensureCssLoaded() {
    const loaded = getComputedStyle(document.documentElement)
      .getPropertyValue('--vp-css-loaded')
      .trim();
    if (loaded === '1' || document.getElementById('vp-auto-css')) return;
    const link = document.createElement('link');
    link.id = 'vp-auto-css';
    link.rel = 'stylesheet';
    link.href = 'vivaldi-pasta.css';
    document.head.appendChild(link);
  }

  // =========================================================================
  // Adaptador da API de Abas (Vivaldi chrome.tabs + suporte ao preview local)
  // =========================================================================
  const tabsApi = {
    getCurrentWindowId() {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(1);
      if (!window.chrome?.windows?.getCurrent) return Promise.resolve(null);
      return new Promise((resolve) => {
        try {
          chrome.windows.getCurrent((win) => resolve(win ? win.id : null));
        } catch (_) {
          resolve(null);
        }
      });
    },

    queryCurrentWindow() {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.query());
      if (!window.chrome?.tabs?.query) return Promise.resolve([]);
      return new Promise((resolve) => {
        try {
          chrome.tabs.query({ currentWindow: true }, (tabs) => resolve(Array.isArray(tabs) ? tabs : []));
        } catch (_) {
          resolve([]);
        }
      });
    },

    getActiveTab() {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.getActive());
      if (!window.chrome?.tabs?.query) return Promise.resolve(null);
      return new Promise((resolve) => {
        try {
          chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            resolve(Array.isArray(tabs) && tabs.length ? tabs[0] : null);
          });
        } catch (_) {
          resolve(null);
        }
      });
    },

    activateTab(tabId) {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.activate(tabId));
      if (!window.chrome?.tabs?.update) return Promise.resolve(null);
      return new Promise((resolve) => {
        try {
          chrome.tabs.update(tabId, { active: true }, (tab) => resolve(tab || null));
        } catch (_) {
          resolve(null);
        }
      });
    },

    createTab(url, active = true) {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.create(url, active));
      if (!window.chrome?.tabs?.create) {
        window.open(url, '_blank');
        return Promise.resolve(null);
      }
      return new Promise((resolve) => {
        try {
          chrome.tabs.create({ url, active }, (tab) => resolve(tab || null));
        } catch (_) {
          resolve(null);
        }
      });
    },

    closeTab(tabId) {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.remove(tabId));
      if (!window.chrome?.tabs?.remove) return Promise.resolve();
      return new Promise((resolve) => {
        try {
          chrome.tabs.remove(tabId, () => resolve());
        } catch (_) {
          resolve();
        }
      });
    },

    onChange(handler) {
      if (window.__VP_MOCK_TABS__) {
        window.__VP_MOCK_TABS__.subscribe(handler);
        return;
      }
      if (!window.chrome?.tabs) return;
      const events = ['onCreated', 'onUpdated', 'onRemoved', 'onActivated', 'onAttached', 'onDetached'];
      for (const ev of events) {
        if (chrome.tabs[ev]?.addListener) {
          chrome.tabs[ev].addListener(handler);
        }
      }
    },
  };

  // =========================================================================
  // Estado & Persistência
  // =========================================================================
  function defaultState() {
    return {
      version: 1,
      spaceName: 'Space',
      collapsed: false,
      folders: [],
      rootItems: [],
    };
  }

  function sanitizeFolder(f) {
    return {
      id: typeof f?.id === 'string' ? f.id : uid('fld'),
      name: typeof f?.name === 'string' && f.name.trim() ? f.name.trim() : 'Nova pasta',
      color: typeof f?.color === 'string' ? f.color : '',
      collapsed: Boolean(f?.collapsed),
      items: Array.isArray(f?.items)
        ? f.items
            .filter((it) => it && typeof it.url === 'string' && it.url.trim())
            .map((it) => ({
              id: typeof it.id === 'string' ? it.id : uid('itm'),
              title: typeof it.title === 'string' && it.title.trim() ? it.title.trim() : inferTitleFromUrl(it.url),
              url: it.url.trim(),
              favicon: typeof it.favicon === 'string' ? it.favicon : '',
            }))
        : [],
      subfolders: Array.isArray(f?.subfolders) ? f.subfolders.map(sanitizeFolder) : [],
    };
  }

  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object') return defaultState();
    return {
      version: 1,
      spaceName: typeof raw.spaceName === 'string' && raw.spaceName.trim() ? raw.spaceName.trim() : 'Space',
      collapsed: Boolean(raw.collapsed),
      folders: Array.isArray(raw.folders) ? raw.folders.map(sanitizeFolder) : [],
      rootItems: Array.isArray(raw.rootItems)
        ? raw.rootItems
            .filter((it) => it && typeof it.url === 'string' && it.url.trim())
            .map((it) => ({
              id: typeof it.id === 'string' ? it.id : uid('itm'),
              title: typeof it.title === 'string' && it.title.trim() ? it.title.trim() : inferTitleFromUrl(it.url),
              url: it.url.trim(),
              favicon: typeof it.favicon === 'string' ? it.favicon : '',
            }))
        : [],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return sanitizeState(JSON.parse(raw));
    } catch (_) {
      return defaultState();
    }
  }

  let state = loadState();
  let openTabsByUrl = new Map();
  let activeTabId = null;
  let currentWindowId = null;

  let spaceRoot = null;
  let activeMenu = null;
  let activeModal = null;
  let dragPayload = null;
  let toastTimer = null;
  let layoutRaf = null;
  let tabRefreshTimer = null;
  let outerObserver = null;
  let innerObserver = null;
  let resizeObserver = null;
  let observedTabStrip = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('[VivaldiPasta] Falha ao salvar estado:', err);
    }
  }

  // =========================================================================
  // Helpers de Árvore (Busca, Mutação, Contagem)
  // =========================================================================
  function findFolderRef(folderId, list = state.folders, parent = null) {
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      if (f.id === folderId) return { folder: f, list, index: i, parent };
      const nested = findFolderRef(folderId, f.subfolders, f);
      if (nested) return nested;
    }
    return null;
  }

  function findItemRef(itemId) {
    for (let i = 0; i < state.rootItems.length; i++) {
      if (state.rootItems[i].id === itemId) {
        return { item: state.rootItems[i], list: state.rootItems, index: i, folder: null };
      }
    }
    const walk = (folders) => {
      for (const f of folders) {
        for (let i = 0; i < f.items.length; i++) {
          if (f.items[i].id === itemId) {
            return { item: f.items[i], list: f.items, index: i, folder: f };
          }
        }
        const nested = walk(f.subfolders);
        if (nested) return nested;
      }
      return null;
    };
    return walk(state.folders);
  }

  function isFolderDescendant(ancestorId, targetId) {
    if (ancestorId === targetId) return true;
    const ref = findFolderRef(ancestorId);
    if (!ref) return false;
    const walk = (subfolders) => {
      for (const sf of subfolders) {
        if (sf.id === targetId || walk(sf.subfolders)) return true;
      }
      return false;
    };
    return walk(ref.folder.subfolders);
  }

  function countFolderItems(folder) {
    let total = folder.items.length;
    for (const sf of folder.subfolders) {
      total += countFolderItems(sf);
    }
    return total;
  }

  function countAllFolders(list = state.folders) {
    let count = list.length;
    for (const f of list) count += countAllFolders(f.subfolders);
    return count;
  }

  function countAllItems() {
    let total = state.rootItems.length;
    for (const f of state.folders) total += countFolderItems(f);
    return total;
  }

  function flattenFolders(list = state.folders, depth = 0, out = []) {
    for (const f of list) {
      out.push({ folder: f, depth });
      flattenFolders(f.subfolders, depth + 1, out);
    }
    return out;
  }

  function collectAllItemsInFolder(folder, out = []) {
    for (const it of folder.items) out.push(it);
    for (const sf of folder.subfolders) collectAllItemsInFolder(sf, out);
    return out;
  }

  function setAllFoldersCollapsed(collapsed, list = state.folders) {
    for (const f of list) {
      f.collapsed = collapsed;
      setAllFoldersCollapsed(collapsed, f.subfolders);
    }
  }

  // =========================================================================
  // Toast & Menus / Modais (sem window.prompt / alert)
  // =========================================================================
  function getPortalRoot() {
    return document.getElementById('browser') || document.body;
  }

  function showToast(message) {
    const host = getPortalRoot();
    let el = document.getElementById('vp-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'vp-toast';
      el.className = 'vp-toast';
      host.appendChild(el);
    } else if (el.parentNode !== host) {
      host.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('vp-toast-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('vp-toast-visible');
    }, 2400);
  }

  function closeMenus() {
    if (activeMenu) {
      activeMenu.remove();
      activeMenu = null;
    }
  }

  function closeModal() {
    if (activeModal) {
      activeModal.remove();
      activeModal = null;
    }
  }

  function openContextMenu(x, y, builder) {
    closeMenus();
    const menu = document.createElement('div');
    menu.className = 'vp-menu';
    menu.addEventListener('mousedown', (e) => e.stopPropagation());
    menu.addEventListener('click', (e) => e.stopPropagation());
    menu.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });

    builder(menu);
    getPortalRoot().appendChild(menu);

    // Mantém o menu dentro da viewport
    const rect = menu.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width - 8;
    const maxY = window.innerHeight - rect.height - 8;
    menu.style.left = `${Math.max(8, Math.min(x, maxX))}px`;
    menu.style.top = `${Math.max(8, Math.min(y, maxY))}px`;

    activeMenu = menu;
  }

  function createMenuItem(iconHtml, label, onClick, danger = false) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vp-menu-item' + (danger ? ' vp-danger' : '');
    btn.innerHTML = `${iconHtml}<span></span>`;
    btn.querySelector('span').textContent = label;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMenus();
      onClick();
    });
    return btn;
  }

  function createMenuSep() {
    const sep = document.createElement('div');
    sep.className = 'vp-menu-sep';
    return sep;
  }

  // =========================================================================
  // Ações de Abas (Abrir, Focar, Fechar, Adicionar)
  // =========================================================================
  async function refreshOpenTabs() {
    const tabs = await tabsApi.queryCurrentWindow();
    const nextMap = new Map();
    let nextActiveId = null;

    for (const tab of tabs) {
      if (tab.active) nextActiveId = tab.id;
      const key = normalizeUrl(tab.url || tab.pendingUrl || '');
      if (key) {
        // Prioriza a aba ativa caso haja duplicatas da mesma URL
        if (!nextMap.has(key) || tab.active) {
          nextMap.set(key, tab);
        }
      }
    }

    openTabsByUrl = nextMap;
    activeTabId = nextActiveId;
    syncItemOpenStates();
  }

  function scheduleTabRefresh() {
    clearTimeout(tabRefreshTimer);
    tabRefreshTimer = setTimeout(() => {
      refreshOpenTabs();
    }, 70);
  }

  function syncItemOpenStates() {
    if (!spaceRoot) return;
    const rows = spaceRoot.querySelectorAll('.vp-item-row[data-url-key]');
    for (const row of rows) {
      const key = row.dataset.urlKey;
      const openTab = key ? openTabsByUrl.get(key) : null;
      const isOpen = Boolean(openTab);
      const isActive = Boolean(openTab && openTab.id === activeTabId);

      row.classList.toggle('vp-item-open', isOpen);
      row.classList.toggle('vp-item-unloaded', !isOpen);
      row.classList.toggle('vp-item-active', isActive);

      const unloadBtn = row.querySelector('.vp-unload-btn');
      if (unloadBtn) {
        unloadBtn.style.display = isOpen ? 'inline-flex' : 'none';
      }
    }
  }

  async function openOrFocusItem(item, openInBackground = false) {
    const key = normalizeUrl(item.url);
    const existing = openTabsByUrl.get(key);
    if (existing && !openInBackground) {
      await tabsApi.activateTab(existing.id);
      scheduleTabRefresh();
      return;
    }
    await tabsApi.createTab(item.url, !openInBackground);
    scheduleTabRefresh();
  }

  async function unloadItemTab(item) {
    const key = normalizeUrl(item.url);
    const existing = openTabsByUrl.get(key);
    if (!existing) return;
    await tabsApi.closeTab(existing.id);
    showToast(`Aba fechada (mantida no Space): ${item.title}`);
    scheduleTabRefresh();
  }

  function addItemToTarget(targetFolderId, { title, url, favicon = '' }) {
    const cleanUrl = ensureUrlProtocol(url);
    if (!cleanUrl) return false;

    const targetList = targetFolderId
      ? findFolderRef(targetFolderId)?.folder?.items
      : state.rootItems;
    if (!targetList) return false;

    const norm = normalizeUrl(cleanUrl);
    if (targetList.some((it) => normalizeUrl(it.url) === norm)) {
      showToast('Este item já está nessa pasta.');
      return false;
    }

    const newItem = {
      id: uid('itm'),
      title: (title || '').trim() || inferTitleFromUrl(cleanUrl),
      url: cleanUrl,
      favicon: favicon || '',
    };

    targetList.push(newItem);

    // Garante que o Space e a pasta de destino fiquem expandidos para feedback visual imediato
    state.collapsed = false;
    if (targetFolderId) {
      const ref = findFolderRef(targetFolderId);
      if (ref) ref.folder.collapsed = false;
    }

    saveState();
    renderSpace();
    return true;
  }

  async function addActiveTabToTarget(targetFolderId) {
    const tab = await tabsApi.getActiveTab();
    if (!tab || !(tab.url || tab.pendingUrl)) {
      showToast('Nenhuma aba ativa encontrada.');
      return;
    }
    const url = tab.url || tab.pendingUrl;
    const ok = addItemToTarget(targetFolderId, {
      title: tab.title || inferTitleFromUrl(url),
      url,
      favicon: isPdfUrl(url) || isLocalFileUrl(url) ? '' : tab.favIconUrl || '',
    });
    if (ok) {
      const targetName = targetFolderId
        ? findFolderRef(targetFolderId)?.folder?.name || 'pasta'
        : state.spaceName;
      showToast(`Adicionado em "${targetName}"`);
    }
  }

  // =========================================================================
  // Modais: Escolher Abas Abertas, Adicionar/Editar URL, Importar Backup
  // =========================================================================
  async function openTabPickerModal(targetFolderId) {
    closeModal();
    closeMenus();

    const tabs = await tabsApi.queryCurrentWindow();
    const targetName = targetFolderId
      ? findFolderRef(targetFolderId)?.folder?.name || 'Pasta'
      : state.spaceName;

    const backdrop = document.createElement('div');
    backdrop.className = 'vp-modal-backdrop';
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });

    const modal = document.createElement('div');
    modal.className = 'vp-modal';
    modal.addEventListener('click', (e) => e.stopPropagation());

    const selected = new Set();

    modal.innerHTML = `
      <div class="vp-modal-header">
        <h3 class="vp-modal-title">Adicionar abas abertas em "${escapeHtml(targetName)}"</h3>
        <button type="button" class="vp-icon-btn" data-close title="Fechar">${ICONS.close}</button>
      </div>
      <div class="vp-modal-body">
        <div class="vp-tab-picker-list"></div>
      </div>
      <div class="vp-modal-footer">
        <button type="button" class="vp-btn" data-close>Cancelar</button>
        <button type="button" class="vp-btn vp-btn-primary" data-confirm>Adicionar selecionadas</button>
      </div>
    `;

    const listEl = modal.querySelector('.vp-tab-picker-list');
    const validTabs = tabs.filter((t) => t && (t.url || t.pendingUrl));

    if (validTabs.length === 0) {
      listEl.innerHTML = '<div class="vp-empty-state">Nenhuma aba aberta nesta janela.</div>';
    } else {
      for (const tab of validTabs) {
        const url = tab.url || tab.pendingUrl;
        const row = document.createElement('div');
        row.className = 'vp-tab-picker-row';
        if (tab.active) {
          selected.add(tab);
          row.classList.add('vp-picked');
        }

        const iconWrap = buildItemIconElement({
          url,
          favicon: isPdfUrl(url) || isLocalFileUrl(url) ? '' : tab.favIconUrl || '',
        });

        const info = document.createElement('div');
        info.className = 'vp-tab-picker-info';
        const titleEl = document.createElement('div');
        titleEl.className = 'vp-tab-picker-title';
        titleEl.textContent = tab.title || inferTitleFromUrl(url);
        const urlEl = document.createElement('div');
        urlEl.className = 'vp-tab-picker-url';
        urlEl.textContent = url;
        info.append(titleEl, urlEl);

        row.append(iconWrap, info);
        if (isPdfUrl(url)) {
          const badge = document.createElement('span');
          badge.className = 'vp-item-pdf-pill';
          badge.textContent = 'PDF';
          row.appendChild(badge);
        }

        row.addEventListener('click', () => {
          if (selected.has(tab)) {
            selected.delete(tab);
            row.classList.remove('vp-picked');
          } else {
            selected.add(tab);
            row.classList.add('vp-picked');
          }
        });

        listEl.appendChild(row);
      }
    }

    modal.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
    modal.querySelector('[data-confirm]').addEventListener('click', () => {
      let added = 0;
      for (const tab of selected) {
        const url = tab.url || tab.pendingUrl;
        const ok = addItemToTarget(targetFolderId, {
          title: tab.title || inferTitleFromUrl(url),
          url,
          favicon: isPdfUrl(url) || isLocalFileUrl(url) ? '' : tab.favIconUrl || '',
        });
        if (ok) added++;
      }
      closeModal();
      if (added > 0) {
        showToast(`${added} ${added === 1 ? 'item adicionado' : 'itens adicionados'} em "${targetName}"`);
      }
    });

    backdrop.appendChild(modal);
    getPortalRoot().appendChild(backdrop);
    activeModal = backdrop;
  }

  function openUrlModal({ title = 'Adicionar link ou PDF', initialTitle = '', initialUrl = '', onSubmit }) {
    closeModal();
    closeMenus();

    const backdrop = document.createElement('div');
    backdrop.className = 'vp-modal-backdrop';
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });

    const modal = document.createElement('div');
    modal.className = 'vp-modal';
    modal.addEventListener('click', (e) => e.stopPropagation());

    modal.innerHTML = `
      <div class="vp-modal-header">
        <h3 class="vp-modal-title">${escapeHtml(title)}</h3>
        <button type="button" class="vp-icon-btn" data-close title="Fechar">${ICONS.close}</button>
      </div>
      <div class="vp-modal-body">
        <div class="vp-field">
          <label>Endereço (URL do site ou caminho do PDF local, ex: file:///...)</label>
          <input type="text" class="vp-input" data-url placeholder="https://... ou C:\\caminho\\arquivo.pdf" />
        </div>
        <div class="vp-field">
          <label>Nome (opcional)</label>
          <input type="text" class="vp-input" data-title placeholder="Ex: Artigo TCC, Docs, Gmail..." />
        </div>
      </div>
      <div class="vp-modal-footer">
        <button type="button" class="vp-btn" data-close>Cancelar</button>
        <button type="button" class="vp-btn vp-btn-primary" data-confirm>Salvar</button>
      </div>
    `;

    const urlInput = modal.querySelector('[data-url]');
    const titleInput = modal.querySelector('[data-title]');
    urlInput.value = initialUrl;
    titleInput.value = initialTitle;

    const submit = () => {
      const urlVal = ensureUrlProtocol(urlInput.value);
      if (!urlVal) {
        urlInput.focus();
        return;
      }
      onSubmit({
        url: urlVal,
        title: titleInput.value.trim() || inferTitleFromUrl(urlVal),
      });
      closeModal();
    };

    urlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
      if (e.key === 'Escape') closeModal();
    });
    titleInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
      if (e.key === 'Escape') closeModal();
    });

    modal.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
    modal.querySelector('[data-confirm]').addEventListener('click', submit);

    backdrop.appendChild(modal);
    getPortalRoot().appendChild(backdrop);
    activeModal = backdrop;
    setTimeout(() => urlInput.focus(), 20);
  }

  function openImportBackupModal() {
    closeModal();
    closeMenus();

    const backdrop = document.createElement('div');
    backdrop.className = 'vp-modal-backdrop';
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });

    const modal = document.createElement('div');
    modal.className = 'vp-modal';
    modal.addEventListener('click', (e) => e.stopPropagation());

    modal.innerHTML = `
      <div class="vp-modal-header">
        <h3 class="vp-modal-title">Importar backup JSON do Space</h3>
        <button type="button" class="vp-icon-btn" data-close title="Fechar">${ICONS.close}</button>
      </div>
      <div class="vp-modal-body">
        <div class="vp-field">
          <label>Cole o JSON exportado anteriormente:</label>
          <textarea class="vp-textarea" data-json placeholder='{"version":1,"spaceName":"Space","folders":[...]}'></textarea>
        </div>
      </div>
      <div class="vp-modal-footer">
        <button type="button" class="vp-btn" data-close>Cancelar</button>
        <button type="button" class="vp-btn vp-btn-primary" data-confirm>Importar</button>
      </div>
    `;

    const textarea = modal.querySelector('[data-json]');
    modal.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
    modal.querySelector('[data-confirm]').addEventListener('click', () => {
      try {
        const parsed = JSON.parse(textarea.value);
        state = sanitizeState(parsed);
        saveState();
        renderSpace();
        closeModal();
        showToast('Backup importado com sucesso!');
      } catch (_) {
        showToast('JSON inválido. Verifique o conteúdo colado.');
      }
    });

    backdrop.appendChild(modal);
    getPortalRoot().appendChild(backdrop);
    activeModal = backdrop;
    setTimeout(() => textarea.focus(), 20);
  }

  function exportBackup() {
    const json = JSON.stringify(state, null, 2);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(json)
        .then(() => showToast('Backup JSON copiado para a área de transferência!'))
        .catch(() => downloadJsonBackup(json));
    } else {
      downloadJsonBackup(json);
    }
  }

  function downloadJsonBackup(json) {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vivaldi-pasta-backup.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Backup JSON baixado!');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // =========================================================================
  // Inputs Inline (Criar Pasta / Renomear)
  // =========================================================================
  function startInlineCreateFolder(parentFolderId = null) {
    state.collapsed = false;
    if (parentFolderId) {
      const ref = findFolderRef(parentFolderId);
      if (ref) ref.folder.collapsed = false;
    }
    renderSpace();

    const container = parentFolderId
      ? spaceRoot?.querySelector(`.vp-folder[data-folder-id="${parentFolderId}"] > .vp-folder-children`)
      : spaceRoot?.querySelector('.vp-space-body');
    if (!container) return;

    const existing = container.querySelector('.vp-inline-input-wrap');
    if (existing) existing.remove();

    const wrap = document.createElement('div');
    wrap.className = 'vp-inline-input-wrap';

    const icon = document.createElement('span');
    icon.className = 'vp-folder-icon';
    icon.innerHTML = ICONS.folderClosed;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'vp-inline-input';
    input.placeholder = parentFolderId ? 'Nome da subpasta...' : 'Nome da pasta...';

    let finished = false;
    const commit = () => {
      if (finished) return;
      finished = true;
      const name = input.value.trim();
      wrap.remove();
      if (name) {
        const newFolder = {
          id: uid('fld'),
          name,
          color: '',
          collapsed: false,
          items: [],
          subfolders: [],
        };
        if (parentFolderId) {
          const ref = findFolderRef(parentFolderId);
          if (ref) ref.folder.subfolders.push(newFolder);
        } else {
          state.folders.push(newFolder);
        }
        saveState();
        renderSpace();
      } else {
        scheduleLayout();
      }
    };

    const cancel = () => {
      if (finished) return;
      finished = true;
      wrap.remove();
      scheduleLayout();
    };

    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') commit();
      else if (e.key === 'Escape') cancel();
    });
    input.addEventListener('blur', commit);
    wrap.addEventListener('click', (e) => e.stopPropagation());
    wrap.addEventListener('dblclick', (e) => e.stopPropagation());

    wrap.append(icon, input);
    container.prepend(wrap);
    scheduleLayout();
    setTimeout(() => input.focus(), 10);
  }

  function startInlineRename(labelEl, currentName, onCommit) {
    if (!labelEl || !labelEl.parentNode) return;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'vp-inline-input';
    input.value = currentName;

    let done = false;
    const commit = () => {
      if (done) return;
      done = true;
      const next = input.value.trim();
      if (next && next !== currentName) {
        onCommit(next);
      } else {
        renderSpace();
      }
    };
    const cancel = () => {
      if (done) return;
      done = true;
      renderSpace();
    };

    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') commit();
      else if (e.key === 'Escape') cancel();
    });
    input.addEventListener('click', (e) => e.stopPropagation());
    input.addEventListener('dblclick', (e) => e.stopPropagation());
    input.addEventListener('blur', commit);

    labelEl.replaceWith(input);
    input.focus();
    input.select();
  }

  // =========================================================================
  // Drag & Drop (Interno + Links/URLs + Arquivos PDF externos)
  // =========================================================================
  function handleExternalDrop(e, targetFolderId) {
    const dt = e.dataTransfer;
    if (!dt) return false;

    // 1. Arquivos arrastados do sistema (ex: PDFs locais)
    if (dt.files && dt.files.length > 0) {
      let added = 0;
      for (const file of Array.from(dt.files)) {
        if (file.path) {
          const url = ensureUrlProtocol(file.path);
          if (addItemToTarget(targetFolderId, { title: file.name, url })) added++;
        }
      }
      if (added > 0) {
        showToast(`${added} ${added === 1 ? 'arquivo adicionado' : 'arquivos adicionados'}!`);
        return true;
      }
      showToast('Abra o PDF no Vivaldi e clique no "+" da pasta para salvá-lo.');
      return true;
    }

    // 2. URLs / links arrastados da barra de endereço ou de uma página
    const uriList = dt.getData('text/uri-list') || dt.getData('text/plain') || '';
    const urls = uriList
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#') && /^(https?:\/\/|file:\/\/\/|vivaldi:\/\/)/i.test(line));

    if (urls.length > 0) {
      let added = 0;
      for (const url of urls) {
        if (addItemToTarget(targetFolderId, { title: inferTitleFromUrl(url), url })) added++;
      }
      if (added > 0) {
        showToast(`${added} ${added === 1 ? 'link adicionado' : 'links adicionados'}!`);
      }
      return true;
    }

    return false;
  }

  function moveItemToFolder(itemId, targetFolderId, beforeItemId = null) {
    const src = findItemRef(itemId);
    if (!src) return;

    const targetList = targetFolderId
      ? findFolderRef(targetFolderId)?.folder?.items
      : state.rootItems;
    if (!targetList) return;

    // Remove da origem
    const [moved] = src.list.splice(src.index, 1);

    if (beforeItemId) {
      const idx = targetList.findIndex((it) => it.id === beforeItemId);
      if (idx >= 0) {
        targetList.splice(idx, 0, moved);
      } else {
        targetList.push(moved);
      }
    } else {
      targetList.push(moved);
    }

    if (targetFolderId) {
      const ref = findFolderRef(targetFolderId);
      if (ref) ref.folder.collapsed = false;
    }

    saveState();
    renderSpace();
  }

  function moveFolderToTarget(folderId, targetFolderId) {
    if (folderId === targetFolderId) return;
    if (targetFolderId && isFolderDescendant(folderId, targetFolderId)) return;

    const src = findFolderRef(folderId);
    if (!src) return;

    const [moved] = src.list.splice(src.index, 1);
    if (targetFolderId) {
      const dst = findFolderRef(targetFolderId);
      if (dst) {
        dst.folder.subfolders.push(moved);
        dst.folder.collapsed = false;
      }
    } else {
      state.folders.push(moved);
    }

    saveState();
    renderSpace();
  }

  // =========================================================================
  // Renderização da UI do Space
  // =========================================================================
  function buildItemIconElement(item) {
    const wrap = document.createElement('span');
    wrap.className = 'vp-item-favicon-wrap';

    const pdf = isPdfUrl(item.url);
    const localFile = isLocalFileUrl(item.url);

    if (pdf) {
      const svgWrap = document.createElement('span');
      svgWrap.className = 'vp-item-type-svg vp-item-type-pdf';
      svgWrap.innerHTML = ICONS.pdf;
      wrap.appendChild(svgWrap);
    } else if (localFile) {
      const svgWrap = document.createElement('span');
      svgWrap.className = 'vp-item-type-svg vp-item-type-file';
      svgWrap.innerHTML = ICONS.file;
      wrap.appendChild(svgWrap);
    } else {
      const imgSrc = item.favicon || getFallbackFavicon(item.url);
      if (imgSrc) {
        const img = document.createElement('img');
        img.className = 'vp-item-favicon';
        img.src = imgSrc;
        img.alt = '';
        img.decoding = 'async';
        img.addEventListener('error', () => {
          const fallback = document.createElement('span');
          fallback.className = 'vp-item-type-svg vp-item-type-web';
          fallback.innerHTML = ICONS.globe;
          img.replaceWith(fallback);
        });
        wrap.appendChild(img);
      } else {
        const svgWrap = document.createElement('span');
        svgWrap.className = 'vp-item-type-svg vp-item-type-web';
        svgWrap.innerHTML = ICONS.globe;
        wrap.appendChild(svgWrap);
      }
    }

    const dot = document.createElement('span');
    dot.className = 'vp-open-indicator';
    wrap.appendChild(dot);

    return wrap;
  }

  function renderItemRow(item, parentFolderId) {
    const row = document.createElement('div');
    row.className = 'vp-item-row';
    row.draggable = true;
    row.dataset.itemId = item.id;
    row.dataset.urlKey = normalizeUrl(item.url);
    row.title = `${item.title}\n${item.url}`;

    const iconWrap = buildItemIconElement(item);

    const titleEl = document.createElement('span');
    titleEl.className = 'vp-item-title';
    titleEl.textContent = item.title;

    row.append(iconWrap, titleEl);

    if (isPdfUrl(item.url)) {
      const pill = document.createElement('span');
      pill.className = 'vp-item-pdf-pill';
      pill.textContent = 'PDF';
      row.appendChild(pill);
    }

    const actions = document.createElement('div');
    actions.className = 'vp-row-actions';

    // Botão "-" (estilo Zen): fecha a aba aberta sem remover o item da pasta
    const unloadBtn = document.createElement('button');
    unloadBtn.type = 'button';
    unloadBtn.className = 'vp-icon-btn vp-unload-btn';
    unloadBtn.title = 'Fechar aba aberta (manter na pasta)';
    unloadBtn.innerHTML = ICONS.minus;
    unloadBtn.style.display = 'none';
    unloadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      unloadItemTab(item);
    });

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'vp-icon-btn vp-danger';
    removeBtn.title = 'Remover da pasta';
    removeBtn.innerHTML = ICONS.close;
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const ref = findItemRef(item.id);
      if (ref) {
        ref.list.splice(ref.index, 1);
        saveState();
        renderSpace();
      }
    });

    actions.append(unloadBtn, removeBtn);
    row.appendChild(actions);

    // Clique normal abre/foca a aba; Ctrl/Cmd+Clique abre em segundo plano
    row.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('input')) return;
      openOrFocusItem(item, e.ctrlKey || e.metaKey);
    });

    // Clique do meio abre em segundo plano
    row.addEventListener('auxclick', (e) => {
      if (e.button === 1) {
        e.preventDefault();
        e.stopPropagation();
        openOrFocusItem(item, true);
      }
    });

    row.addEventListener('dblclick', (e) => {
      e.stopPropagation();
    });

    // Menu de contexto do item
    row.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const key = normalizeUrl(item.url);
      const isOpen = openTabsByUrl.has(key);

      openContextMenu(e.clientX, e.clientY, (menu) => {
        menu.appendChild(
          createMenuItem(ICONS.external, isOpen ? 'Ir para aba aberta' : 'Abrir aba', () =>
            openOrFocusItem(item, false)
          )
        );
        menu.appendChild(
          createMenuItem(ICONS.plus, 'Abrir em nova aba', () => tabsApi.createTab(item.url, true))
        );
        if (isOpen) {
          menu.appendChild(
            createMenuItem(ICONS.minus, 'Fechar aba (manter na pasta)', () => unloadItemTab(item))
          );
        }
        menu.appendChild(createMenuSep());
        menu.appendChild(
          createMenuItem(ICONS.edit, 'Renomear', () => {
            startInlineRename(titleEl, item.title, (newTitle) => {
              item.title = newTitle;
              saveState();
              renderSpace();
            });
          })
        );
        menu.appendChild(
          createMenuItem(ICONS.link, 'Editar URL / caminho', () => {
            openUrlModal({
              title: 'Editar item',
              initialTitle: item.title,
              initialUrl: item.url,
              onSubmit: ({ title, url }) => {
                item.title = title;
                item.url = url;
                saveState();
                renderSpace();
              },
            });
          })
        );

        const allFolders = flattenFolders();
        if (allFolders.length > 0) {
          menu.appendChild(createMenuSep());
          const moveLbl = document.createElement('div');
          moveLbl.className = 'vp-menu-label';
          moveLbl.textContent = 'Mover para';
          menu.appendChild(moveLbl);

          if (parentFolderId !== null) {
            menu.appendChild(
              createMenuItem(ICONS.space, `${state.spaceName} (raiz)`, () =>
                moveItemToFolder(item.id, null)
              )
            );
          }
          for (const { folder, depth } of allFolders) {
            if (folder.id === parentFolderId) continue;
            const prefix = depth > 0 ? `${'— '.repeat(depth)}` : '';
            menu.appendChild(
              createMenuItem(ICONS.folderClosed, `${prefix}${folder.name}`, () =>
                moveItemToFolder(item.id, folder.id)
              )
            );
          }
        }

        menu.appendChild(createMenuSep());
        menu.appendChild(
          createMenuItem(
            ICONS.trash,
            'Remover da pasta',
            () => {
              const ref = findItemRef(item.id);
              if (ref) {
                ref.list.splice(ref.index, 1);
                saveState();
                renderSpace();
              }
            },
            true
          )
        );
      });
    });

    // Drag & Drop do item
    row.addEventListener('dragstart', (e) => {
      e.stopPropagation();
      dragPayload = { type: 'item', id: item.id };
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', item.url);
    });

    row.addEventListener('dragend', () => {
      dragPayload = null;
      clearDragOverStyles();
    });

    row.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      row.classList.add('vp-drag-over');
    });

    row.addEventListener('dragleave', () => {
      row.classList.remove('vp-drag-over');
    });

    row.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      clearDragOverStyles();
      if (dragPayload?.type === 'item' && dragPayload.id !== item.id) {
        moveItemToFolder(dragPayload.id, parentFolderId, item.id);
      } else if (!dragPayload) {
        handleExternalDrop(e, parentFolderId);
      }
    });

    return row;
  }

  function renderFolder(folder) {
    const wrap = document.createElement('div');
    wrap.className = 'vp-folder' + (folder.collapsed ? ' vp-folder-collapsed' : '');
    wrap.dataset.folderId = folder.id;

    const row = document.createElement('div');
    row.className = 'vp-folder-row';
    row.draggable = true;
    if (folder.color) {
      row.style.setProperty('--vp-folder-color', folder.color);
    }

    const icon = document.createElement('span');
    icon.className = 'vp-folder-icon';
    icon.innerHTML = folder.collapsed ? ICONS.folderClosed : ICONS.folderOpen;

    const label = document.createElement('span');
    label.className = 'vp-folder-label';
    label.textContent = folder.name;

    const count = countFolderItems(folder);
    const badge = document.createElement('span');
    badge.className = 'vp-folder-badge';
    badge.textContent = count > 0 ? String(count) : '';

    const actions = document.createElement('div');
    actions.className = 'vp-row-actions';

    // Botão "+" direto na pasta: salva a aba/PDF ativo atual com 1 clique!
    const addCurrentBtn = document.createElement('button');
    addCurrentBtn.type = 'button';
    addCurrentBtn.className = 'vp-icon-btn';
    addCurrentBtn.title = 'Salvar aba / PDF atual nesta pasta';
    addCurrentBtn.innerHTML = ICONS.plus;
    addCurrentBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      addActiveTabToTarget(folder.id);
    });

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'vp-icon-btn';
    moreBtn.title = 'Opções da pasta';
    moreBtn.innerHTML = ICONS.dots;
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const rect = moreBtn.getBoundingClientRect();
      openFolderContextMenu(folder, label, rect.left, rect.bottom + 4);
    });

    actions.append(addCurrentBtn, moreBtn);
    row.append(icon, label, badge, actions);

    // Clique na pasta alterna expandir / recolher
    row.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('input')) return;
      folder.collapsed = !folder.collapsed;
      saveState();
      renderSpace();
    });

    row.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      startInlineRename(label, folder.name, (newName) => {
        folder.name = newName;
        saveState();
        renderSpace();
      });
    });

    row.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openFolderContextMenu(folder, label, e.clientX, e.clientY);
    });

    // Drag & Drop da pasta
    row.addEventListener('dragstart', (e) => {
      e.stopPropagation();
      dragPayload = { type: 'folder', id: folder.id };
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', folder.name);
    });

    row.addEventListener('dragend', () => {
      dragPayload = null;
      clearDragOverStyles();
    });

    row.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      row.classList.add('vp-drag-over');
    });

    row.addEventListener('dragleave', () => {
      row.classList.remove('vp-drag-over');
    });

    row.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      clearDragOverStyles();
      if (dragPayload?.type === 'item') {
        moveItemToFolder(dragPayload.id, folder.id);
      } else if (dragPayload?.type === 'folder') {
        moveFolderToTarget(dragPayload.id, folder.id);
      } else {
        handleExternalDrop(e, folder.id);
      }
    });

    // Filhos da pasta (subpastas + itens)
    const children = document.createElement('div');
    children.className = 'vp-folder-children';

    for (const sf of folder.subfolders) {
      children.appendChild(renderFolder(sf));
    }

    for (const item of folder.items) {
      children.appendChild(renderItemRow(item, folder.id));
    }

    if (folder.subfolders.length === 0 && folder.items.length === 0) {
      const hint = document.createElement('div');
      hint.className = 'vp-folder-empty-hint';
      hint.textContent = '+ Salvar aba ou PDF atual aqui';
      hint.addEventListener('click', (e) => {
        e.stopPropagation();
        addActiveTabToTarget(folder.id);
      });
      hint.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        row.classList.add('vp-drag-over');
      });
      hint.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        clearDragOverStyles();
        if (dragPayload?.type === 'item') moveItemToFolder(dragPayload.id, folder.id);
        else if (dragPayload?.type === 'folder') moveFolderToTarget(dragPayload.id, folder.id);
        else handleExternalDrop(e, folder.id);
      });
      children.appendChild(hint);
    }

    wrap.append(row, children);
    return wrap;
  }

  function openFolderContextMenu(folder, labelEl, x, y) {
    openContextMenu(x, y, (menu) => {
      menu.appendChild(
        createMenuItem(ICONS.plus, 'Salvar aba / PDF atual', () => addActiveTabToTarget(folder.id))
      );
      menu.appendChild(
        createMenuItem(ICONS.tabs, 'Escolher entre abas abertas...', () =>
          openTabPickerModal(folder.id)
        )
      );
      menu.appendChild(
        createMenuItem(ICONS.link, 'Adicionar URL / PDF manual...', () => {
          openUrlModal({
            title: `Adicionar em "${folder.name}"`,
            onSubmit: (data) => addItemToTarget(folder.id, data),
          });
        })
      );
      menu.appendChild(
        createMenuItem(ICONS.folderPlus, 'Nova subpasta', () => startInlineCreateFolder(folder.id))
      );

      const allItems = collectAllItemsInFolder(folder);
      if (allItems.length > 0) {
        menu.appendChild(createMenuSep());
        menu.appendChild(
          createMenuItem(ICONS.external, `Abrir todos (${allItems.length})`, async () => {
            for (const it of allItems) {
              await tabsApi.createTab(it.url, false);
            }
            scheduleTabRefresh();
          })
        );
      }

      menu.appendChild(createMenuSep());
      menu.appendChild(
        createMenuItem(ICONS.edit, 'Renomear pasta', () => {
          startInlineRename(labelEl, folder.name, (newName) => {
            folder.name = newName;
            saveState();
            renderSpace();
          });
        })
      );

      // Seletor de cor da pasta
      const colorLbl = document.createElement('div');
      colorLbl.className = 'vp-menu-label';
      colorLbl.textContent = 'Cor da pasta';
      menu.appendChild(colorLbl);

      const swatchRow = document.createElement('div');
      swatchRow.className = 'vp-color-row';
      for (const c of FOLDER_COLORS) {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = 'vp-color-swatch' + (folder.color === c.value ? ' vp-selected' : '');
        sw.title = c.name;
        sw.style.background = c.value || 'var(--vp-fg-muted)';
        sw.addEventListener('click', (e) => {
          e.stopPropagation();
          folder.color = c.value;
          saveState();
          closeMenus();
          renderSpace();
        });
        swatchRow.appendChild(sw);
      }
      menu.appendChild(swatchRow);

      menu.appendChild(createMenuSep());
      menu.appendChild(
        createMenuItem(
          ICONS.trash,
          'Excluir pasta',
          () => {
            const ref = findFolderRef(folder.id);
            if (ref) {
              ref.list.splice(ref.index, 1);
              saveState();
              renderSpace();
              showToast(`Pasta "${folder.name}" removida`);
            }
          },
          true
        )
      );
    });
  }

  function openSpaceContextMenu(nameEl, x, y) {
    openContextMenu(x, y, (menu) => {
      menu.appendChild(
        createMenuItem(ICONS.folderPlus, 'Nova pasta', () => startInlineCreateFolder(null))
      );
      menu.appendChild(
        createMenuItem(ICONS.plus, 'Salvar aba / PDF atual no Space', () =>
          addActiveTabToTarget(null)
        )
      );
      menu.appendChild(
        createMenuItem(ICONS.tabs, 'Escolher entre abas abertas...', () => openTabPickerModal(null))
      );
      menu.appendChild(
        createMenuItem(ICONS.link, 'Adicionar URL / PDF manual...', () => {
          openUrlModal({
            title: `Adicionar em "${state.spaceName}"`,
            onSubmit: (data) => addItemToTarget(null, data),
          });
        })
      );
      menu.appendChild(createMenuSep());
      menu.appendChild(
        createMenuItem(ICONS.edit, 'Renomear Space', () => {
          startInlineRename(nameEl, state.spaceName, (newName) => {
            state.spaceName = newName;
            saveState();
            renderSpace();
          });
        })
      );
      if (state.folders.length > 0) {
        const anyOpen = state.folders.some((f) => !f.collapsed);
        menu.appendChild(
          createMenuItem(
            ICONS.collapseAll,
            anyOpen ? 'Recolher todas as pastas' : 'Expandir todas as pastas',
            () => {
              setAllFoldersCollapsed(anyOpen);
              saveState();
              renderSpace();
            }
          )
        );
      }
      menu.appendChild(createMenuSep());
      menu.appendChild(createMenuItem(ICONS.download, 'Exportar backup (JSON)', exportBackup));
      menu.appendChild(
        createMenuItem(ICONS.upload, 'Importar backup (JSON)', openImportBackupModal)
      );
    });
  }

  function clearDragOverStyles() {
    if (!spaceRoot) return;
    spaceRoot.querySelectorAll('.vp-drag-over').forEach((el) => el.classList.remove('vp-drag-over'));
  }

  function renderSpace() {
    if (!spaceRoot) return;

    spaceRoot.classList.toggle('vp-is-collapsed', state.collapsed);
    spaceRoot.innerHTML = '';

    // 1. Cabeçalho "Space" (clicável para minimizar/maximizar)
    const header = document.createElement('div');
    header.className = 'vp-space-header';
    header.title = state.collapsed
      ? 'Clique para maximizar o Space'
      : 'Clique para minimizar o Space';

    const titleGroup = document.createElement('div');
    titleGroup.className = 'vp-space-title-group';

    const spaceIcon = document.createElement('span');
    spaceIcon.className = 'vp-space-icon';
    spaceIcon.textContent = '💫';

    const nameEl = document.createElement('span');
    nameEl.className = 'vp-space-name';
    nameEl.textContent = state.spaceName;

    const chevron = document.createElement('span');
    chevron.className = 'vp-chevron';
    chevron.innerHTML = ICONS.chevron;

    titleGroup.append(spaceIcon, nameEl, chevron);

    const folderCount = countAllFolders();
    const itemCount = countAllItems();
    if (state.collapsed && (folderCount > 0 || itemCount > 0)) {
      const countBadge = document.createElement('span');
      countBadge.className = 'vp-space-count';
      countBadge.textContent = String(folderCount || itemCount);
      titleGroup.appendChild(countBadge);
    }

    const actions = document.createElement('div');
    actions.className = 'vp-actions';

    const newFolderBtn = document.createElement('button');
    newFolderBtn.type = 'button';
    newFolderBtn.className = 'vp-icon-btn';
    newFolderBtn.title = 'Nova pasta no Space';
    newFolderBtn.innerHTML = ICONS.folderPlus;
    newFolderBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      startInlineCreateFolder(null);
    });

    const menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.className = 'vp-icon-btn';
    menuBtn.title = 'Opções do Space';
    menuBtn.innerHTML = ICONS.dots;
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const rect = menuBtn.getBoundingClientRect();
      openSpaceContextMenu(nameEl, rect.left, rect.bottom + 4);
    });

    actions.append(newFolderBtn, menuBtn);
    header.append(titleGroup, actions);

    // Toggle minimizar / maximizar Space
    header.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('input')) return;
      state.collapsed = !state.collapsed;
      saveState();
      renderSpace();
    });

    header.addEventListener('dblclick', (e) => e.stopPropagation());
    header.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openSpaceContextMenu(nameEl, e.clientX, e.clientY);
    });

    // Permitir soltar itens/pastas no cabeçalho para mover à raiz do Space
    header.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      header.classList.add('vp-drag-over');
    });
    header.addEventListener('dragleave', () => header.classList.remove('vp-drag-over'));
    header.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      clearDragOverStyles();
      if (dragPayload?.type === 'item') moveItemToFolder(dragPayload.id, null);
      else if (dragPayload?.type === 'folder') moveFolderToTarget(dragPayload.id, null);
      else handleExternalDrop(e, null);
    });

    // 2. Corpo do Space (pastas + itens soltos)
    const body = document.createElement('div');
    body.className = 'vp-space-body vp-root-dropzone';

    body.addEventListener('dragover', (e) => {
      if (e.target === body) {
        e.preventDefault();
        e.stopPropagation();
        body.classList.add('vp-drag-over');
      }
    });
    body.addEventListener('dragleave', (e) => {
      if (e.target === body) body.classList.remove('vp-drag-over');
    });
    body.addEventListener('drop', (e) => {
      if (e.target === body) {
        e.preventDefault();
        e.stopPropagation();
        clearDragOverStyles();
        if (dragPayload?.type === 'item') moveItemToFolder(dragPayload.id, null);
        else if (dragPayload?.type === 'folder') moveFolderToTarget(dragPayload.id, null);
        else handleExternalDrop(e, null);
      }
    });

    for (const folder of state.folders) {
      body.appendChild(renderFolder(folder));
    }

    for (const item of state.rootItems) {
      body.appendChild(renderItemRow(item, null));
    }

    if (state.folders.length === 0 && state.rootItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'vp-empty-state';
      empty.innerHTML = `<span>Nova pasta (sites, PDFs...)</span>${ICONS.folderPlus}`;
      empty.addEventListener('click', (e) => {
        e.stopPropagation();
        startInlineCreateFolder(null);
      });

      empty.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        empty.classList.add('vp-drag-over');
      });
      empty.addEventListener('dragleave', () => empty.classList.remove('vp-drag-over'));
      empty.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        clearDragOverStyles();
        handleExternalDrop(e, null);
      });

      body.appendChild(empty);
    }

    spaceRoot.append(header, body);
    syncItemOpenStates();
    scheduleLayout();
  }

  // =========================================================================
  // Motor de Posicionamento (Abaixo dos apps fixados e acima das abas)
  // =========================================================================
  function getTabStrip() {
    const strips = Array.from(document.querySelectorAll('#tabs-container .tab-strip'));
    if (strips.length === 0) return null;
    if (strips.length === 1) return strips[0];
    // Em Vivaldi 8.3+, há uma .tab-strip separada para fixadas e outra para abas normais.
    // Escolhe a .tab-strip que contém abas normais e não abas fixadas.
    const normalStrip = strips.find((s) => {
      const hasPinned = Boolean(s.querySelector('.is-pinned, .tab.pinned'));
      const hasNormal = Boolean(s.querySelector('.tab-position:not(.is-pinned), .tab:not(.pinned)'));
      return hasNormal && !hasPinned;
    });
    if (normalStrip) return normalStrip;
    const withoutPinned = strips.find(
      (s) => !s.querySelector('.is-pinned, .tab.pinned') && !/pinned/i.test(s.className)
    );
    return withoutPinned || strips[strips.length - 1];
  }

  function isVerticalTabBar() {
    const browser = document.getElementById('browser');
    const tabsContainer = document.getElementById('tabs-container');
    if (!browser && !tabsContainer) return false;
    return Boolean(
      browser?.classList.contains('tabs-left') ||
        browser?.classList.contains('tabs-right') ||
        tabsContainer?.classList.contains('left') ||
        tabsContainer?.classList.contains('right')
    );
  }

  function updateScrollSpacer(tabStrip, stripRect, scrollTop) {
    let spacer = tabStrip.querySelector('#vp-scroll-spacer');
    if (!spacer) {
      spacer = document.createElement('div');
      spacer.id = 'vp-scroll-spacer';
      tabStrip.appendChild(spacer);
    }

    let maxBottom = 0;
    const candidates = tabStrip.querySelectorAll(
      '.tab-position, .toolbar-tabbar-after, .newtab, .button-toolbar.newtab, #vp-space-root'
    );
    for (const el of candidates) {
      const r = el.getBoundingClientRect();
      if (r.height === 0) continue;
      const bottom = r.bottom - stripRect.top + scrollTop;
      if (bottom > maxBottom) maxBottom = bottom;
    }

    spacer.style.top = `${Math.ceil(maxBottom + 16)}px`;
  }

  function clearInsideStripMode(tabStrip) {
    tabStrip.classList.remove('vp-abs-mode', 'vp-flow-mode');
    tabStrip.style.removeProperty('--vp-space-top');
    tabStrip.style.removeProperty('--vp-space-offset');
    const spacer = tabStrip.querySelector('#vp-scroll-spacer');
    if (spacer) spacer.remove();
  }

  function findTabsContainerInsertBefore(tabsContainer, normalTabStrip) {
    const normalHost = normalTabStrip.closest('#tabs-container > *');
    const directChildren = Array.from(tabsContainer.children).filter((el) => el !== spaceRoot);

    // Procura um filho direto de #tabs-container que contenha os apps fixados (separado das abas normais)
    const pinnedHost = directChildren.find(
      (el) =>
        el !== normalHost &&
        (/pinned/i.test(el.className || '') || Boolean(el.querySelector('.is-pinned, .tab.pinned')))
    );

    if (pinnedHost) {
      let next = pinnedHost.nextElementSibling;
      while (next === spaceRoot) next = next.nextElementSibling;
      return next;
    }
    return normalHost;
  }

  function computeLayout() {
    layoutRaf = null;
    const tabsContainer = document.getElementById('tabs-container');
    const tabStrip = getTabStrip();
    if (!tabsContainer || !tabStrip || !spaceRoot) return;

    if (!isVerticalTabBar()) {
      spaceRoot.classList.remove('vp-sibling-mode');
      clearInsideStripMode(tabStrip);
      return;
    }

    const allTabPositions = Array.from(tabStrip.querySelectorAll('.tab-position'));
    const pinnedPositions = allTabPositions.filter(
      (el) => el.classList.contains('is-pinned') || Boolean(el.querySelector('.tab.pinned'))
    );
    const unpinnedPositions = allTabPositions.filter(
      (el) => !el.classList.contains('is-pinned') && !el.querySelector('.tab.pinned')
    );

    // MODO 1 (Vivaldi 7.6+ / 8.3+ ou quando não há abas fixadas dentro da .tab-strip normal):
    // Monta SEMPRE como filho direto de #tabs-container (nunca dentro de .resize!),
    // posicionando logo após o container de fixados e antes das abas normais.
    if (pinnedPositions.length === 0) {
      const beforeNode = findTabsContainerInsertBefore(tabsContainer, tabStrip);
      clearInsideStripMode(tabStrip);
      spaceRoot.classList.add('vp-sibling-mode');
      if (spaceRoot.parentNode !== tabsContainer || spaceRoot.nextElementSibling !== beforeNode) {
        tabsContainer.insertBefore(spaceRoot, beforeNode || null);
      }
      return;
    }

    // MODO 2/3 (Vivaldi clássico onde abas fixadas ficam dentro da mesma .tab-strip)
    spaceRoot.classList.remove('vp-sibling-mode');
    if (spaceRoot.parentNode !== tabStrip) {
      tabStrip.appendChild(spaceRoot);
    }

    const sampleTab = unpinnedPositions[0] || pinnedPositions[0];
    const isAbsolute = sampleTab ? getComputedStyle(sampleTab).position === 'absolute' : true;

    if (!isAbsolute) {
      // Modo flex/grid (compatibilidade com mods como Phi ou grade de ícones fixados)
      tabStrip.classList.remove('vp-abs-mode');
      tabStrip.classList.add('vp-flow-mode');
      tabStrip.style.removeProperty('--vp-space-top');
      tabStrip.style.removeProperty('--vp-space-offset');

      const firstUnpinnedTopChild = unpinnedPositions[0]
        ? unpinnedPositions[0].closest('.tab-strip > *')
        : tabStrip.querySelector(':scope > .toolbar-tabbar-after, :scope > .newtab, :scope > .button-toolbar.newtab');

      if (firstUnpinnedTopChild && firstUnpinnedTopChild.parentNode === tabStrip) {
        if (spaceRoot.nextSibling !== firstUnpinnedTopChild) {
          tabStrip.insertBefore(spaceRoot, firstUnpinnedTopChild);
        }
      }
      return;
    }

    // Modo padrão Vivaldi clássico (position: absolute + --PositionY)
    tabStrip.classList.remove('vp-flow-mode');
    tabStrip.classList.add('vp-abs-mode');

    const stripRect = tabStrip.getBoundingClientRect();
    const scrollTop = tabStrip.scrollTop;

    // 1. Descobre exatamente onde terminam os apps fixados (pinned tabs)
    let pinnedBottom = 0;
    for (const el of pinnedPositions) {
      const r = el.getBoundingClientRect();
      if (r.height === 0) continue;
      const bottom = r.bottom - stripRect.top + scrollTop;
      if (bottom > pinnedBottom) pinnedBottom = bottom;
    }

    // 2. Descobre o topo natural das abas normais (descontando nosso offset atual)
    const currentOffset = parseFloat(tabStrip.style.getPropertyValue('--vp-space-offset')) || 0;
    let naturalUnpinnedTop = pinnedBottom;

    const shiftTargets =
      unpinnedPositions.length > 0
        ? unpinnedPositions
        : Array.from(
            tabStrip.querySelectorAll(
              ':scope > .toolbar-tabbar-after, :scope > .newtab, :scope > .button-toolbar.newtab'
            )
          );

    if (shiftTargets.length > 0) {
      let minTop = Infinity;
      for (const el of shiftTargets) {
        const r = el.getBoundingClientRect();
        if (r.height === 0) continue;
        const naturalTop = r.top - stripRect.top + scrollTop - currentOffset;
        if (naturalTop < minTop) minTop = naturalTop;
      }
      if (Number.isFinite(minTop) && minTop >= pinnedBottom - 2) {
        naturalUnpinnedTop = minTop;
      }
    }

    const spaceTop = pinnedBottom > 0 ? Math.round(pinnedBottom + 6) : 4;
    const spaceHeight = Math.ceil(spaceRoot.getBoundingClientRect().height);
    const desiredUnpinnedTop = spaceTop + spaceHeight + 8;
    const neededOffset = Math.max(0, Math.round(desiredUnpinnedTop - naturalUnpinnedTop));

    tabStrip.style.setProperty('--vp-space-top', `${spaceTop}px`);
    tabStrip.style.setProperty('--vp-space-offset', `${neededOffset}px`);

    updateScrollSpacer(tabStrip, stripRect, scrollTop);
  }

  function scheduleLayout() {
    if (layoutRaf !== null) return;
    layoutRaf = requestAnimationFrame(computeLayout);
  }

  // =========================================================================
  // Montagem & Observadores (sobrevive a troca de Workspaces e lado das abas)
  // =========================================================================
  function mountIfNeeded() {
    const tabsContainer = document.getElementById('tabs-container');
    const tabStrip = getTabStrip();
    if (!tabsContainer || !tabStrip) return false;

    if (!spaceRoot) {
      spaceRoot = document.createElement('section');
      spaceRoot.id = 'vp-space-root';
      spaceRoot.setAttribute('aria-label', 'VivaldiPasta Space');

      // Impede o Vivaldi de interpretar cliques/duplo clique no Space como "abrir nova aba"
      spaceRoot.addEventListener('dblclick', (e) => e.stopPropagation());
      spaceRoot.addEventListener('auxclick', (e) => e.stopPropagation());
      spaceRoot.addEventListener('click', (e) => e.stopPropagation());

      renderSpace();
    }

    if (!document.contains(spaceRoot)) {
      const beforeNode = findTabsContainerInsertBefore(tabsContainer, tabStrip);
      tabsContainer.insertBefore(spaceRoot, beforeNode || null);
    }

    if (observedTabStrip !== tabStrip) {
      if (innerObserver) innerObserver.disconnect();
      if (resizeObserver) resizeObserver.disconnect();

      observedTabStrip = tabStrip;

      innerObserver = new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.target === spaceRoot || spaceRoot.contains(m.target)) continue;
          if (m.target.id === 'vp-scroll-spacer') continue;
          scheduleLayout();
          break;
        }
      });

      innerObserver.observe(tabStrip, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style'],
      });

      resizeObserver = new ResizeObserver(() => scheduleLayout());
      resizeObserver.observe(spaceRoot);
      resizeObserver.observe(tabStrip);
    }

    scheduleLayout();
    return true;
  }

  async function init() {
    ensureCssLoaded();
    currentWindowId = await tabsApi.getCurrentWindowId();

    // Fecha menus ao clicar fora ou apertar Escape
    document.addEventListener('mousedown', (e) => {
      if (activeMenu && !activeMenu.contains(e.target)) closeMenus();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMenus();
        closeModal();
      }
    });

    // Sincroniza entre múltiplas janelas do Vivaldi
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) {
        state = loadState();
        renderSpace();
      }
    });

    // Atualiza indicadores de abas abertas/ativas em tempo real
    tabsApi.onChange((...args) => {
      // Se tiver informação de windowId em eventos de aba, filtra quando possível
      const maybeTab = args.find((a) => a && typeof a === 'object' && 'windowId' in a);
      if (currentWindowId && maybeTab && maybeTab.windowId && maybeTab.windowId !== currentWindowId) {
        return;
      }
      scheduleTabRefresh();
    });

    // Observador externo para detectar inicialização do Vivaldi, troca de posição (left/right/top) e troca de Workspace
    const waitAndObserve = () => {
      const browser = document.getElementById('browser');
      if (!browser || !getTabStrip()) {
        setTimeout(waitAndObserve, 250);
        return;
      }

      mountIfNeeded();
      refreshOpenTabs();

      outerObserver = new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (spaceRoot && (m.target === spaceRoot || spaceRoot.contains(m.target))) continue;
          if (!spaceRoot || !document.contains(spaceRoot) || getTabStrip() !== observedTabStrip) {
            mountIfNeeded();
          } else {
            scheduleLayout();
          }
          break;
        }
      });

      // Observa troca de lado da barra (tabs-left / tabs-right / tabs-top / tabs-bottom)
      outerObserver.observe(browser, {
        attributes: true,
        attributeFilter: ['class'],
      });

      // Observa reconstrução da .tab-strip (ex: troca de Área de Trabalho / Workspace)
      const tabbarHost =
        document.getElementById('tabs-tabbar-container') ||
        document.getElementById('tabs-container') ||
        browser;
      outerObserver.observe(tabbarHost, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class'],
      });

      window.addEventListener('resize', scheduleLayout);
    };

    waitAndObserve();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
