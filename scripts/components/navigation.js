/**
 * ナビゲーションコンポーネント - JavaScript機能
 */

class NavigationComponent {
  constructor() {
    this.activeDropdown = null;
    this.activeMegaMenu = null;
    this.init();
  }

  init() {
    this.initDropdowns();
    this.initTabs();
    this.initPagination();
    this.initMegaMenus();
    this.bindGlobalEvents();
  }

  /**
   * ドロップダウンメニューの初期化
   */
  initDropdowns() {
    const dropdowns = document.querySelectorAll('.dropdown');
    
    dropdowns.forEach(dropdown => {
      const toggle = dropdown.querySelector('.dropdown__toggle');
      const menu = dropdown.querySelector('.dropdown__menu');
      
      if (!toggle || !menu) return;

      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.toggleDropdown(dropdown);
      });

      // キーボードナビゲーション
      toggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggleDropdown(dropdown);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.openDropdown(dropdown);
          this.focusFirstItem(menu);
        }
      });

      // メニュー項目のキーボードナビゲーション
      const items = menu.querySelectorAll('.dropdown__item');
      items.forEach((item, index) => {
        item.addEventListener('keydown', (e) => {
          switch (e.key) {
            case 'ArrowDown':
              e.preventDefault();
              this.focusNextItem(items, index);
              break;
            case 'ArrowUp':
              e.preventDefault();
              this.focusPrevItem(items, index);
              break;
            case 'Escape':
              e.preventDefault();
              this.closeDropdown(dropdown);
              toggle.focus();
              break;
            case 'Tab':
              this.closeDropdown(dropdown);
              break;
          }
        });

        // クリック時の動作
        item.addEventListener('click', () => {
          this.closeDropdown(dropdown);
          
          // カスタムイベントを発火
          const selectEvent = new CustomEvent('dropdownSelect', {
            detail: { 
              dropdown: dropdown,
              item: item,
              value: item.dataset.value || item.textContent.trim()
            }
          });
          dropdown.dispatchEvent(selectEvent);
        });
      });
    });
  }

  /**
   * ドロップダウンを開く
   */
  openDropdown(dropdown) {
    // 他のドロップダウンを閉じる
    if (this.activeDropdown && this.activeDropdown !== dropdown) {
      this.closeDropdown(this.activeDropdown);
    }

    const toggle = dropdown.querySelector('.dropdown__toggle');
    const menu = dropdown.querySelector('.dropdown__menu');
    
    toggle.classList.add('dropdown__toggle--active');
    toggle.setAttribute('aria-expanded', 'true');
    menu.classList.add('dropdown__menu--show');
    
    this.activeDropdown = dropdown;

    // 位置調整
    this.adjustDropdownPosition(dropdown);
  }

  /**
   * ドロップダウンを閉じる
   */
  closeDropdown(dropdown) {
    const toggle = dropdown.querySelector('.dropdown__toggle');
    const menu = dropdown.querySelector('.dropdown__menu');
    
    toggle.classList.remove('dropdown__toggle--active');
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('dropdown__menu--show');
    
    if (this.activeDropdown === dropdown) {
      this.activeDropdown = null;
    }
  }

  /**
   * ドロップダウンのトグル
   */
  toggleDropdown(dropdown) {
    const menu = dropdown.querySelector('.dropdown__menu');
    const isOpen = menu.classList.contains('dropdown__menu--show');
    
    if (isOpen) {
      this.closeDropdown(dropdown);
    } else {
      this.openDropdown(dropdown);
    }
  }

  /**
   * ドロップダウンの位置を調整
   */
  adjustDropdownPosition(dropdown) {
    const menu = dropdown.querySelector('.dropdown__menu');
    const rect = menu.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    // 下にはみ出る場合は上に表示
    if (rect.bottom > viewportHeight) {
      menu.classList.add('dropdown__menu--up');
    }

    // 右にはみ出る場合は右寄せ
    if (rect.right > viewportWidth) {
      menu.classList.add('dropdown__menu--right');
    }
  }

  /**
   * 最初の項目にフォーカス
   */
  focusFirstItem(menu) {
    const firstItem = menu.querySelector('.dropdown__item:not(:disabled)');
    if (firstItem) {
      firstItem.focus();
    }
  }

  /**
   * 次の項目にフォーカス
   */
  focusNextItem(items, currentIndex) {
    const nextIndex = (currentIndex + 1) % items.length;
    const nextItem = items[nextIndex];
    if (nextItem && !nextItem.disabled) {
      nextItem.focus();
    } else if (nextIndex !== currentIndex) {
      this.focusNextItem(items, nextIndex);
    }
  }

  /**
   * 前の項目にフォーカス
   */
  focusPrevItem(items, currentIndex) {
    const prevIndex = currentIndex === 0 ? items.length - 1 : currentIndex - 1;
    const prevItem = items[prevIndex];
    if (prevItem && !prevItem.disabled) {
      prevItem.focus();
    } else if (prevIndex !== currentIndex) {
      this.focusPrevItem(items, prevIndex);
    }
  }

  /**
   * タブナビゲーションの初期化
   */
  initTabs() {
    const tabContainers = document.querySelectorAll('.tabs');
    
    tabContainers.forEach(container => {
      const tabs = container.querySelectorAll('.tabs__tab');
      const panels = container.querySelectorAll('.tabs__panel');
      
      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
          this.activateTab(container, index);
        });

        // キーボードナビゲーション
        tab.addEventListener('keydown', (e) => {
          let nextIndex;
          
          switch (e.key) {
            case 'ArrowLeft':
              e.preventDefault();
              nextIndex = index > 0 ? index - 1 : tabs.length - 1;
              this.activateTab(container, nextIndex);
              tabs[nextIndex].focus();
              break;
            case 'ArrowRight':
              e.preventDefault();
              nextIndex = index < tabs.length - 1 ? index + 1 : 0;
              this.activateTab(container, nextIndex);
              tabs[nextIndex].focus();
              break;
            case 'Home':
              e.preventDefault();
              this.activateTab(container, 0);
              tabs[0].focus();
              break;
            case 'End':
              e.preventDefault();
              this.activateTab(container, tabs.length - 1);
              tabs[tabs.length - 1].focus();
              break;
          }
        });
      });

      // 初期状態でアクティブなタブを設定
      const activeTabIndex = Array.from(tabs).findIndex(tab => 
        tab.classList.contains('tabs__tab--active')
      );
      
      if (activeTabIndex !== -1) {
        this.activateTab(container, activeTabIndex);
      } else if (tabs.length > 0) {
        this.activateTab(container, 0);
      }
    });
  }

  /**
   * タブをアクティブにする
   */
  activateTab(container, index) {
    const tabs = container.querySelectorAll('.tabs__tab');
    const panels = container.querySelectorAll('.tabs__panel');
    
    // 全てのタブとパネルを非アクティブにする
    tabs.forEach((tab, i) => {
      tab.classList.remove('tabs__tab--active');
      tab.setAttribute('aria-selected', 'false');
      tab.tabIndex = -1;
    });
    
    panels.forEach(panel => {
      panel.classList.remove('tabs__panel--active');
    });
    
    // 指定されたタブとパネルをアクティブにする
    if (tabs[index] && panels[index]) {
      tabs[index].classList.add('tabs__tab--active');
      tabs[index].setAttribute('aria-selected', 'true');
      tabs[index].tabIndex = 0;
      panels[index].classList.add('tabs__panel--active');
      
      // カスタムイベントを発火
      const tabChangeEvent = new CustomEvent('tabChange', {
        detail: { 
          container: container,
          activeTab: tabs[index],
          activePanel: panels[index],
          index: index
        }
      });
      container.dispatchEvent(tabChangeEvent);
    }
  }

  /**
   * ページネーションの初期化
   */
  initPagination() {
    const paginations = document.querySelectorAll('.pagination');
    
    paginations.forEach(pagination => {
      const items = pagination.querySelectorAll('.pagination__item:not(.pagination__item--disabled)');
      
      items.forEach(item => {
        item.addEventListener('click', (e) => {
          e.preventDefault();
          
          const page = parseInt(item.dataset.page);
          if (page && !isNaN(page)) {
            this.goToPage(pagination, page);
          }
          
          // カスタムイベントを発火
          const pageChangeEvent = new CustomEvent('pageChange', {
            detail: { 
              pagination: pagination,
              page: page,
              item: item
            }
          });
          pagination.dispatchEvent(pageChangeEvent);
        });
      });
    });
  }

  /**
   * 指定ページに移動
   */
  goToPage(pagination, page) {
    const items = pagination.querySelectorAll('.pagination__item[data-page]');
    
    items.forEach(item => {
      item.classList.remove('pagination__item--active');
    });
    
    const targetItem = pagination.querySelector(`[data-page="${page}"]`);
    if (targetItem) {
      targetItem.classList.add('pagination__item--active');
    }
  }

  /**
   * メガメニューの初期化
   */
  initMegaMenus() {
    const megaMenus = document.querySelectorAll('.mega-menu');
    
    megaMenus.forEach(megaMenu => {
      const trigger = megaMenu.querySelector('.mega-menu__trigger');
      const content = megaMenu.querySelector('.mega-menu__content');
      
      if (!trigger || !content) return;

      // ホバーで表示/非表示
      megaMenu.addEventListener('mouseenter', () => {
        this.openMegaMenu(megaMenu);
      });

      megaMenu.addEventListener('mouseleave', () => {
        this.closeMegaMenu(megaMenu);
      });

      // キーボードでの操作
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggleMegaMenu(megaMenu);
        }
      });
    });
  }

  /**
   * メガメニューを開く
   */
  openMegaMenu(megaMenu) {
    if (this.activeMegaMenu && this.activeMegaMenu !== megaMenu) {
      this.closeMegaMenu(this.activeMegaMenu);
    }

    const content = megaMenu.querySelector('.mega-menu__content');
    content.classList.add('mega-menu__content--show');
    this.activeMegaMenu = megaMenu;
  }

  /**
   * メガメニューを閉じる
   */
  closeMegaMenu(megaMenu) {
    const content = megaMenu.querySelector('.mega-menu__content');
    content.classList.remove('mega-menu__content--show');
    
    if (this.activeMegaMenu === megaMenu) {
      this.activeMegaMenu = null;
    }
  }

  /**
   * メガメニューのトグル
   */
  toggleMegaMenu(megaMenu) {
    const content = megaMenu.querySelector('.mega-menu__content');
    const isOpen = content.classList.contains('mega-menu__content--show');
    
    if (isOpen) {
      this.closeMegaMenu(megaMenu);
    } else {
      this.openMegaMenu(megaMenu);
    }
  }

  /**
   * グローバルイベントのバインド
   */
  bindGlobalEvents() {
    // 外部クリックでドロップダウンを閉じる
    document.addEventListener('click', (e) => {
      if (this.activeDropdown && !this.activeDropdown.contains(e.target)) {
        this.closeDropdown(this.activeDropdown);
      }
      
      if (this.activeMegaMenu && !this.activeMegaMenu.contains(e.target)) {
        this.closeMegaMenu(this.activeMegaMenu);
      }
    });

    // Escapeキーでメニューを閉じる
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.activeDropdown) {
          this.closeDropdown(this.activeDropdown);
        }
        if (this.activeMegaMenu) {
          this.closeMegaMenu(this.activeMegaMenu);
        }
      }
    });
  }
}

// ユーティリティ関数
const NavigationUtils = {
  /**
   * パンくずリストを生成
   */
  generateBreadcrumb(items, options = {}) {
    const {
      separator = '>',
      containerClass = 'breadcrumb',
      itemClass = 'breadcrumb__item',
      linkClass = 'breadcrumb__link',
      separatorClass = 'breadcrumb__separator',
      activeClass = 'breadcrumb__item--active'
    } = options;

    const nav = document.createElement('nav');
    nav.className = containerClass;
    nav.setAttribute('aria-label', 'パンくずナビゲーション');

    items.forEach((item, index) => {
      const itemEl = document.createElement('div');
      itemEl.className = itemClass;

      if (index < items.length - 1) {
        const link = document.createElement('a');
        link.href = item.href || '#';
        link.className = linkClass;
        link.textContent = item.text;
        itemEl.appendChild(link);

        const sep = document.createElement('span');
        sep.className = separatorClass;
        sep.textContent = separator;
        nav.appendChild(itemEl);
        nav.appendChild(sep);
      } else {
        itemEl.className += ` ${activeClass}`;
        itemEl.textContent = item.text;
        itemEl.setAttribute('aria-current', 'page');
        nav.appendChild(itemEl);
      }
    });

    return nav;
  },

  /**
   * ステップナビゲーションの状態を更新
   */
  updateSteps(container, currentStep) {
    const steps = container.querySelectorAll('.steps__step');
    
    steps.forEach((step, index) => {
      step.classList.remove('steps__step--active', 'steps__step--completed');
      
      if (index < currentStep) {
        step.classList.add('steps__step--completed');
      } else if (index === currentStep) {
        step.classList.add('steps__step--active');
      }
    });
  },

  /**
   * ページネーションを生成
   */
  generatePagination(currentPage, totalPages, options = {}) {
    const {
      containerClass = 'pagination',
      itemClass = 'pagination__item',
      activeClass = 'pagination__item--active',
      disabledClass = 'pagination__item--disabled',
      maxVisible = 7,
      showFirstLast = true,
      showPrevNext = true
    } = options;

    const nav = document.createElement('nav');
    nav.className = containerClass;
    nav.setAttribute('aria-label', 'ページネーション');

    const createItem = (page, text, isActive = false, isDisabled = false) => {
      const item = document.createElement('a');
      item.href = '#';
      item.className = itemClass;
      if (isActive) item.className += ` ${activeClass}`;
      if (isDisabled) item.className += ` ${disabledClass}`;
      item.textContent = text;
      item.dataset.page = page;
      return item;
    };

    // 前のページ
    if (showPrevNext) {
      nav.appendChild(createItem(
        Math.max(1, currentPage - 1), 
        '前へ', 
        false, 
        currentPage === 1
      ));
    }

    // 最初のページ
    if (showFirstLast && currentPage > Math.ceil(maxVisible / 2)) {
      nav.appendChild(createItem(1, '1'));
      if (currentPage > Math.ceil(maxVisible / 2) + 1) {
        const ellipsis = document.createElement('span');
        ellipsis.textContent = '...';
        ellipsis.className = itemClass + ' ' + disabledClass;
        nav.appendChild(ellipsis);
      }
    }

    // 中間のページ
    const startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    const endPage = Math.min(totalPages, startPage + maxVisible - 1);

    for (let page = startPage; page <= endPage; page++) {
      nav.appendChild(createItem(page, page.toString(), page === currentPage));
    }

    // 最後のページ
    if (showFirstLast && currentPage < totalPages - Math.floor(maxVisible / 2)) {
      if (currentPage < totalPages - Math.floor(maxVisible / 2) - 1) {
        const ellipsis = document.createElement('span');
        ellipsis.textContent = '...';
        ellipsis.className = itemClass + ' ' + disabledClass;
        nav.appendChild(ellipsis);
      }
      nav.appendChild(createItem(totalPages, totalPages.toString()));
    }

    // 次のページ
    if (showPrevNext) {
      nav.appendChild(createItem(
        Math.min(totalPages, currentPage + 1), 
        '次へ', 
        false, 
        currentPage === totalPages
      ));
    }

    return nav;
  }
};

// グローバルに公開
window.NavigationComponent = NavigationComponent;
window.NavigationUtils = NavigationUtils;

// DOM読み込み完了後に初期化（コメントアウト - ページ内で手動初期化）
// if (document.readyState === 'loading') {
//   document.addEventListener('DOMContentLoaded', () => {
//     new NavigationComponent();
//   });
// } else {
//   new NavigationComponent();
// }