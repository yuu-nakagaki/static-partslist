/**
 * インタラクティブコンポーネント - JavaScript機能
 */

class InteractiveComponent {
  constructor() {
    this.activeModal = null;
    this.activeSidepanel = null;
    this.tooltips = new Map();
    this.popovers = new Map();
    this.init();
  }

  init() {
    this.initModals();
    this.initAccordions();
    this.initTooltips();
    this.initPopovers();
    this.initProgress();
    this.initCollapses();
    this.initSidepanels();
    this.bindGlobalEvents();
  }

  /**
   * モーダルの初期化
   */
  initModals() {
    // モーダルトリガーの初期化
    const modalTriggers = document.querySelectorAll('[data-modal-target]');
    modalTriggers.forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const modalId = trigger.dataset.modalTarget;
        const modal = document.getElementById(modalId);
        if (modal) {
          this.openModal(modal);
        }
      });
    });

    // モーダル内の閉じるボタン
    const closeButtons = document.querySelectorAll('.modal__close, [data-modal-close]');
    closeButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        const modal = button.closest('.modal');
        if (modal) {
          this.closeModal(modal);
        }
      });
    });

    // バックドロップクリックで閉じる
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
      const backdrop = modal.querySelector('.modal__backdrop');
      if (backdrop) {
        backdrop.addEventListener('click', () => {
          if (modal.dataset.backdropClose !== 'false') {
            this.closeModal(modal);
          }
        });
      }
    });
  }

  /**
   * モーダルを開く
   */
  openModal(modal) {
    if (this.activeModal && this.activeModal !== modal) {
      this.closeModal(this.activeModal);
    }

    modal.classList.add('modal--show');
    document.body.style.overflow = 'hidden';
    this.activeModal = modal;

    // フォーカス管理
    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }

    // カスタムイベントを発火
    const openEvent = new CustomEvent('modalOpen', {
      detail: { modal: modal }
    });
    modal.dispatchEvent(openEvent);
  }

  /**
   * モーダルを閉じる
   */
  closeModal(modal) {
    modal.classList.remove('modal--show');
    document.body.style.overflow = '';
    
    if (this.activeModal === modal) {
      this.activeModal = null;
    }

    // カスタムイベントを発火
    const closeEvent = new CustomEvent('modalClose', {
      detail: { modal: modal }
    });
    modal.dispatchEvent(closeEvent);
  }

  /**
   * アコーディオンの初期化
   */
  initAccordions() {
    const accordions = document.querySelectorAll('.accordion');
    
    accordions.forEach(accordion => {
      const items = accordion.querySelectorAll('.accordion__item');
      const allowMultiple = accordion.dataset.allowMultiple === 'true';
      
      items.forEach(item => {
        const header = item.querySelector('.accordion__header');
        const content = item.querySelector('.accordion__content');
        
        if (!header || !content) return;

        header.addEventListener('click', () => {
          this.toggleAccordionItem(accordion, item, allowMultiple);
        });

        // キーボードナビゲーション
        header.addEventListener('keydown', (e) => {
          switch (e.key) {
            case 'Enter':
            case ' ':
              e.preventDefault();
              this.toggleAccordionItem(accordion, item, allowMultiple);
              break;
            case 'ArrowDown':
              e.preventDefault();
              this.focusNextAccordionItem(items, item);
              break;
            case 'ArrowUp':
              e.preventDefault();
              this.focusPrevAccordionItem(items, item);
              break;
          }
        });
      });
    });
  }

  /**
   * アコーディオン項目のトグル
   */
  toggleAccordionItem(accordion, item, allowMultiple) {
    const header = item.querySelector('.accordion__header');
    const content = item.querySelector('.accordion__content');
    const isActive = header.classList.contains('accordion__header--active');
    
    // 複数展開を許可しない場合は、他の項目を閉じる
    if (!allowMultiple && !isActive) {
      const allItems = accordion.querySelectorAll('.accordion__item');
      allItems.forEach(otherItem => {
        if (otherItem !== item) {
          this.closeAccordionItem(otherItem);
        }
      });
    }
    
    if (isActive) {
      this.closeAccordionItem(item);
    } else {
      this.openAccordionItem(item);
    }
  }

  /**
   * アコーディオン項目を開く
   */
  openAccordionItem(item) {
    const header = item.querySelector('.accordion__header');
    const content = item.querySelector('.accordion__content');
    
    header.classList.add('accordion__header--active');
    header.setAttribute('aria-expanded', 'true');
    content.classList.add('accordion__content--show');
    
    // カスタムイベントを発火
    const openEvent = new CustomEvent('accordionOpen', {
      detail: { item: item }
    });
    item.dispatchEvent(openEvent);
  }

  /**
   * アコーディオン項目を閉じる
   */
  closeAccordionItem(item) {
    const header = item.querySelector('.accordion__header');
    const content = item.querySelector('.accordion__content');
    
    header.classList.remove('accordion__header--active');
    header.setAttribute('aria-expanded', 'false');
    content.classList.remove('accordion__content--show');
    
    // カスタムイベントを発火
    const closeEvent = new CustomEvent('accordionClose', {
      detail: { item: item }
    });
    item.dispatchEvent(closeEvent);
  }

  /**
   * 次のアコーディオン項目にフォーカス
   */
  focusNextAccordionItem(items, currentItem) {
    const currentIndex = Array.from(items).indexOf(currentItem);
    const nextIndex = (currentIndex + 1) % items.length;
    const nextHeader = items[nextIndex].querySelector('.accordion__header');
    if (nextHeader) {
      nextHeader.focus();
    }
  }

  /**
   * 前のアコーディオン項目にフォーカス
   */
  focusPrevAccordionItem(items, currentItem) {
    const currentIndex = Array.from(items).indexOf(currentItem);
    const prevIndex = currentIndex === 0 ? items.length - 1 : currentIndex - 1;
    const prevHeader = items[prevIndex].querySelector('.accordion__header');
    if (prevHeader) {
      prevHeader.focus();
    }
  }

  /**
   * ツールチップの初期化
   */
  initTooltips() {
    const tooltips = document.querySelectorAll('[data-tooltip]');
    
    tooltips.forEach(element => {
      const text = element.dataset.tooltip;
      const position = element.dataset.tooltipPosition || 'top';
      const color = element.dataset.tooltipColor || 'dark';
      
      this.createTooltip(element, text, position, color);
    });
  }

  /**
   * ツールチップを作成
   */
  createTooltip(element, text, position = 'top', color = 'dark') {
    const tooltip = document.createElement('div');
    tooltip.className = `tooltip tooltip--${position} tooltip--${color}`;
    
    const content = document.createElement('div');
    content.className = 'tooltip__content';
    content.textContent = text;
    
    tooltip.appendChild(content);
    element.appendChild(tooltip);
    
    this.tooltips.set(element, tooltip);
  }

  /**
   * ポップオーバーの初期化
   */
  initPopovers() {
    const popoverTriggers = document.querySelectorAll('[data-popover-target]');
    
    popoverTriggers.forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const targetId = trigger.dataset.popoverTarget;
        const popover = document.getElementById(targetId);
        
        if (popover) {
          this.togglePopover(popover);
        }
      });
    });
  }

  /**
   * ポップオーバーのトグル
   */
  togglePopover(popover) {
    const content = popover.querySelector('.popover__content');
    const isShow = content.classList.contains('popover__content--show');
    
    // 他のポップオーバーを閉じる
    this.popovers.forEach((otherPopover) => {
      if (otherPopover !== popover) {
        const otherContent = otherPopover.querySelector('.popover__content');
        otherContent.classList.remove('popover__content--show');
      }
    });
    
    if (isShow) {
      content.classList.remove('popover__content--show');
    } else {
      content.classList.add('popover__content--show');
      this.popovers.set(popover, popover);
    }
  }

  /**
   * プログレスバーの初期化
   */
  initProgress() {
    // アニメーション付きプログレスバーの処理
    const animatedProgressBars = document.querySelectorAll('[data-progress-animate]');
    
    animatedProgressBars.forEach(container => {
      const progressBar = container.querySelector('.progress__bar');
      const targetValue = parseInt(container.dataset.progressAnimate) || 0;
      const duration = parseInt(container.dataset.progressDuration) || 1000;
      
      if (progressBar) {
        this.animateProgress(progressBar, 0, targetValue, duration);
      }
    });
  }

  /**
   * プログレスバーをアニメーション
   */
  animateProgress(progressBar, startValue, endValue, duration) {
    const startTime = performance.now();
    const textElement = progressBar.parentElement.querySelector('.progress__text');
    
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const currentValue = startValue + (endValue - startValue) * progress;
      
      progressBar.style.width = `${currentValue}%`;
      
      if (textElement) {
        textElement.textContent = `${Math.round(currentValue)}%`;
      }
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }

  /**
   * コラップスの初期化
   */
  initCollapses() {
    const collapseTriggers = document.querySelectorAll('[data-collapse-target]');
    
    collapseTriggers.forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        
        const targetId = trigger.dataset.collapseTarget;
        const target = document.getElementById(targetId);
        
        if (target) {
          this.toggleCollapse(target, trigger);
        }
      });
    });
  }

  /**
   * コラップスのトグル
   */
  toggleCollapse(target, trigger) {
    const isShow = target.classList.contains('collapse__content--show');
    
    if (isShow) {
      this.closeCollapse(target, trigger);
    } else {
      this.openCollapse(target, trigger);
    }
  }

  /**
   * コラップスを開く
   */
  openCollapse(target, trigger) {
    target.style.height = target.scrollHeight + 'px';
    target.classList.add('collapse__content--show');
    
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'true');
    }
    
    // トランジション完了後にheightをautoに設定
    target.addEventListener('transitionend', () => {
      if (target.classList.contains('collapse__content--show')) {
        target.style.height = 'auto';
      }
    }, { once: true });
  }

  /**
   * コラップスを閉じる
   */
  closeCollapse(target, trigger) {
    target.style.height = target.scrollHeight + 'px';
    target.offsetHeight; // リフロー強制
    target.style.height = '0';
    target.classList.remove('collapse__content--show');
    
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'false');
    }
  }

  /**
   * サイドパネルの初期化
   */
  initSidepanels() {
    const sidepanelTriggers = document.querySelectorAll('[data-sidepanel-target]');
    
    sidepanelTriggers.forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        
        const targetId = trigger.dataset.sidepanelTarget;
        const sidepanel = document.getElementById(targetId);
        
        if (sidepanel) {
          this.openSidepanel(sidepanel);
        }
      });
    });

    // サイドパネルの閉じるボタン
    const closeButtons = document.querySelectorAll('.sidepanel__close, [data-sidepanel-close]');
    closeButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        const sidepanel = button.closest('.sidepanel');
        if (sidepanel) {
          this.closeSidepanel(sidepanel);
        }
      });
    });
  }

  /**
   * サイドパネルを開く
   */
  openSidepanel(sidepanel) {
    if (this.activeSidepanel && this.activeSidepanel !== sidepanel) {
      this.closeSidepanel(this.activeSidepanel);
    }

    // オーバーレイを作成
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.addEventListener('click', () => {
      this.closeSidepanel(sidepanel);
    });
    
    document.body.appendChild(overlay);
    sidepanel.overlay = overlay;
    
    // アニメーション
    requestAnimationFrame(() => {
      sidepanel.classList.add('sidepanel--show');
      overlay.classList.add('overlay--show');
    });
    
    this.activeSidepanel = sidepanel;
    
    // カスタムイベントを発火
    const openEvent = new CustomEvent('sidepanelOpen', {
      detail: { sidepanel: sidepanel }
    });
    sidepanel.dispatchEvent(openEvent);
  }

  /**
   * サイドパネルを閉じる
   */
  closeSidepanel(sidepanel) {
    sidepanel.classList.remove('sidepanel--show');
    
    if (sidepanel.overlay) {
      sidepanel.overlay.classList.remove('overlay--show');
      setTimeout(() => {
        if (sidepanel.overlay && sidepanel.overlay.parentNode) {
          sidepanel.overlay.parentNode.removeChild(sidepanel.overlay);
          sidepanel.overlay = null;
        }
      }, 250);
    }
    
    if (this.activeSidepanel === sidepanel) {
      this.activeSidepanel = null;
    }
    
    // カスタムイベントを発火
    const closeEvent = new CustomEvent('sidepanelClose', {
      detail: { sidepanel: sidepanel }
    });
    sidepanel.dispatchEvent(closeEvent);
  }

  /**
   * グローバルイベントのバインド
   */
  bindGlobalEvents() {
    // Escapeキーでモーダルやサイドパネルを閉じる
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.activeModal) {
          this.closeModal(this.activeModal);
        }
        if (this.activeSidepanel) {
          this.closeSidepanel(this.activeSidepanel);
        }
        
        // ポップオーバーを閉じる
        this.popovers.forEach((popover) => {
          const content = popover.querySelector('.popover__content');
          content.classList.remove('popover__content--show');
        });
        this.popovers.clear();
      }
    });

    // 外部クリックでポップオーバーを閉じる
    document.addEventListener('click', (e) => {
      let shouldClosePopovers = true;
      
      this.popovers.forEach((popover) => {
        if (popover.contains(e.target) || 
            document.querySelector(`[data-popover-target="${popover.id}"]`)?.contains(e.target)) {
          shouldClosePopovers = false;
        }
      });
      
      if (shouldClosePopovers) {
        this.popovers.forEach((popover) => {
          const content = popover.querySelector('.popover__content');
          content.classList.remove('popover__content--show');
        });
        this.popovers.clear();
      }
    });
  }
}

// ユーティリティ関数
const InteractiveUtils = {
  /**
   * 動的にモーダルを作成
   */
  createModal(options = {}) {
    const {
      id = 'dynamic-modal',
      title = 'モーダル',
      content = '',
      size = '',
      buttons = []
    } = options;

    const modal = document.createElement('div');
    modal.className = `modal ${size ? `modal--${size}` : ''}`;
    modal.id = id;

    const backdrop = document.createElement('div');
    backdrop.className = 'modal__backdrop';

    const modalContent = document.createElement('div');
    modalContent.className = 'modal__content';

    const header = document.createElement('div');
    header.className = 'modal__header';
    header.innerHTML = `
      <h2 class="modal__title">${title}</h2>
      <button class="modal__close" aria-label="閉じる">×</button>
    `;

    const body = document.createElement('div');
    body.className = 'modal__body';
    body.innerHTML = content;

    modalContent.appendChild(header);
    modalContent.appendChild(body);

    if (buttons.length > 0) {
      const footer = document.createElement('div');
      footer.className = 'modal__footer';
      
      buttons.forEach(buttonConfig => {
        const button = document.createElement('button');
        button.className = buttonConfig.class || 'btn btn--secondary';
        button.textContent = buttonConfig.text || 'ボタン';
        
        if (buttonConfig.onClick) {
          button.addEventListener('click', buttonConfig.onClick);
        }
        
        footer.appendChild(button);
      });
      
      modalContent.appendChild(footer);
    }

    modal.appendChild(backdrop);
    modal.appendChild(modalContent);
    
    document.body.appendChild(modal);
    
    return modal;
  },

  /**
   * 動的にツールチップを作成
   */
  createTooltip(element, text, options = {}) {
    const {
      position = 'top',
      color = 'dark',
      trigger = 'hover'
    } = options;

    element.classList.add('tooltip', `tooltip--${position}`, `tooltip--${color}`);
    
    const content = document.createElement('div');
    content.className = 'tooltip__content';
    content.textContent = text;
    
    element.appendChild(content);

    if (trigger === 'click') {
      element.addEventListener('click', (e) => {
        e.stopPropagation();
        const isShow = content.classList.contains('tooltip__content--show');
        
        // 他のクリック式ツールチップを閉じる
        document.querySelectorAll('.tooltip__content--show').forEach(other => {
          if (other !== content) {
            other.classList.remove('tooltip__content--show');
          }
        });
        
        content.classList.toggle('tooltip__content--show', !isShow);
      });
      
      document.addEventListener('click', (e) => {
        if (!element.contains(e.target)) {
          content.classList.remove('tooltip__content--show');
        }
      });
    }
    
    return element;
  },

  /**
   * プログレスバーの値を更新
   */
  updateProgress(progressElement, value, animated = true) {
    const progressBar = progressElement.querySelector('.progress__bar');
    const progressText = progressElement.querySelector('.progress__text');
    
    if (progressBar) {
      if (animated) {
        const currentWidth = parseFloat(progressBar.style.width) || 0;
        const targetWidth = Math.max(0, Math.min(100, value));
        
        const animate = () => {
          const diff = targetWidth - currentWidth;
          const step = diff * 0.1;
          
          if (Math.abs(step) > 0.1) {
            currentWidth += step;
            progressBar.style.width = `${currentWidth}%`;
            
            if (progressText) {
              progressText.textContent = `${Math.round(currentWidth)}%`;
            }
            
            requestAnimationFrame(animate);
          } else {
            progressBar.style.width = `${targetWidth}%`;
            
            if (progressText) {
              progressText.textContent = `${Math.round(targetWidth)}%`;
            }
          }
        };
        
        animate();
      } else {
        progressBar.style.width = `${Math.max(0, Math.min(100, value))}%`;
        
        if (progressText) {
          progressText.textContent = `${Math.round(value)}%`;
        }
      }
    }
  }
};

// グローバルに公開
window.InteractiveComponent = InteractiveComponent;
window.InteractiveUtils = InteractiveUtils;

// DOM読み込み完了後に初期化（コメントアウト - ページ内で手動初期化）
// if (document.readyState === 'loading') {
//   document.addEventListener('DOMContentLoaded', () => {
//     new InteractiveComponent();
//   });
// } else {
//   new InteractiveComponent();
// }