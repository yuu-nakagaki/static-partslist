/**
 * ボタンコンポーネント - JavaScript機能
 */

class ButtonComponent {
  constructor() {
    this.init();
  }

  init() {
    this.initLoadingButtons();
    this.initToggleButtons();
    this.initRippleEffect();
  }

  /**
   * ローディングボタンの初期化
   */
  initLoadingButtons() {
    const loadingButtons = document.querySelectorAll('[data-loading]');
    
    loadingButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        this.showLoading(button);
        
        // data-loading属性に時間が指定されている場合は自動で解除
        const duration = parseInt(button.dataset.loading) || 0;
        if (duration > 0) {
          setTimeout(() => {
            this.hideLoading(button);
          }, duration);
        }
      });
    });
  }

  /**
   * ローディング状態を表示
   */
  showLoading(button) {
    if (button.classList.contains('btn--loading')) return;
    
    // 元のテキストを保存
    button.dataset.originalText = button.textContent;
    
    // ローディングクラスを追加
    button.classList.add('btn--loading');
    button.disabled = true;
    
    // ローディングテキストがある場合は設定
    const loadingText = button.dataset.loadingText;
    if (loadingText) {
      button.textContent = loadingText;
    }
  }

  /**
   * ローディング状態を非表示
   */
  hideLoading(button) {
    if (!button.classList.contains('btn--loading')) return;
    
    // ローディングクラスを削除
    button.classList.remove('btn--loading');
    button.disabled = false;
    
    // 元のテキストを復元
    const originalText = button.dataset.originalText;
    if (originalText) {
      button.textContent = originalText;
      delete button.dataset.originalText;
    }
  }

  /**
   * トグルボタンの初期化
   */
  initToggleButtons() {
    const toggleButtons = document.querySelectorAll('[data-toggle]');
    
    toggleButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        this.toggleButton(button);
      });
    });
  }

  /**
   * ボタンの状態をトグル
   */
  toggleButton(button) {
    const isActive = button.classList.contains('active');
    const toggleClass = button.dataset.toggleClass || 'active';
    
    if (isActive) {
      button.classList.remove(toggleClass);
      button.setAttribute('aria-pressed', 'false');
      
      // トグルオフ時のテキスト
      const toggleOffText = button.dataset.toggleOffText;
      if (toggleOffText) {
        button.textContent = toggleOffText;
      }
    } else {
      button.classList.add(toggleClass);
      button.setAttribute('aria-pressed', 'true');
      
      // トグルオン時のテキスト
      const toggleOnText = button.dataset.toggleOnText;
      if (toggleOnText) {
        button.textContent = toggleOnText;
      }
    }
    
    // カスタムイベントを発火
    const toggleEvent = new CustomEvent('buttonToggle', {
      detail: { 
        button: button,
        isActive: !isActive 
      }
    });
    button.dispatchEvent(toggleEvent);
  }

  /**
   * リップルエフェクトの初期化
   */
  initRippleEffect() {
    const rippleButtons = document.querySelectorAll('[data-ripple]');
    
    rippleButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        this.createRipple(e);
      });
    });
  }

  /**
   * リップルエフェクトを作成
   */
  createRipple(e) {
    const button = e.currentTarget;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');
    
    // 既存のリップルを削除
    const existingRipple = button.querySelector('.ripple');
    if (existingRipple) {
      existingRipple.remove();
    }
    
    button.appendChild(ripple);
    
    // アニメーション完了後にリップルを削除
    ripple.addEventListener('animationend', () => {
      ripple.remove();
    });
  }

  /**
   * ボタンを無効化
   */
  disableButton(button) {
    button.disabled = true;
    button.classList.add('btn--disabled');
    button.setAttribute('aria-disabled', 'true');
  }

  /**
   * ボタンを有効化
   */
  enableButton(button) {
    button.disabled = false;
    button.classList.remove('btn--disabled');
    button.setAttribute('aria-disabled', 'false');
  }

  /**
   * ボタンにバッジを追加
   */
  addBadge(button, text, className = 'btn-badge') {
    // 既存のバッジを削除
    const existingBadge = button.querySelector('.btn-badge');
    if (existingBadge) {
      existingBadge.remove();
    }
    
    const badge = document.createElement('span');
    badge.className = className;
    badge.textContent = text;
    button.appendChild(badge);
  }

  /**
   * ボタンからバッジを削除
   */
  removeBadge(button) {
    const badge = button.querySelector('.btn-badge');
    if (badge) {
      badge.remove();
    }
  }
}

// リップルエフェクト用CSS（動的に追加）
const rippleCSS = `
.ripple {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.6);
  transform: scale(0);
  animation: ripple-animation 0.6s linear;
  pointer-events: none;
}

@keyframes ripple-animation {
  to {
    transform: scale(2);
    opacity: 0;
  }
}

.btn-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  font-size: 11px;
  font-weight: bold;
  line-height: 18px;
  text-align: center;
  white-space: nowrap;
  background-color: var(--color-danger);
  color: var(--color-text-white);
  border-radius: 9px;
  border: 2px solid var(--color-bg-body);
}

.btn:not(.btn--icon) {
  position: relative;
  overflow: hidden;
}
`;

// CSSを動的に追加
if (!document.querySelector('#button-component-styles')) {
  const style = document.createElement('style');
  style.id = 'button-component-styles';
  style.textContent = rippleCSS;
  document.head.appendChild(style);
}

// ユーティリティ関数
const ButtonUtils = {
  /**
   * ボタングループ内の特定のボタンをアクティブに設定
   */
  setActiveButton(buttonGroup, activeButton) {
    const buttons = buttonGroup.querySelectorAll('.btn');
    buttons.forEach(button => {
      button.classList.remove('active');
      button.setAttribute('aria-pressed', 'false');
    });
    
    activeButton.classList.add('active');
    activeButton.setAttribute('aria-pressed', 'true');
  },

  /**
   * 確認ダイアログ付きボタンを作成
   */
  createConfirmButton(button, message = '実行してもよろしいですか？') {
    button.addEventListener('click', (e) => {
      if (!confirm(message)) {
        e.preventDefault();
        e.stopPropagation();
      }
    });
  },

  /**
   * ボタンにカウントダウンを追加
   */
  addCountdown(button, seconds, callback) {
    const originalText = button.textContent;
    let remaining = seconds;
    
    const updateButton = () => {
      button.textContent = `${originalText} (${remaining})`;
      button.disabled = true;
      remaining--;
      
      if (remaining < 0) {
        button.textContent = originalText;
        button.disabled = false;
        if (callback) callback();
      } else {
        setTimeout(updateButton, 1000);
      }
    };
    
    updateButton();
  },

  /**
   * ボタンを一定時間後に自動実行
   */
  autoClick(button, delay) {
    setTimeout(() => {
      button.click();
    }, delay);
  }
};

// グローバルに公開
window.ButtonComponent = ButtonComponent;
window.ButtonUtils = ButtonUtils;

// DOM読み込み完了後に初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ButtonComponent();
  });
} else {
  new ButtonComponent();
}