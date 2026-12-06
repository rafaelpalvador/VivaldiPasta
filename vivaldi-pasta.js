/**
 * VivaldiPasta v2 — True Zen Browser Sidebar & Tab Folders for Vivaldi
 *
 * Implementa na barra lateral vertical do Vivaldi a experiência real do Zen Browser:
 *  - Essentials (Apps Fixados em grade compacta no topo — arraste abas para fixar/desafixar)
 *  - 💫 Space (minimizável/maximizável) com Pastas & Subpastas de ABAS REAIS:
 *      • Arraste abas abertas (sites, PDFs, etc.) diretamente para dentro ou fora das pastas
 *      • Ao recolher uma pasta, abas inativas ocultam mas a aba ativa/com áudio continua visível
 *      • Botão "−" descarrega a aba para liberar RAM mantendo-a na pasta (igual ao Zen)
 *      • Botão "×" remove da pasta quando descarregada; clique reabre automaticamente
 *      • Restaurar URL original (Reset pinned URL) e descarregar pasta inteira
 *  - Divisor com botão "Clear" (fecha abas normais inativas em 1 clique)
 *  - Lista ao vivo de abas normais (arrastar para reordenar, arrastar para pastas/Essentials, áudio/mudo, PDFs)
 *  - Botão "+ Nova aba"
 */
(() => {
  'use strict';

  if (window.__VIVALDI_PASTA_V2__) return;
  window.__VIVALDI_PASTA_V2__ = true;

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

  const SPACE_ICONS = ['💫', '✨', '🚀', '📚', '💼', '🎯', '🌿', '⚡', '🎨', '🧠'];

  // =========================================================================
  // Ícones SVG (estilo Zen Browser)
  // =========================================================================
  const ICONS = {
    chevron:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>',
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
    pin:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M9.8 2.4l3.8 3.8-1.4 1.4-1-.4-2.4 2.4.4 2-1.2 1.2-2.2-2.2-3 3-.6-.6 3-3-2.2-2.2 1.2-1.2 2 .4 2.4-2.4-.4-1 1.4-1.4z"/></svg>',
    reload:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 8a5 5 0 1 1-1.4-3.5M13 3v2.5h-2.5"/></svg>',
    copy:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.4"/><path d="M10.5 5.5V3.9A1.4 1.4 0 0 0 9.1 2.5H3.9A1.4 1.4 0 0 0 2.5 3.9v5.2a1.4 1.4 0 0 0 1.4 1.4h1.6"/></svg>',
    volumeOn:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.2h2.4L8.2 3.5v9L4.9 9.8H2.5z"/><path d="M10.6 5.8a3.2 3.2 0 0 1 0 4.4M12.4 4.1a5.5 5.5 0 0 1 0 7.8"/></svg>',
    volumeOff:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.2h2.4L8.2 3.5v9L4.9 9.8H2.5z"/><path d="M10.8 6l3 4M13.8 6l-3 4"/></svg>',
    moon:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M12.8 10.2A5.2 5.2 0 0 1 5.8 3.2a5.5 5.5 0 1 0 7 7z"/></svg>',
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
      // mantém original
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
    if (!url) return 'Nova aba';
    if (/^(chrome:\/\/vivaldi-webui\/startpage|vivaldi:\/\/startpage|chrome:\/\/newtab|vivaldi:\/\/newtab)/i.test(url)) {
      return 'Página Inicial';
    }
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
    if (/^[a-zA-Z]:[\\/]/.test(val)) return 'file:///' + val.replace(/\\/g, '/');
    if (val.startsWith('/')) return 'file://' + val;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(val)) return val;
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

  function isUsefulTabTitle(rawTitle) {
    if (!rawTitle || typeof rawTitle !== 'string') return false;
    const t = rawTitle.trim();
    if (!t) return false;
    if (/^(https?|file):\/\//i.test(t)) return false;
    // Evita sobrescrever um título limpo com um hostname cru durante carregamento
    if (!t.includes(' ') && t.includes('.') && !isPdfUrl(t)) return false;
    return true;
  }

  function parseWorkspaceId(tab) {
    const raw = tab?.vivExtData || tab?.extData;
    if (!raw) return null;
    try {
      const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return obj && obj.workspaceId != null && obj.workspaceId !== '' ? String(obj.workspaceId) : null;
    } catch (_) {
      return null;
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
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

  function getPortalRoot() {
    return document.getElementById('browser') || document.body;
  }

  // =========================================================================
  // Adaptador chrome.tabs (Vivaldi nativo + suporte a preview.html local)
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
          chrome.tabs.query({ currentWindow: true }, (tabs) => {
            const list = Array.isArray(tabs) ? tabs : [];
            list.sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
            resolve(list);
          });
        } catch (_) {
          resolve([]);
        }
      });
    },

    activate(tabId) {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.activate(tabId));
      if (!window.chrome?.tabs?.update) return Promise.resolve(null);
      return new Promise((resolve) => {
        try {
          chrome.tabs.update(tabId, { active: true }, (t) => resolve(t || null));
        } catch (_) {
          resolve(null);
        }
      });
    },

    update(tabId, props) {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.update(tabId, props));
      if (!window.chrome?.tabs?.update) return Promise.resolve(null);
      return new Promise((resolve) => {
        try {
          chrome.tabs.update(tabId, props, (t) => resolve(t || null));
        } catch (_) {
          resolve(null);
        }
      });
    },

    create(props = {}) {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.create(props));
      if (!window.chrome?.tabs?.create) return Promise.resolve(null);
      return new Promise((resolve) => {
        try {
          chrome.tabs.create(props, (t) => resolve(t || null));
        } catch (_) {
          resolve(null);
        }
      });
    },

    /**
     * Abre uma nova aba usando o comportamento nativo do Vivaldi (Start Page /
     * página configurada pelo usuário), evitando o chrome://newtab em branco.
     */
    openNativeNewTab() {
      const nativeBtn =
        document.querySelector('#tabs-container .button-toolbar.newtab button') ||
        document.querySelector('#tabs-container .newtab button') ||
        document.querySelector('#tabs-tabbar-container .button-toolbar.newtab button') ||
        document.querySelector('#tabs-tabbar-container .newtab button') ||
        document.querySelector('#browser .button-toolbar.newtab button') ||
        document.querySelector('#browser button[name="NewTab"]');

      if (window.__VP_MOCK_TABS__) {
        if (nativeBtn) {
          nativeBtn.click();
          const latest = window.__VP_MOCK_TABS__.query().find((t) => t.active) || null;
          return Promise.resolve(latest);
        }
        return Promise.resolve(window.__VP_MOCK_TABS__.create({ active: true }));
      }

      if (nativeBtn && window.chrome?.tabs?.onCreated?.addListener) {
        return new Promise((resolve) => {
          let settled = false;
          const finish = (tab) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            chrome.tabs.onCreated.removeListener(onCreated);
            resolve(tab || null);
          };
          const onCreated = (tab) => {
            if (currentWindowId && tab?.windowId && tab.windowId !== currentWindowId) return;
            finish(tab);
          };
          const timer = setTimeout(() => {
            if (!settled) {
              settled = true;
              chrome.tabs.onCreated.removeListener(onCreated);
              this._createVivaldiStartPage().then(resolve);
            }
          }, 260);

          chrome.tabs.onCreated.addListener(onCreated);
          try {
            nativeBtn.click();
          } catch (_) {
            clearTimeout(timer);
            chrome.tabs.onCreated.removeListener(onCreated);
            settled = true;
            this._createVivaldiStartPage().then(resolve);
          }
        });
      }

      return this._createVivaldiStartPage();
    },

    _createVivaldiStartPage() {
      if (window.vivaldi) {
        return this.create({ url: 'chrome://vivaldi-webui/startpage', active: true });
      }
      return this.create({ active: true });
    },

    move(tabId, index) {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.move(tabId, index));
      if (!window.chrome?.tabs?.move) return Promise.resolve(null);
      return new Promise((resolve) => {
        try {
          chrome.tabs.move(tabId, { index }, (t) => resolve(t || null));
        } catch (_) {
          resolve(null);
        }
      });
    },

    remove(tabIds) {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.remove(tabIds));
      if (!window.chrome?.tabs?.remove) return Promise.resolve();
      return new Promise((resolve) => {
        try {
          chrome.tabs.remove(tabIds, () => resolve());
        } catch (_) {
          resolve();
        }
      });
    },

    reload(tabId) {
      if (window.__VP_MOCK_TABS__) return Promise.resolve();
      if (!window.chrome?.tabs?.reload) return Promise.resolve();
      return new Promise((resolve) => {
        try {
          chrome.tabs.reload(tabId, () => resolve());
        } catch (_) {
          resolve();
        }
      });
    },

    duplicate(tabId) {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.duplicate?.(tabId));
      if (!window.chrome?.tabs?.duplicate) return Promise.resolve(null);
      return new Promise((resolve) => {
        try {
          chrome.tabs.duplicate(tabId, (t) => resolve(t || null));
        } catch (_) {
          resolve(null);
        }
      });
    },

    discard(tabId) {
      if (window.__VP_MOCK_TABS__) return Promise.resolve(window.__VP_MOCK_TABS__.discard?.(tabId));
      if (!window.chrome?.tabs?.discard) return Promise.resolve(null);
      return new Promise((resolve) => {
        try {
          chrome.tabs.discard(tabId, (t) => resolve(t || null));
        } catch (_) {
          resolve(null);
        }
      });
    },

    onChange(handler) {
      if (window.__VP_MOCK_TABS__) {
        window.__VP_MOCK_TABS__.subscribe(handler);
        return;
      }
      if (!window.chrome?.tabs) return;
      const events = [
        'onCreated',
        'onUpdated',
        'onRemoved',
        'onActivated',
        'onMoved',
        'onAttached',
        'onDetached',
        'onReplaced',
      ];
      for (const ev of events) {
        if (chrome.tabs[ev]?.addListener) {
          chrome.tabs[ev].addListener(handler);
        }
      }
    },
  };

  // =========================================================================
  // Estado Persistente (Space, Pastas, Abas de Pasta) + Vínculos Vivos (tabId)
  // =========================================================================
  function defaultState() {
    return {
      version: 2,
      spaceName: 'Space',
      spaceIcon: '💫',
      collapsed: false,
      folders: [],
      rootItems: [],
    };
  }

  function sanitizeEntry(it) {
    const url = typeof it?.url === 'string' ? it.url.trim() : '';
    const pinnedUrl = typeof it?.pinnedUrl === 'string' && it.pinnedUrl.trim() ? it.pinnedUrl.trim() : url;
    return {
      id: typeof it?.id === 'string' ? it.id : uid('itm'),
      title: typeof it?.title === 'string' && it.title.trim() ? it.title.trim() : inferTitleFromUrl(url),
      customTitle: Boolean(it?.customTitle),
      url,
      pinnedUrl,
      favicon: typeof it?.favicon === 'string' ? it.favicon : '',
    };
  }

  function sanitizeFolder(f) {
    return {
      id: typeof f?.id === 'string' ? f.id : uid('fld'),
      name: typeof f?.name === 'string' && f.name.trim() ? f.name.trim() : 'Nova pasta',
      color: typeof f?.color === 'string' ? f.color : '',
      collapsed: Boolean(f?.collapsed),
      items: Array.isArray(f?.items)
        ? f.items.filter((it) => it && typeof it.url === 'string' && it.url.trim()).map(sanitizeEntry)
        : [],
      subfolders: Array.isArray(f?.subfolders) ? f.subfolders.map(sanitizeFolder) : [],
    };
  }

  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object') return defaultState();
    return {
      version: 2,
      spaceName: typeof raw.spaceName === 'string' && raw.spaceName.trim() ? raw.spaceName.trim() : 'Space',
      spaceIcon: typeof raw.spaceIcon === 'string' && raw.spaceIcon.trim() ? raw.spaceIcon.trim() : '💫',
      collapsed: Boolean(raw.collapsed),
      folders: Array.isArray(raw.folders) ? raw.folders.map(sanitizeFolder) : [],
      rootItems: Array.isArray(raw.rootItems)
        ? raw.rootItems.filter((it) => it && typeof it.url === 'string' && it.url.trim()).map(sanitizeEntry)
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
  let windowTabs = [];
  let currentWindowId = null;
  let activeWorkspaceId = null;

  // Vínculo ao vivo entre entradas de pasta (entry.id) e abas reais do Chromium (tab.id)
  const entryToTabId = new Map();
  const tabIdToEntryId = new Map();

  let sidebarRoot = null;
  let activeMenu = null;
  let activeModal = null;
  let dragState = null; // { kind: 'normal-tab'|'essential-tab'|'folder-entry'|'folder', tabId?, entryId?, folderId? }
  let toastTimer = null;
  let refreshTimer = null;
  let browserObserver = null;
  let isInlineEditing = false;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('[VivaldiPasta] Falha ao salvar estado:', err);
    }
  }

  // =========================================================================
  // Helpers da Árvore de Pastas & Vínculos com Abas Reais
  // =========================================================================
  function getAllEntries(out = []) {
    for (const it of state.rootItems) out.push(it);
    const walk = (folders) => {
      for (const f of folders) {
        for (const it of f.items) out.push(it);
        walk(f.subfolders);
      }
    };
    walk(state.folders);
    return out;
  }

  function findFolderRef(folderId, list = state.folders, parent = null) {
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      if (f.id === folderId) return { folder: f, list, index: i, parent };
      const nested = findFolderRef(folderId, f.subfolders, f);
      if (nested) return nested;
    }
    return null;
  }

  function findEntryRef(entryId) {
    for (let i = 0; i < state.rootItems.length; i++) {
      if (state.rootItems[i].id === entryId) {
        return { entry: state.rootItems[i], list: state.rootItems, index: i, folder: null };
      }
    }
    const walk = (folders) => {
      for (const f of folders) {
        for (let i = 0; i < f.items.length; i++) {
          if (f.items[i].id === entryId) {
            return { entry: f.items[i], list: f.items, index: i, folder: f };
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

  function flattenFolders(list = state.folders, depth = 0, out = []) {
    for (const f of list) {
      out.push({ folder: f, depth });
      flattenFolders(f.subfolders, depth + 1, out);
    }
    return out;
  }

  function collectFolderEntries(folder, out = []) {
    for (const it of folder.items) out.push(it);
    for (const sf of folder.subfolders) collectFolderEntries(sf, out);
    return out;
  }

  function countFolderEntries(folder) {
    let n = folder.items.length;
    for (const sf of folder.subfolders) n += countFolderEntries(sf);
    return n;
  }

  function setAllFoldersCollapsed(collapsed, list = state.folders) {
    for (const f of list) {
      f.collapsed = collapsed;
      setAllFoldersCollapsed(collapsed, f.subfolders);
    }
  }

  function bindEntryToTab(entryId, tabId) {
    unbindEntry(entryId);
    unbindTab(tabId);
    if (entryId && tabId != null) {
      entryToTabId.set(entryId, tabId);
      tabIdToEntryId.set(tabId, entryId);
    }
  }

  function unbindEntry(entryId) {
    const oldTab = entryToTabId.get(entryId);
    if (oldTab != null) {
      tabIdToEntryId.delete(oldTab);
    }
    entryToTabId.delete(entryId);
  }

  function unbindTab(tabId) {
    const oldEntry = tabIdToEntryId.get(tabId);
    if (oldEntry) {
      entryToTabId.delete(oldEntry);
    }
    tabIdToEntryId.delete(tabId);
  }

  function getLiveTabForEntry(entryId) {
    const tabId = entryToTabId.get(entryId);
    if (tabId == null) return null;
    return windowTabs.find((t) => t.id === tabId && !t.pinned) || null;
  }

  /**
   * Sincroniza os vínculos ao vivo entre as abas abertas do Vivaldi e as entradas das pastas.
   * - Remove vínculos de abas que foram fechadas ou fixadas em Essentials
   * - Atualiza título/URL/favicon ao vivo de abas vinculadas
   * - Re-vincula automaticamente abas restauradas após reiniciar o Vivaldi
   */
  function reconcileLiveBindings() {
    const tabById = new Map();
    for (const t of windowTabs) tabById.set(t.id, t);

    const allEntries = getAllEntries();
    const validEntryIds = new Set(allEntries.map((e) => e.id));

    // 1. Limpa vínculos obsoletos (aba fechada, fixada em Essentials ou entrada removida)
    for (const [entryId, tabId] of Array.from(entryToTabId.entries())) {
      const tab = tabById.get(tabId);
      if (!validEntryIds.has(entryId) || !tab || tab.pinned) {
        unbindEntry(entryId);
      }
    }

    // 2. Atualiza metadados das abas vivas vinculadas
    let stateDirty = false;
    for (const entry of allEntries) {
      const tabId = entryToTabId.get(entry.id);
      if (tabId == null) continue;
      const tab = tabById.get(tabId);
      if (!tab) continue;
      const liveUrl = tab.url || tab.pendingUrl || '';
      if (liveUrl && liveUrl !== entry.url) {
        entry.url = liveUrl;
        stateDirty = true;
      }
      const liveTitle = tab.title ? tab.title.trim() : '';
      if (!entry.customTitle && isUsefulTabTitle(liveTitle) && liveTitle !== entry.title) {
        entry.title = liveTitle;
        stateDirty = true;
      }
      if (tab.favIconUrl && !isPdfUrl(liveUrl) && !isLocalFileUrl(liveUrl) && tab.favIconUrl !== entry.favicon) {
        entry.favicon = tab.favIconUrl;
        stateDirty = true;
      }
    }

    // 3. Re-vincula abas abertas não-vinculadas que correspondem à URL salva (sobrevive reinício!)
    const unboundNormalTabs = windowTabs.filter(
      (t) => !t.pinned && !tabIdToEntryId.has(t.id) && (t.url || t.pendingUrl)
    );

    for (const entry of allEntries) {
      if (entryToTabId.has(entry.id)) continue;
      const eUrl = normalizeUrl(entry.url);
      const ePin = normalizeUrl(entry.pinnedUrl);
      const idx = unboundNormalTabs.findIndex((t) => {
        const tu = normalizeUrl(t.url || t.pendingUrl || '');
        return tu && (tu === eUrl || tu === ePin);
      });
      if (idx >= 0) {
        const [matched] = unboundNormalTabs.splice(idx, 1);
        bindEntryToTab(entry.id, matched.id);
      }
    }

    if (stateDirty) saveState();
  }

  // =========================================================================
  // Toast, Menus de Contexto & Modais
  // =========================================================================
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
    toastTimer = setTimeout(() => el.classList.remove('vp-toast-visible'), 2300);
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

    const rect = menu.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width - 8;
    const maxY = window.innerHeight - rect.height - 8;
    menu.style.left = `${Math.max(8, Math.min(x, maxX))}px`;
    menu.style.top = `${Math.max(8, Math.min(y, maxY))}px`;
    activeMenu = menu;
  }

  function menuItem(iconHtml, label, onClick, danger = false) {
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

  function menuSep() {
    const d = document.createElement('div');
    d.className = 'vp-menu-sep';
    return d;
  }

  function menuLabel(text) {
    const d = document.createElement('div');
    d.className = 'vp-menu-label';
    d.textContent = text;
    return d;
  }

  // =========================================================================
  // Operações de Abas & Pastas (Comportamento Zen Browser)
  // =========================================================================
  async function safeCloseTabs(tabIds) {
    const ids = Array.isArray(tabIds) ? tabIds.filter((id) => id != null) : [tabIds].filter((id) => id != null);
    if (!ids.length) return;

    // Nunca deixa a janela sem nenhuma aba (evita fechar o Vivaldi acidentalmente ao descarregar)
    const remaining = windowTabs.filter((t) => !ids.includes(t.id));
    if (remaining.length === 0) {
      await tabsApi.openNativeNewTab();
    }
    await tabsApi.remove(ids);
  }

  async function moveLiveTabIntoFolder(tabId, targetFolderId, beforeEntryId = null) {
    const tab = windowTabs.find((t) => t.id === tabId);
    if (!tab) return;

    // Se a aba estava fixada em Essentials, desafixa primeiro
    if (tab.pinned) {
      await tabsApi.update(tabId, { pinned: false });
    }

    // Se a aba já pertencia a outra pasta, apenas move a entrada
    const existingEntryId = tabIdToEntryId.get(tabId);
    if (existingEntryId) {
      moveEntryToFolder(existingEntryId, targetFolderId, beforeEntryId);
      return;
    }

    const targetList = targetFolderId
      ? findFolderRef(targetFolderId)?.folder?.items
      : state.rootItems;
    if (!targetList) return;

    const url = tab.url || tab.pendingUrl || '';
    const entry = {
      id: uid('itm'),
      title: tab.title || inferTitleFromUrl(url),
      url,
      pinnedUrl: url,
      favicon: isPdfUrl(url) || isLocalFileUrl(url) ? '' : tab.favIconUrl || '',
    };

    if (beforeEntryId) {
      const idx = targetList.findIndex((it) => it.id === beforeEntryId);
      if (idx >= 0) targetList.splice(idx, 0, entry);
      else targetList.push(entry);
    } else {
      targetList.push(entry);
    }

    bindEntryToTab(entry.id, tab.id);
    state.collapsed = false;
    if (targetFolderId) {
      const ref = findFolderRef(targetFolderId);
      if (ref) ref.folder.collapsed = false;
    }

    saveState();
    await refreshAndRender();
  }

  function moveEntryToFolder(entryId, targetFolderId, beforeEntryId = null) {
    const src = findEntryRef(entryId);
    if (!src) return;
    const targetList = targetFolderId
      ? findFolderRef(targetFolderId)?.folder?.items
      : state.rootItems;
    if (!targetList) return;

    const [moved] = src.list.splice(src.index, 1);
    if (beforeEntryId) {
      const idx = targetList.findIndex((it) => it.id === beforeEntryId);
      if (idx >= 0) targetList.splice(idx, 0, moved);
      else targetList.push(moved);
    } else {
      targetList.push(moved);
    }

    state.collapsed = false;
    if (targetFolderId) {
      const ref = findFolderRef(targetFolderId);
      if (ref) ref.folder.collapsed = false;
    }

    saveState();
    renderSidebar();
  }

  async function moveEntryOutToNormalTabs(entryId, targetTabIndex = null) {
    const src = findEntryRef(entryId);
    if (!src) return;
    const liveTabId = entryToTabId.get(entryId);

    src.list.splice(src.index, 1);
    unbindEntry(entryId);
    saveState();

    if (liveTabId != null) {
      if (targetTabIndex != null) {
        await tabsApi.move(liveTabId, targetTabIndex);
      }
      await tabsApi.activate(liveTabId);
    } else if (src.entry.url) {
      const createProps = { url: src.entry.url, active: true };
      if (targetTabIndex != null) createProps.index = targetTabIndex;
      await tabsApi.create(createProps);
    }
    await refreshAndRender();
  }

  async function moveEntryToEssentials(entryId) {
    const src = findEntryRef(entryId);
    if (!src) return;
    const liveTabId = entryToTabId.get(entryId);

    src.list.splice(src.index, 1);
    unbindEntry(entryId);
    saveState();

    if (liveTabId != null) {
      await tabsApi.update(liveTabId, { pinned: true, active: true });
    } else if (src.entry.url) {
      await tabsApi.create({ url: src.entry.url, pinned: true, active: true });
    }
    await refreshAndRender();
  }

  async function openOrActivateEntry(entry, inBackground = false) {
    const liveTab = getLiveTabForEntry(entry.id);
    if (liveTab) {
      if (!inBackground) {
        await tabsApi.activate(liveTab.id);
      }
      return;
    }
    const targetUrl = entry.url || entry.pinnedUrl;
    if (!targetUrl) return;
    const created = await tabsApi.create({ url: targetUrl, active: !inBackground });
    if (created && created.id != null) {
      bindEntryToTab(entry.id, created.id);
    }
    await refreshAndRender();
  }

  async function unloadEntry(entry) {
    const liveTab = getLiveTabForEntry(entry.id);
    if (!liveTab) return;
    unbindEntry(entry.id);
    await safeCloseTabs([liveTab.id]);
    await refreshAndRender();
  }

  async function unloadFolder(folder) {
    const entries = collectFolderEntries(folder);
    const ids = [];
    for (const e of entries) {
      const lt = getLiveTabForEntry(e.id);
      if (lt) {
        ids.push(lt.id);
        unbindEntry(e.id);
      }
    }
    if (ids.length === 0) {
      showToast('Nenhuma aba aberta nesta pasta.');
      return;
    }
    await safeCloseTabs(ids);
    showToast(`${ids.length} ${ids.length === 1 ? 'aba descarregada' : 'abas descarregadas'}`);
    await refreshAndRender();
  }

  async function openAllInFolder(folder) {
    const entries = collectFolderEntries(folder);
    for (const e of entries) {
      if (!getLiveTabForEntry(e.id)) {
        const created = await tabsApi.create({ url: e.url || e.pinnedUrl, active: false });
        if (created && created.id != null) bindEntryToTab(e.id, created.id);
      }
    }
    await refreshAndRender();
  }

  function removeEntryFromFolder(entryId) {
    const src = findEntryRef(entryId);
    if (!src) return;
    const liveTab = getLiveTabForEntry(entryId);
    src.list.splice(src.index, 1);
    unbindEntry(entryId);
    saveState();
    // Se estava carregada e o usuário escolheu "Remover da pasta", solta a aba aberta de volta nas abas normais
    if (liveTab) {
      showToast('Movida de volta para abas normais');
    }
    renderSidebar();
  }

  function moveFolderToTarget(folderId, targetFolderId, position = 'inside') {
    if (folderId === targetFolderId) return;
    if (targetFolderId && position === 'inside' && isFolderDescendant(folderId, targetFolderId)) return;

    const src = findFolderRef(folderId);
    if (!src) return;

    if (targetFolderId == null) {
      const [moved] = src.list.splice(src.index, 1);
      state.folders.push(moved);
      saveState();
      renderSidebar();
      return;
    }

    const dstBefore = findFolderRef(targetFolderId);
    if (!dstBefore) return;
    if (position !== 'inside' && isFolderDescendant(folderId, dstBefore.parent?.id || '')) return;

    const [moved] = src.list.splice(src.index, 1);
    const dst = findFolderRef(targetFolderId);
    if (!dst) {
      state.folders.push(moved);
    } else if (position === 'inside') {
      dst.folder.subfolders.push(moved);
      dst.folder.collapsed = false;
    } else {
      const insertAt = position === 'before' ? dst.index : dst.index + 1;
      dst.list.splice(insertAt, 0, moved);
    }

    saveState();
    renderSidebar();
  }

  async function clearNormalTabs() {
    const normalTabs = getVisibleNormalTabs();
    const toClose = normalTabs.filter((t) => !t.active).map((t) => t.id);
    if (toClose.length === 0) {
      showToast('Nenhuma aba inativa para limpar.');
      return;
    }
    await safeCloseTabs(toClose);
    showToast(`${toClose.length} ${toClose.length === 1 ? 'aba fechada' : 'abas fechadas'}`);
    await refreshAndRender();
  }

  async function createFolderWithTab(tabId) {
    const tab = windowTabs.find((t) => t.id === tabId);
    if (!tab) return;
    const newFolder = {
      id: uid('fld'),
      name: 'Nova pasta',
      color: '',
      collapsed: false,
      items: [],
      subfolders: [],
    };
    state.folders.push(newFolder);
    state.collapsed = false;
    saveState();
    await moveLiveTabIntoFolder(tabId, newFolder.id);
    // Inicia renomeação inline imediatamente
    const labelEl = sidebarRoot?.querySelector(
      `.vp-folder[data-folder-id="${newFolder.id}"] > .vp-folder-row .vp-folder-label`
    );
    if (labelEl) {
      startInlineRename(labelEl, newFolder.name, (nextName) => {
        newFolder.name = nextName;
        saveState();
        renderSidebar();
      });
    }
  }

  async function handleExternalDrop(e, targetFolderId) {
    const dt = e.dataTransfer;
    if (!dt) return false;

    const urls = [];
    if (dt.files && dt.files.length > 0) {
      for (const file of Array.from(dt.files)) {
        if (file.path) urls.push({ url: ensureUrlProtocol(file.path), title: file.name });
      }
    }

    if (urls.length === 0) {
      const uriList = dt.getData('text/uri-list') || dt.getData('text/plain') || '';
      for (const line of uriList.split(/\r?\n/)) {
        const clean = line.trim();
        if (clean && !clean.startsWith('#') && /^(https?:\/\/|file:\/\/\/|vivaldi:\/\/)/i.test(clean)) {
          urls.push({ url: clean, title: inferTitleFromUrl(clean) });
        }
      }
    }

    if (urls.length === 0) return false;

    const targetList =
      targetFolderId === '__normal__'
        ? null
        : targetFolderId
        ? findFolderRef(targetFolderId)?.folder?.items
        : state.rootItems;

    for (const item of urls) {
      if (targetFolderId === '__normal__') {
        await tabsApi.create({ url: item.url, active: true });
      } else if (targetList) {
        const entry = {
          id: uid('itm'),
          title: item.title || inferTitleFromUrl(item.url),
          url: item.url,
          pinnedUrl: item.url,
          favicon: '',
        };
        targetList.push(entry);
        const created = await tabsApi.create({ url: item.url, active: false });
        if (created && created.id != null) bindEntryToTab(entry.id, created.id);
      }
    }

    if (targetFolderId && targetFolderId !== '__normal__') {
      const ref = findFolderRef(targetFolderId);
      if (ref) ref.folder.collapsed = false;
    }
    state.collapsed = false;
    saveState();
    await refreshAndRender();
    return true;
  }

  // =========================================================================
  // Filtros de Abas por Zona (Essentials / Pastas / Normais)
  // =========================================================================
  function getEssentialTabs() {
    return windowTabs.filter((t) => Boolean(t.pinned));
  }

  function getVisibleNormalTabs() {
    return windowTabs.filter((t) => {
      if (t.pinned) return false;
      if (tabIdToEntryId.has(t.id)) return false;
      // Filtra pelo Workspace ativo do Vivaldi (se o usuário usa Áreas de Trabalho)
      const tabWs = parseWorkspaceId(t);
      if (activeWorkspaceId && tabWs && tabWs !== activeWorkspaceId) return false;
      if (!activeWorkspaceId && tabWs) return false;
      return true;
    });
  }

  // =========================================================================
  // Inputs Inline & Backup JSON
  // =========================================================================
  function startInlineCreateFolder(parentFolderId = null) {
    state.collapsed = false;
    if (parentFolderId) {
      const ref = findFolderRef(parentFolderId);
      if (ref) ref.folder.collapsed = false;
    }
    renderSidebar();

    const container = parentFolderId
      ? sidebarRoot?.querySelector(`.vp-folder[data-folder-id="${parentFolderId}"] > .vp-folder-children`)
      : sidebarRoot?.querySelector('.vp-space-body');
    if (!container) return;

    isInlineEditing = true;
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
    const finish = (commitName) => {
      if (finished) return;
      finished = true;
      isInlineEditing = false;
      wrap.remove();
      if (commitName) {
        const newFolder = {
          id: uid('fld'),
          name: commitName,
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
      }
      renderSidebar();
    };

    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') finish(input.value.trim());
      else if (e.key === 'Escape') finish('');
    });
    input.addEventListener('blur', () => finish(input.value.trim()));
    wrap.addEventListener('click', (e) => e.stopPropagation());
    wrap.addEventListener('dblclick', (e) => e.stopPropagation());

    wrap.append(icon, input);
    container.prepend(wrap);
    setTimeout(() => input.focus(), 10);
  }

  function startInlineRename(labelEl, currentName, onCommit) {
    if (!labelEl || !labelEl.parentNode) return;
    isInlineEditing = true;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'vp-inline-input';
    input.value = currentName;

    let done = false;
    const finish = (apply) => {
      if (done) return;
      done = true;
      isInlineEditing = false;
      const next = apply ? input.value.trim() : '';
      if (next && next !== currentName) {
        onCommit(next);
      } else {
        renderSidebar();
      }
    };

    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') finish(true);
      else if (e.key === 'Escape') finish(false);
    });
    input.addEventListener('click', (e) => e.stopPropagation());
    input.addEventListener('dblclick', (e) => e.stopPropagation());
    input.addEventListener('blur', () => finish(true));

    labelEl.replaceWith(input);
    input.focus();
    input.select();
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
        <h3 class="vp-modal-title">Importar backup JSON</h3>
        <button type="button" class="vp-icon-btn" data-close>${ICONS.close}</button>
      </div>
      <div class="vp-modal-body">
        <div class="vp-field">
          <label>Cole o JSON exportado do VivaldiPasta:</label>
          <textarea class="vp-textarea" data-json></textarea>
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
        state = sanitizeState(JSON.parse(textarea.value));
        saveState();
        reconcileLiveBindings();
        renderSidebar();
        closeModal();
        showToast('Backup importado!');
      } catch (_) {
        showToast('JSON inválido.');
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
        .catch(() => downloadJson(json));
    } else {
      downloadJson(json);
    }
  }

  function downloadJson(json) {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vivaldi-pasta-backup.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Backup JSON baixado!');
  }

  // =========================================================================
  // Drag & Drop Helpers (limpeza visual e detecção de posição)
  // =========================================================================
  function clearDragVisuals() {
    if (!sidebarRoot) return;
    sidebarRoot
      .querySelectorAll('.vp-drag-over, .vp-drag-before, .vp-drag-after, .vp-drag-inside, .vp-drag-zone-over, .vp-dragging')
      .forEach((el) =>
        el.classList.remove(
          'vp-drag-over',
          'vp-drag-before',
          'vp-drag-after',
          'vp-drag-inside',
          'vp-drag-zone-over',
          'vp-dragging'
        )
      );
    sidebarRoot.querySelector('.vp-essentials-wrap')?.classList.remove('vp-dragging-tab');
  }

  function getDropZoneVertical(e, el, allowInside = false) {
    const r = el.getBoundingClientRect();
    const ratio = (e.clientY - r.top) / Math.max(1, r.height);
    if (allowInside) {
      if (ratio < 0.24) return 'before';
      if (ratio > 0.76) return 'after';
      return 'inside';
    }
    return ratio < 0.5 ? 'before' : 'after';
  }

  function getDropZoneHorizontal(e, el) {
    const r = el.getBoundingClientRect();
    return e.clientX - r.left < r.width / 2 ? 'before' : 'after';
  }

  // =========================================================================
  // Construção de Ícone / Favicon
  // =========================================================================
  function buildFavicon(url, favIconUrl, isLoading = false) {
    const wrap = document.createElement('span');
    wrap.className = 'vp-favicon-wrap';

    if (isLoading) {
      const ring = document.createElement('span');
      ring.className = 'vp-loading-ring';
      wrap.appendChild(ring);
      return wrap;
    }

    if (isPdfUrl(url)) {
      const s = document.createElement('span');
      s.className = 'vp-type-svg vp-type-pdf';
      s.innerHTML = ICONS.pdf;
      wrap.appendChild(s);
      return wrap;
    }

    if (isLocalFileUrl(url)) {
      const s = document.createElement('span');
      s.className = 'vp-type-svg vp-type-file';
      s.innerHTML = ICONS.file;
      wrap.appendChild(s);
      return wrap;
    }

    const src = favIconUrl || getFallbackFavicon(url);
    if (src) {
      const img = document.createElement('img');
      img.className = 'vp-favicon-img';
      img.src = src;
      img.alt = '';
      img.decoding = 'async';
      img.addEventListener('error', () => {
        const fb = document.createElement('span');
        fb.className = 'vp-type-svg vp-type-web';
        fb.innerHTML = ICONS.globe;
        img.replaceWith(fb);
      });
      wrap.appendChild(img);
    } else {
      const s = document.createElement('span');
      s.className = 'vp-type-svg vp-type-web';
      s.innerHTML = ICONS.globe;
      wrap.appendChild(s);
    }

    return wrap;
  }

  // =========================================================================
  // Renderização: ZONA 1 (Essentials — Apps Fixados)
  // =========================================================================
  function renderEssentials() {
    const essentials = getEssentialTabs();
    const wrap = document.createElement('div');
    wrap.className = 'vp-essentials-wrap' + (essentials.length === 0 ? ' vp-essentials-empty' : '');

    wrap.addEventListener('dragover', (e) => {
      if (!dragState || dragState.kind === 'folder') return;
      e.preventDefault();
      e.stopPropagation();
      wrap.classList.add('vp-drag-over');
    });

    wrap.addEventListener('dragleave', (e) => {
      if (!wrap.contains(e.relatedTarget)) wrap.classList.remove('vp-drag-over');
    });

    wrap.addEventListener('drop', async (e) => {
      if (!dragState || dragState.kind === 'folder') return;
      e.preventDefault();
      e.stopPropagation();
      const payload = dragState;
      dragState = null;
      clearDragVisuals();

      if (payload.kind === 'normal-tab') {
        await tabsApi.update(payload.tabId, { pinned: true });
        await refreshAndRender();
      } else if (payload.kind === 'folder-entry') {
        await moveEntryToEssentials(payload.entryId);
      }
    });

    if (essentials.length === 0) return wrap;

    const grid = document.createElement('div');
    grid.className = 'vp-essentials-grid';

    for (const tab of essentials) {
      const url = tab.url || tab.pendingUrl || '';
      const tile = document.createElement('div');
      tile.className =
        'vp-essential-tile' +
        (tab.active ? ' vp-active' : '') +
        (tab.discarded ? ' vp-discarded' : '');
      tile.draggable = true;
      tile.title = tab.title || inferTitleFromUrl(url);
      tile.dataset.tabId = String(tab.id);

      tile.appendChild(buildFavicon(url, tab.favIconUrl, tab.status === 'loading'));

      if (tab.audible || tab.mutedInfo?.muted) {
        const audio = document.createElement('span');
        audio.className = 'vp-essential-audio';
        audio.innerHTML = tab.mutedInfo?.muted ? ICONS.volumeOff : ICONS.volumeOn;
        audio.title = tab.mutedInfo?.muted ? 'Ativar som' : 'Silenciar';
        audio.addEventListener('click', async (e) => {
          e.stopPropagation();
          await tabsApi.update(tab.id, { muted: !tab.mutedInfo?.muted });
          await refreshAndRender();
        });
        tile.appendChild(audio);
      }

      tile.addEventListener('click', (e) => {
        e.stopPropagation();
        tabsApi.activate(tab.id);
      });

      tile.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openEssentialContextMenu(tab, e.clientX, e.clientY);
      });

      tile.addEventListener('dragstart', (e) => {
        e.stopPropagation();
        dragState = { kind: 'essential-tab', tabId: tab.id };
        tile.classList.add('vp-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', url);
      });

      tile.addEventListener('dragend', () => {
        dragState = null;
        clearDragVisuals();
      });

      tile.addEventListener('dragover', (e) => {
        if (!dragState || dragState.kind === 'folder') return;
        e.preventDefault();
        e.stopPropagation();
        tile.classList.remove('vp-drag-before', 'vp-drag-after');
        const side = getDropZoneHorizontal(e, tile);
        tile.classList.add(side === 'before' ? 'vp-drag-before' : 'vp-drag-after');
      });

      tile.addEventListener('dragleave', () => {
        tile.classList.remove('vp-drag-before', 'vp-drag-after');
      });

      tile.addEventListener('drop', async (e) => {
        if (!dragState || dragState.kind === 'folder') return;
        e.preventDefault();
        e.stopPropagation();
        const side = getDropZoneHorizontal(e, tile);
        const payload = dragState;
        dragState = null;
        clearDragVisuals();

        if (payload.kind === 'essential-tab' && payload.tabId !== tab.id) {
          const dragged = windowTabs.find((t) => t.id === payload.tabId);
          let targetIdx = side === 'before' ? tab.index : tab.index + 1;
          if (dragged && dragged.index < targetIdx) targetIdx -= 1;
          await tabsApi.move(payload.tabId, Math.max(0, targetIdx));
          await refreshAndRender();
        } else if (payload.kind === 'normal-tab') {
          await tabsApi.update(payload.tabId, { pinned: true });
          await refreshAndRender();
        } else if (payload.kind === 'folder-entry') {
          await moveEntryToEssentials(payload.entryId);
        }
      });

      grid.appendChild(tile);
    }

    wrap.appendChild(grid);
    return wrap;
  }

  function openEssentialContextMenu(tab, x, y) {
    openContextMenu(x, y, (menu) => {
      menu.appendChild(menuItem(ICONS.reload, 'Recarregar', () => tabsApi.reload(tab.id)));
      menu.appendChild(
        menuItem(
          tab.mutedInfo?.muted ? ICONS.volumeOn : ICONS.volumeOff,
          tab.mutedInfo?.muted ? 'Ativar som' : 'Silenciar aba',
          async () => {
            await tabsApi.update(tab.id, { muted: !tab.mutedInfo?.muted });
            await refreshAndRender();
          }
        )
      );
      menu.appendChild(menuItem(ICONS.copy, 'Duplicar aba', () => tabsApi.duplicate(tab.id)));
      if (!tab.active) {
        menu.appendChild(menuItem(ICONS.moon, 'Hibernar (economizar RAM)', () => tabsApi.discard(tab.id)));
      }
      menu.appendChild(menuSep());
      menu.appendChild(
        menuItem(ICONS.pin, 'Desafixar (mover para abas)', async () => {
          await tabsApi.update(tab.id, { pinned: false });
          await refreshAndRender();
        })
      );
      menu.appendChild(menuSep());
      menu.appendChild(
        menuItem(ICONS.trash, 'Fechar aba', () => safeCloseTabs([tab.id]), true)
      );
    });
  }

  // =========================================================================
  // Renderização: ZONA 2 (💫 Space & Pastas de Abas Reais)
  // =========================================================================
  function renderFolderEntryRow(entry, parentFolderId) {
    const liveTab = getLiveTabForEntry(entry.id);
    const isLoaded = Boolean(liveTab && !liveTab.discarded);
    const isActive = Boolean(liveTab && liveTab.active);
    const isAudible = Boolean(liveTab && liveTab.audible);
    const isMuted = Boolean(liveTab && liveTab.mutedInfo?.muted);
    const url = (liveTab && (liveTab.url || liveTab.pendingUrl)) || entry.url;
    const rawLiveTitle = liveTab && liveTab.title ? liveTab.title.trim() : '';
    const title = entry.customTitle
      ? entry.title
      : isUsefulTabTitle(rawLiveTitle)
      ? rawLiveTitle
      : entry.title || rawLiveTitle || inferTitleFromUrl(url);
    const favUrl = (liveTab && liveTab.favIconUrl) || entry.favicon;

    const row = document.createElement('div');
    row.className =
      'vp-tab-row' +
      (isActive ? ' vp-active' : '') +
      (!isLoaded ? ' vp-unloaded' : '') +
      (isAudible ? ' vp-audible' : '');
    row.draggable = true;
    row.dataset.entryId = entry.id;
    row.title = `${title}\n${url}`;

    row.appendChild(buildFavicon(url, favUrl, Boolean(liveTab && liveTab.status === 'loading')));

    if (isAudible || isMuted) {
      const audioBtn = document.createElement('button');
      audioBtn.type = 'button';
      audioBtn.className = 'vp-audio-btn';
      audioBtn.innerHTML = isMuted ? ICONS.volumeOff : ICONS.volumeOn;
      audioBtn.title = isMuted ? 'Ativar som' : 'Silenciar';
      audioBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await tabsApi.update(liveTab.id, { muted: !isMuted });
        await refreshAndRender();
      });
      row.appendChild(audioBtn);
    }

    const titleEl = document.createElement('span');
    titleEl.className = 'vp-tab-title';
    titleEl.textContent = title;
    row.appendChild(titleEl);

    if (isPdfUrl(url)) {
      const pill = document.createElement('span');
      pill.className = 'vp-pdf-pill';
      pill.textContent = 'PDF';
      row.appendChild(pill);
    }

    // Assinatura Zen Browser:
    // - Se a aba está ABERTA/CARREGADA -> botão "−" (descarrega/fecha mantendo na pasta!)
    // - Se a aba está DESCARREGADA -> botão "×" (remove permanentemente da pasta!)
    const actions = document.createElement('div');
    actions.className = 'vp-row-actions';

    if (isLoaded) {
      const unloadBtn = document.createElement('button');
      unloadBtn.type = 'button';
      unloadBtn.className = 'vp-icon-btn';
      unloadBtn.title = 'Descarregar aba (libera RAM e mantém na pasta)';
      unloadBtn.innerHTML = ICONS.minus;
      unloadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        unloadEntry(entry);
      });
      actions.appendChild(unloadBtn);
    } else {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'vp-icon-btn vp-danger';
      removeBtn.title = 'Remover da pasta';
      removeBtn.innerHTML = ICONS.close;
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeEntryFromFolder(entry.id);
      });
      actions.appendChild(removeBtn);
    }

    row.appendChild(actions);

    row.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('input')) return;
      openOrActivateEntry(entry, e.ctrlKey || e.metaKey);
    });

    // Clique do meio: se aberta -> descarrega (igual Zen!); se descarregada -> abre em 2º plano
    row.addEventListener('auxclick', (e) => {
      if (e.button === 1) {
        e.preventDefault();
        e.stopPropagation();
        if (isLoaded) unloadEntry(entry);
        else openOrActivateEntry(entry, true);
      }
    });

    row.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openFolderEntryContextMenu(entry, liveTab, parentFolderId, titleEl, e.clientX, e.clientY);
    });

    // Drag & Drop da aba dentro da pasta
    row.addEventListener('dragstart', (e) => {
      e.stopPropagation();
      dragState = { kind: 'folder-entry', entryId: entry.id, tabId: liveTab?.id ?? null };
      row.classList.add('vp-dragging');
      sidebarRoot?.querySelector('.vp-essentials-wrap')?.classList.add('vp-dragging-tab');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', url);
    });

    row.addEventListener('dragend', () => {
      dragState = null;
      clearDragVisuals();
    });

    row.addEventListener('dragover', (e) => {
      if (dragState?.kind === 'folder') return;
      e.preventDefault();
      e.stopPropagation();
      row.classList.remove('vp-drag-before', 'vp-drag-after');
      const pos = getDropZoneVertical(e, row, false);
      row.classList.add(pos === 'before' ? 'vp-drag-before' : 'vp-drag-after');
    });

    row.addEventListener('dragleave', () => {
      row.classList.remove('vp-drag-before', 'vp-drag-after');
    });

    row.addEventListener('drop', async (e) => {
      if (dragState?.kind === 'folder') return;
      e.preventDefault();
      e.stopPropagation();
      const pos = getDropZoneVertical(e, row, false);
      const payload = dragState;
      dragState = null;
      clearDragVisuals();

      // Calcula target beforeEntryId
      const containerList = parentFolderId
        ? findFolderRef(parentFolderId)?.folder?.items
        : state.rootItems;
      const idx = containerList ? containerList.findIndex((it) => it.id === entry.id) : -1;
      const beforeId =
        pos === 'before'
          ? entry.id
          : containerList && idx >= 0 && idx + 1 < containerList.length
          ? containerList[idx + 1].id
          : null;

      if (!payload) {
        await handleExternalDrop(e, parentFolderId);
        return;
      }

      if (payload.kind === 'folder-entry' && payload.entryId !== entry.id) {
        moveEntryToFolder(payload.entryId, parentFolderId, beforeId);
      } else if (payload.kind === 'normal-tab' || payload.kind === 'essential-tab') {
        await moveLiveTabIntoFolder(payload.tabId, parentFolderId, beforeId);
      }
    });

    return row;
  }

  function openFolderEntryContextMenu(entry, liveTab, parentFolderId, titleEl, x, y) {
    const isLoaded = Boolean(liveTab && !liveTab.discarded);
    openContextMenu(x, y, (menu) => {
      if (isLoaded) {
        menu.appendChild(menuItem(ICONS.reload, 'Recarregar aba', () => tabsApi.reload(liveTab.id)));
        menu.appendChild(
          menuItem(ICONS.minus, 'Descarregar aba (liberar RAM)', () => unloadEntry(entry))
        );
        if (normalizeUrl(entry.url) !== normalizeUrl(entry.pinnedUrl)) {
          menu.appendChild(
            menuItem(ICONS.reload, 'Voltar para URL original', async () => {
              entry.url = entry.pinnedUrl;
              saveState();
              await tabsApi.update(liveTab.id, { url: entry.pinnedUrl, active: true });
              await refreshAndRender();
            })
          );
          menu.appendChild(
            menuItem(ICONS.pin, 'Definir página atual como URL padrão', () => {
              entry.pinnedUrl = entry.url;
              saveState();
              showToast('URL padrão atualizada!');
            })
          );
        }
      } else {
        menu.appendChild(menuItem(ICONS.external, 'Abrir aba', () => openOrActivateEntry(entry, false)));
      }

      menu.appendChild(menuSep());
      menu.appendChild(
        menuItem(ICONS.pin, 'Fixar nos Apps (Essentials)', () => moveEntryToEssentials(entry.id))
      );
      menu.appendChild(
        menuItem(ICONS.external, 'Tirar da pasta (mover para abas)', () =>
          moveEntryOutToNormalTabs(entry.id)
        )
      );
      menu.appendChild(
        menuItem(ICONS.edit, 'Renomear', () => {
          startInlineRename(titleEl, entry.title, (newTitle) => {
            entry.title = newTitle;
            entry.customTitle = true;
            saveState();
            renderSidebar();
          });
        })
      );

      menu.appendChild(menuSep());
      menu.appendChild(
        menuItem(
          ICONS.trash,
          isLoaded ? 'Fechar e remover da pasta' : 'Remover da pasta',
          async () => {
            const ref = findEntryRef(entry.id);
            if (ref) ref.list.splice(ref.index, 1);
            unbindEntry(entry.id);
            saveState();
            if (liveTab) await safeCloseTabs([liveTab.id]);
            await refreshAndRender();
          },
          true
        )
      );
    });
  }

  function renderFolder(folder) {
    const wrap = document.createElement('div');
    wrap.className = 'vp-folder' + (folder.collapsed ? ' vp-folder-collapsed' : '');
    wrap.dataset.folderId = folder.id;

    const row = document.createElement('div');
    row.className = 'vp-folder-row';
    row.draggable = true;
    if (folder.color) row.style.setProperty('--vp-folder-color', folder.color);

    const icon = document.createElement('span');
    icon.className = 'vp-folder-icon';
    icon.innerHTML = folder.collapsed ? ICONS.folderClosed : ICONS.folderOpen;

    const label = document.createElement('span');
    label.className = 'vp-folder-label';
    label.textContent = folder.name;

    const count = countFolderEntries(folder);
    const countEl = document.createElement('span');
    countEl.className = 'vp-folder-count';
    countEl.textContent = count > 0 ? String(count) : '';

    const actions = document.createElement('div');
    actions.className = 'vp-row-actions';

    const newTabInFolderBtn = document.createElement('button');
    newTabInFolderBtn.type = 'button';
    newTabInFolderBtn.className = 'vp-icon-btn';
    newTabInFolderBtn.title = 'Nova aba dentro desta pasta';
    newTabInFolderBtn.innerHTML = ICONS.plus;
    newTabInFolderBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const created = await tabsApi.openNativeNewTab();
      if (created && created.id != null) {
        await refreshTabsOnly();
        await moveLiveTabIntoFolder(created.id, folder.id);
      }
    });

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'vp-icon-btn';
    moreBtn.title = 'Opções da pasta';
    moreBtn.innerHTML = ICONS.dots;
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const r = moreBtn.getBoundingClientRect();
      openFolderContextMenu(folder, label, r.left, r.bottom + 4);
    });

    actions.append(newTabInFolderBtn, moreBtn);
    row.append(icon, label, countEl, actions);

    row.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('input')) return;
      folder.collapsed = !folder.collapsed;
      saveState();
      renderSidebar();
    });

    row.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      startInlineRename(label, folder.name, (newName) => {
        folder.name = newName;
        saveState();
        renderSidebar();
      });
    });

    row.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openFolderContextMenu(folder, label, e.clientX, e.clientY);
    });

    // Drag & Drop na pasta (aceita Abas Normais, Abas de Pasta, Essentials, outras Pastas e Links externos!)
    row.addEventListener('dragstart', (e) => {
      e.stopPropagation();
      dragState = { kind: 'folder', folderId: folder.id };
      row.classList.add('vp-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', folder.name);
    });

    row.addEventListener('dragend', () => {
      dragState = null;
      clearDragVisuals();
    });

    row.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      row.classList.remove('vp-drag-inside', 'vp-drag-before', 'vp-drag-after');
      if (dragState?.kind === 'folder') {
        const z = getDropZoneVertical(e, row, true);
        row.classList.add(
          z === 'before' ? 'vp-drag-before' : z === 'after' ? 'vp-drag-after' : 'vp-drag-inside'
        );
      } else {
        row.classList.add('vp-drag-inside');
      }
    });

    row.addEventListener('dragleave', () => {
      row.classList.remove('vp-drag-inside', 'vp-drag-before', 'vp-drag-after');
    });

    row.addEventListener('drop', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const zone = dragState?.kind === 'folder' ? getDropZoneVertical(e, row, true) : 'inside';
      const payload = dragState;
      dragState = null;
      clearDragVisuals();

      if (!payload) {
        await handleExternalDrop(e, folder.id);
        return;
      }

      if (payload.kind === 'folder') {
        moveFolderToTarget(payload.folderId, folder.id, zone);
      } else if (payload.kind === 'folder-entry') {
        moveEntryToFolder(payload.entryId, folder.id);
      } else if (payload.kind === 'normal-tab' || payload.kind === 'essential-tab') {
        await moveLiveTabIntoFolder(payload.tabId, folder.id);
      }
    });

    // Filhos da pasta (subpastas + abas)
    const children = document.createElement('div');
    children.className = 'vp-folder-children';

    for (const sf of folder.subfolders) {
      children.appendChild(renderFolder(sf));
    }

    for (const entry of folder.items) {
      children.appendChild(renderFolderEntryRow(entry, folder.id));
    }

    if (folder.subfolders.length === 0 && folder.items.length === 0) {
      const hint = document.createElement('div');
      hint.className = 'vp-folder-empty-hint';
      hint.textContent = 'Arraste abas ou PDFs para cá';
      hint.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        hint.classList.add('vp-drag-inside');
      });
      hint.addEventListener('dragleave', () => hint.classList.remove('vp-drag-inside'));
      hint.addEventListener('drop', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const payload = dragState;
        dragState = null;
        clearDragVisuals();
        if (!payload) {
          await handleExternalDrop(e, folder.id);
        } else if (payload.kind === 'folder') {
          moveFolderToTarget(payload.folderId, folder.id, 'inside');
        } else if (payload.kind === 'folder-entry') {
          moveEntryToFolder(payload.entryId, folder.id);
        } else if (payload.kind === 'normal-tab' || payload.kind === 'essential-tab') {
          await moveLiveTabIntoFolder(payload.tabId, folder.id);
        }
      });
      children.appendChild(hint);
    }

    wrap.append(row, children);
    return wrap;
  }

  function openFolderContextMenu(folder, labelEl, x, y) {
    const entries = collectFolderEntries(folder);
    const loadedCount = entries.filter((e) => Boolean(getLiveTabForEntry(e.id))).length;

    openContextMenu(x, y, (menu) => {
      menu.appendChild(
        menuItem(ICONS.folderPlus, 'Nova subpasta', () => startInlineCreateFolder(folder.id))
      );
      if (loadedCount > 0) {
        menu.appendChild(
          menuItem(ICONS.minus, `Descarregar abas (${loadedCount})`, () => unloadFolder(folder))
        );
      }
      if (entries.length > 0 && loadedCount < entries.length) {
        menu.appendChild(
          menuItem(ICONS.external, `Abrir todas (${entries.length})`, () => openAllInFolder(folder))
        );
      }
      menu.appendChild(menuSep());
      menu.appendChild(
        menuItem(ICONS.edit, 'Renomear pasta', () => {
          startInlineRename(labelEl, folder.name, (newName) => {
            folder.name = newName;
            saveState();
            renderSidebar();
          });
        })
      );

      menu.appendChild(menuLabel('Cor da pasta'));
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
          renderSidebar();
        });
        swatchRow.appendChild(sw);
      }
      menu.appendChild(swatchRow);

      menu.appendChild(menuSep());
      menu.appendChild(
        menuItem(
          ICONS.trash,
          'Excluir pasta (manter abas abertas)',
          () => {
            for (const e of entries) unbindEntry(e.id);
            const ref = findFolderRef(folder.id);
            if (ref) ref.list.splice(ref.index, 1);
            saveState();
            renderSidebar();
          },
          true
        )
      );
      if (loadedCount > 0) {
        menu.appendChild(
          menuItem(
            ICONS.trash,
            'Excluir pasta e fechar abas',
            async () => {
              const ids = [];
              for (const e of entries) {
                const lt = getLiveTabForEntry(e.id);
                if (lt) ids.push(lt.id);
                unbindEntry(e.id);
              }
              const ref = findFolderRef(folder.id);
              if (ref) ref.list.splice(ref.index, 1);
              saveState();
              await safeCloseTabs(ids);
              await refreshAndRender();
            },
            true
          )
        );
      }
    });
  }

  function renderSpaceSection() {
    const section = document.createElement('div');
    section.className = 'vp-space-section' + (state.collapsed ? ' vp-space-collapsed' : '');

    // Cabeçalho 💫 Space (clique minimiza/maximiza)
    const header = document.createElement('div');
    header.className = 'vp-space-header';
    header.title = state.collapsed ? 'Clique para maximizar o Space' : 'Clique para minimizar o Space';

    const titleGroup = document.createElement('div');
    titleGroup.className = 'vp-space-title-group';

    const icon = document.createElement('span');
    icon.className = 'vp-space-icon';
    icon.textContent = state.spaceIcon || '💫';

    const nameEl = document.createElement('span');
    nameEl.className = 'vp-space-name';
    nameEl.textContent = state.spaceName;

    const chevron = document.createElement('span');
    chevron.className = 'vp-chevron';
    chevron.innerHTML = ICONS.chevron;

    titleGroup.append(icon, nameEl, chevron);

    if (state.collapsed && (state.folders.length > 0 || state.rootItems.length > 0)) {
      const badge = document.createElement('span');
      badge.className = 'vp-space-count';
      badge.textContent = String(state.folders.length + state.rootItems.length);
      titleGroup.appendChild(badge);
    }

    const actions = document.createElement('div');
    actions.className = 'vp-space-actions';

    const newFolderBtn = document.createElement('button');
    newFolderBtn.type = 'button';
    newFolderBtn.className = 'vp-icon-btn';
    newFolderBtn.title = 'Nova pasta';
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
      const r = menuBtn.getBoundingClientRect();
      openSpaceContextMenu(nameEl, r.left, r.bottom + 4);
    });

    actions.append(newFolderBtn, menuBtn);
    header.append(titleGroup, actions);

    header.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('input')) return;
      state.collapsed = !state.collapsed;
      saveState();
      renderSidebar();
    });

    header.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openSpaceContextMenu(nameEl, e.clientX, e.clientY);
    });

    // Arrastar aba/pasta sobre o cabeçalho Space solta na raiz do Space
    header.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      header.classList.add('vp-drag-over');
    });
    header.addEventListener('dragleave', () => header.classList.remove('vp-drag-over'));
    header.addEventListener('drop', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const payload = dragState;
      dragState = null;
      clearDragVisuals();

      if (!payload) {
        await handleExternalDrop(e, null);
      } else if (payload.kind === 'folder') {
        moveFolderToTarget(payload.folderId, null);
      } else if (payload.kind === 'folder-entry') {
        moveEntryToFolder(payload.entryId, null);
      } else if (payload.kind === 'normal-tab' || payload.kind === 'essential-tab') {
        await moveLiveTabIntoFolder(payload.tabId, null);
      }
    });

    const body = document.createElement('div');
    body.className = 'vp-space-body';

    for (const folder of state.folders) {
      body.appendChild(renderFolder(folder));
    }

    for (const entry of state.rootItems) {
      body.appendChild(renderFolderEntryRow(entry, null));
    }

    if (state.folders.length === 0 && state.rootItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'vp-empty-drop';
      empty.innerHTML = `<span>Nova pasta (ou arraste uma aba aqui)</span>${ICONS.folderPlus}`;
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
      empty.addEventListener('drop', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const payload = dragState;
        dragState = null;
        clearDragVisuals();
        if (!payload) {
          await handleExternalDrop(e, null);
        } else if (payload.kind === 'normal-tab' || payload.kind === 'essential-tab') {
          await moveLiveTabIntoFolder(payload.tabId, null);
        }
      });
      body.appendChild(empty);
    }

    section.append(header, body);
    return section;
  }

  function openSpaceContextMenu(nameEl, x, y) {
    openContextMenu(x, y, (menu) => {
      menu.appendChild(menuItem(ICONS.folderPlus, 'Nova pasta', () => startInlineCreateFolder(null)));
      menu.appendChild(
        menuItem(ICONS.edit, 'Renomear Space', () => {
          startInlineRename(nameEl, state.spaceName, (newName) => {
            state.spaceName = newName;
            saveState();
            renderSidebar();
          });
        })
      );

      menu.appendChild(menuLabel('Ícone do Space'));
      const iconRow = document.createElement('div');
      iconRow.className = 'vp-color-row';
      for (const emoji of SPACE_ICONS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'vp-icon-btn';
        b.style.fontSize = '14px';
        b.textContent = emoji;
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          state.spaceIcon = emoji;
          saveState();
          closeMenus();
          renderSidebar();
        });
        iconRow.appendChild(b);
      }
      menu.appendChild(iconRow);

      if (state.folders.length > 0) {
        menu.appendChild(menuSep());
        const anyOpen = state.folders.some((f) => !f.collapsed);
        menu.appendChild(
          menuItem(
            ICONS.collapseAll,
            anyOpen ? 'Recolher todas as pastas' : 'Expandir todas as pastas',
            () => {
              setAllFoldersCollapsed(anyOpen);
              saveState();
              renderSidebar();
            }
          )
        );
        menu.appendChild(
          menuItem(ICONS.minus, 'Descarregar todas as abas das pastas', async () => {
            const ids = [];
            for (const entry of getAllEntries()) {
              const lt = getLiveTabForEntry(entry.id);
              if (lt) {
                ids.push(lt.id);
                unbindEntry(entry.id);
              }
            }
            if (ids.length) {
              await safeCloseTabs(ids);
              showToast(`${ids.length} abas descarregadas`);
              await refreshAndRender();
            } else {
              showToast('Nenhuma aba carregada nas pastas.');
            }
          })
        );
      }

      menu.appendChild(menuSep());
      menu.appendChild(menuItem(ICONS.download, 'Exportar backup (JSON)', exportBackup));
      menu.appendChild(menuItem(ICONS.upload, 'Importar backup (JSON)', openImportBackupModal));
    });
  }

  // =========================================================================
  // Renderização: ZONA 3 (Divisor Clear + Abas Normais ao Vivo + Nova Aba)
  // =========================================================================
  function renderNormalTabRow(tab) {
    const url = tab.url || tab.pendingUrl || '';
    const title = tab.title || inferTitleFromUrl(url);
    const isMuted = Boolean(tab.mutedInfo?.muted);
    const isAudible = Boolean(tab.audible);

    const row = document.createElement('div');
    row.className =
      'vp-tab-row' +
      (tab.active ? ' vp-active' : '') +
      (tab.discarded ? ' vp-unloaded' : '') +
      (isAudible ? ' vp-audible' : '');
    row.draggable = true;
    row.dataset.tabId = String(tab.id);
    row.title = `${title}\n${url}`;

    row.appendChild(buildFavicon(url, tab.favIconUrl, tab.status === 'loading'));

    if (isAudible || isMuted) {
      const audioBtn = document.createElement('button');
      audioBtn.type = 'button';
      audioBtn.className = 'vp-audio-btn';
      audioBtn.innerHTML = isMuted ? ICONS.volumeOff : ICONS.volumeOn;
      audioBtn.title = isMuted ? 'Ativar som' : 'Silenciar';
      audioBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await tabsApi.update(tab.id, { muted: !isMuted });
        await refreshAndRender();
      });
      row.appendChild(audioBtn);
    }

    const titleEl = document.createElement('span');
    titleEl.className = 'vp-tab-title';
    titleEl.textContent = title;
    row.appendChild(titleEl);

    if (isPdfUrl(url)) {
      const pill = document.createElement('span');
      pill.className = 'vp-pdf-pill';
      pill.textContent = 'PDF';
      row.appendChild(pill);
    }

    const actions = document.createElement('div');
    actions.className = 'vp-row-actions';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'vp-icon-btn';
    closeBtn.title = 'Fechar aba';
    closeBtn.innerHTML = ICONS.close;
    closeBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await safeCloseTabs([tab.id]);
      await refreshAndRender();
    });
    actions.appendChild(closeBtn);
    row.appendChild(actions);

    row.addEventListener('click', (e) => {
      e.stopPropagation();
      tabsApi.activate(tab.id);
    });

    row.addEventListener('auxclick', async (e) => {
      if (e.button === 1) {
        e.preventDefault();
        e.stopPropagation();
        await safeCloseTabs([tab.id]);
        await refreshAndRender();
      }
    });

    row.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openNormalTabContextMenu(tab, e.clientX, e.clientY);
    });

    // Drag & Drop da aba normal (para reordenar, arrastar para pasta ou arrastar para Essentials!)
    row.addEventListener('dragstart', (e) => {
      e.stopPropagation();
      dragState = { kind: 'normal-tab', tabId: tab.id };
      row.classList.add('vp-dragging');
      sidebarRoot?.querySelector('.vp-essentials-wrap')?.classList.add('vp-dragging-tab');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', url);
    });

    row.addEventListener('dragend', () => {
      dragState = null;
      clearDragVisuals();
    });

    row.addEventListener('dragover', (e) => {
      if (dragState?.kind === 'folder') return;
      e.preventDefault();
      e.stopPropagation();
      row.classList.remove('vp-drag-before', 'vp-drag-after');
      const pos = getDropZoneVertical(e, row, false);
      row.classList.add(pos === 'before' ? 'vp-drag-before' : 'vp-drag-after');
    });

    row.addEventListener('dragleave', () => {
      row.classList.remove('vp-drag-before', 'vp-drag-after');
    });

    row.addEventListener('drop', async (e) => {
      if (dragState?.kind === 'folder') return;
      e.preventDefault();
      e.stopPropagation();
      const pos = getDropZoneVertical(e, row, false);
      const payload = dragState;
      dragState = null;
      clearDragVisuals();

      if (!payload) {
        await handleExternalDrop(e, '__normal__');
        return;
      }

      let targetIndex = pos === 'before' ? tab.index : tab.index + 1;

      if (payload.kind === 'normal-tab' && payload.tabId !== tab.id) {
        const dragged = windowTabs.find((t) => t.id === payload.tabId);
        if (dragged && dragged.index < targetIndex) targetIndex -= 1;
        await tabsApi.move(payload.tabId, Math.max(0, targetIndex));
        await refreshAndRender();
      } else if (payload.kind === 'folder-entry') {
        await moveEntryOutToNormalTabs(payload.entryId, targetIndex);
      } else if (payload.kind === 'essential-tab') {
        await tabsApi.update(payload.tabId, { pinned: false });
        await tabsApi.move(payload.tabId, targetIndex);
        await refreshAndRender();
      }
    });

    return row;
  }

  function openNormalTabContextMenu(tab, x, y) {
    openContextMenu(x, y, (menu) => {
      menu.appendChild(
        menuItem(ICONS.pin, 'Fixar nos Apps (Essentials)', async () => {
          await tabsApi.update(tab.id, { pinned: true });
          await refreshAndRender();
        })
      );

      const allFolders = flattenFolders();
      menu.appendChild(menuSep());
      menu.appendChild(menuLabel('Mover para pasta'));
      menu.appendChild(
        menuItem(ICONS.folderPlus, 'Nova pasta com esta aba', () => createFolderWithTab(tab.id))
      );
      for (const { folder, depth } of allFolders) {
        const prefix = depth > 0 ? '— '.repeat(depth) : '';
        menu.appendChild(
          menuItem(ICONS.folderClosed, `${prefix}${folder.name}`, () =>
            moveLiveTabIntoFolder(tab.id, folder.id)
          )
        );
      }

      menu.appendChild(menuSep());
      menu.appendChild(menuItem(ICONS.reload, 'Recarregar', () => tabsApi.reload(tab.id)));
      menu.appendChild(menuItem(ICONS.copy, 'Duplicar', () => tabsApi.duplicate(tab.id)));
      menu.appendChild(
        menuItem(
          tab.mutedInfo?.muted ? ICONS.volumeOn : ICONS.volumeOff,
          tab.mutedInfo?.muted ? 'Ativar som' : 'Silenciar aba',
          async () => {
            await tabsApi.update(tab.id, { muted: !tab.mutedInfo?.muted });
            await refreshAndRender();
          }
        )
      );
      if (!tab.active) {
        menu.appendChild(menuItem(ICONS.moon, 'Hibernar (economizar RAM)', () => tabsApi.discard(tab.id)));
      }
      menu.appendChild(menuSep());
      menu.appendChild(
        menuItem(ICONS.trash, 'Fechar aba', async () => {
          await safeCloseTabs([tab.id]);
          await refreshAndRender();
        }, true)
      );
    });
  }

  // =========================================================================
  // Renderização Completa da Sidebar Zen
  // =========================================================================
  function renderSidebar() {
    if (!sidebarRoot || isInlineEditing) return;

    const scrollAreaOld = sidebarRoot.querySelector('.vp-scroll-area');
    const savedScrollTop = scrollAreaOld ? scrollAreaOld.scrollTop : 0;

    sidebarRoot.innerHTML = '';

    // 1. Essentials (fixo no topo)
    sidebarRoot.appendChild(renderEssentials());

    // 2. Área rolável única: 💫 Space + Pastas + Divisor Clear + Abas Normais + Nova Aba
    const scrollArea = document.createElement('div');
    scrollArea.className = 'vp-scroll-area';

    scrollArea.appendChild(renderSpaceSection());

    // Divisor Zen + botão Clear
    const dividerRow = document.createElement('div');
    dividerRow.className = 'vp-divider-row';
    const line = document.createElement('div');
    line.className = 'vp-divider-line';
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'vp-clear-btn';
    clearBtn.textContent = 'Clear';
    clearBtn.title = 'Fechar todas as abas normais inativas';
    clearBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      clearNormalTabs();
    });
    dividerRow.append(line, clearBtn);
    scrollArea.appendChild(dividerRow);

    // Lista de abas normais (dropzone para tirar abas das pastas ou desafixar Essentials)
    const normalList = document.createElement('div');
    normalList.className = 'vp-normal-tabs';

    const normalTabs = getVisibleNormalTabs();
    for (const tab of normalTabs) {
      normalList.appendChild(renderNormalTabRow(tab));
    }

    const handleDropToNormal = async (e) => {
      if (dragState?.kind === 'folder') return;
      e.preventDefault();
      e.stopPropagation();
      const payload = dragState;
      dragState = null;
      clearDragVisuals();

      if (!payload) {
        await handleExternalDrop(e, '__normal__');
        return;
      }
      if (payload.kind === 'folder-entry') {
        await moveEntryOutToNormalTabs(payload.entryId);
      } else if (payload.kind === 'essential-tab') {
        await tabsApi.update(payload.tabId, { pinned: false });
        await refreshAndRender();
      }
    };

    normalList.addEventListener('dragover', (e) => {
      if (dragState?.kind === 'folder') return;
      if (e.target === normalList) {
        e.preventDefault();
        e.stopPropagation();
        normalList.classList.add('vp-drag-zone-over');
      }
    });
    normalList.addEventListener('dragleave', (e) => {
      if (e.target === normalList) normalList.classList.remove('vp-drag-zone-over');
    });
    normalList.addEventListener('drop', handleDropToNormal);

    scrollArea.appendChild(normalList);

    // Botão "+ Nova aba"
    const newTabBtn = document.createElement('button');
    newTabBtn.type = 'button';
    newTabBtn.className = 'vp-new-tab-btn';
    newTabBtn.innerHTML = `${ICONS.plus}<span>Nova aba</span>`;
    newTabBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      tabsApi.openNativeNewTab();
    });
    scrollArea.appendChild(newTabBtn);

    // Área livre inferior (duplo clique abre nova aba; soltar aba tira da pasta)
    const spacer = document.createElement('div');
    spacer.className = 'vp-bottom-drop-spacer';
    spacer.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      tabsApi.openNativeNewTab();
    });
    spacer.addEventListener('dragover', (e) => {
      if (dragState?.kind === 'folder') return;
      e.preventDefault();
      e.stopPropagation();
      normalList.classList.add('vp-drag-zone-over');
    });
    spacer.addEventListener('dragleave', () => normalList.classList.remove('vp-drag-zone-over'));
    spacer.addEventListener('drop', handleDropToNormal);
    scrollArea.appendChild(spacer);

    sidebarRoot.appendChild(scrollArea);
    scrollArea.scrollTop = savedScrollTop;
  }

  // =========================================================================
  // Ciclo de Atualização & Montagem Segura em #tabs-container
  // =========================================================================
  async function refreshTabsOnly() {
    windowTabs = await tabsApi.queryCurrentWindow();
    const activeTab = windowTabs.find((t) => t.active);
    if (activeTab && !activeTab.pinned) {
      activeWorkspaceId = parseWorkspaceId(activeTab);
    }
    reconcileLiveBindings();
  }

  async function refreshAndRender() {
    await refreshTabsOnly();
    if (!sidebarRoot || !document.contains(sidebarRoot)) {
      syncMount();
      return;
    }
    if (isVerticalMode()) {
      renderSidebar();
    }
  }

  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      refreshAndRender();
    }, 55);
  }

  function isVerticalMode() {
    const browser = document.getElementById('browser');
    const tc = document.getElementById('tabs-container');
    return Boolean(
      browser?.classList.contains('tabs-left') ||
        browser?.classList.contains('tabs-right') ||
        tc?.classList.contains('left') ||
        tc?.classList.contains('right')
    );
  }

  function syncMount() {
    const tabsContainer = document.getElementById('tabs-container');
    if (!tabsContainer) return false;

    const vertical = isVerticalMode();
    tabsContainer.classList.toggle('vp-zen-active', vertical);

    if (!sidebarRoot) {
      sidebarRoot = document.createElement('aside');
      sidebarRoot.id = 'vp-zen-sidebar';
      sidebarRoot.setAttribute('aria-label', 'VivaldiPasta Zen Sidebar');
      sidebarRoot.addEventListener('click', (e) => e.stopPropagation());
      sidebarRoot.addEventListener('dblclick', (e) => e.stopPropagation());
      sidebarRoot.addEventListener('auxclick', (e) => e.stopPropagation());
    }

    if (sidebarRoot.parentNode !== tabsContainer) {
      // Insere antes do .sync-and-trash-container (se existir), SEM tocar em .resize!
      const trash = tabsContainer.querySelector(':scope > .sync-and-trash-container');
      tabsContainer.insertBefore(sidebarRoot, trash || null);
    }

    if (vertical) {
      renderSidebar();
    }
    return true;
  }

  async function init() {
    ensureCssLoaded();
    currentWindowId = await tabsApi.getCurrentWindowId();

    document.addEventListener('mousedown', (e) => {
      if (activeMenu && !activeMenu.contains(e.target)) closeMenus();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMenus();
        closeModal();
      }
    });

    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) {
        state = loadState();
        reconcileLiveBindings();
        renderSidebar();
      }
    });

    tabsApi.onChange((...args) => {
      const maybeTab = args.find((a) => a && typeof a === 'object' && 'windowId' in a);
      if (currentWindowId && maybeTab && maybeTab.windowId && maybeTab.windowId !== currentWindowId) {
        return;
      }
      scheduleRefresh();
    });

    const waitReady = async () => {
      const browser = document.getElementById('browser');
      const tabsContainer = document.getElementById('tabs-container');
      if (!browser || !tabsContainer) {
        setTimeout(waitReady, 250);
        return;
      }

      await refreshTabsOnly();
      syncMount();

      browserObserver = new MutationObserver(() => {
        syncMount();
        setTimeout(syncMount, 150);
      });

      browserObserver.observe(browser, {
        attributes: true,
        attributeFilter: ['class'],
      });
    };

    waitReady();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
