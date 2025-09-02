/**
 * 静的サイト用パーツライブラリ - メインJavaScript
 */

class PartsLibrary {
  constructor() {
    this.init();
  }

  init() {
    this.initMobileNavigation();
    this.initSmoothScroll();
    this.initScrollSpy();
  }

  /**
   * モバイルナビゲーションの初期化
   */
  initMobileNavigation() {
    const navToggle = document.querySelector('.nav__toggle');
    const navList = document.querySelector('.nav__list');
    
    if (!navToggle || !navList) return;

    navToggle.addEventListener('click', () => {
      const isOpen = navList.classList.contains('nav__list--open');
      
      if (isOpen) {
        navList.classList.remove('nav__list--open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'メニューを開く');
      } else {
        navList.classList.add('nav__list--open');
        navToggle.setAttribute('aria-expanded', 'true');
        navToggle.setAttribute('aria-label', 'メニューを閉じる');
      }
    });

    // ナビゲーションリンクをクリックした時にメニューを閉じる
    const navLinks = document.querySelectorAll('.nav__link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navList.classList.remove('nav__list--open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'メニューを開く');
      });
    });

    // 画面外をクリックした時にメニューを閉じる
    document.addEventListener('click', (e) => {
      if (!navToggle.contains(e.target) && !navList.contains(e.target)) {
        navList.classList.remove('nav__list--open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'メニューを開く');
      }
    });

    // Escapeキーでメニューを閉じる
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navList.classList.contains('nav__list--open')) {
        navList.classList.remove('nav__list--open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'メニューを開く');
        navToggle.focus();
      }
    });

    // リサイズ時にモバイルメニューを閉じる
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (window.innerWidth > 768) {
          navList.classList.remove('nav__list--open');
          navToggle.setAttribute('aria-expanded', 'false');
          navToggle.setAttribute('aria-label', 'メニューを開く');
        }
      }, 100);
    });
  }

  /**
   * スムーススクロールの初期化
   */
  initSmoothScroll() {
    const navLinks = document.querySelectorAll('.nav__link[href^="#"]');
    
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        
        const targetId = link.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        
        if (targetElement) {
          const navHeight = document.querySelector('.nav').offsetHeight;
          const targetPosition = targetElement.offsetTop - navHeight - 20;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      });
    });
  }

  /**
   * スクロールスパイの初期化（アクティブなナビゲーションリンクのハイライト）
   */
  initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav__link[href^="#"]');
    
    if (sections.length === 0 || navLinks.length === 0) return;

    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const navLink = document.querySelector(`.nav__link[href="#${entry.target.id}"]`);
        
        if (entry.isIntersecting) {
          // 全てのアクティブクラスを削除
          navLinks.forEach(link => link.classList.remove('nav__link--active'));
          
          // 現在のセクションのナビリンクにアクティブクラスを追加
          if (navLink) {
            navLink.classList.add('nav__link--active');
          }
        }
      });
    }, observerOptions);

    sections.forEach(section => {
      observer.observe(section);
    });
  }
}

/**
 * ユーティリティ関数
 */
const Utils = {
  /**
   * 要素が表示領域に入っているかチェック
   */
  isElementInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  },

  /**
   * 要素の上部からの距離を取得
   */
  getElementTop(element) {
    let top = 0;
    while (element) {
      top += element.offsetTop;
      element = element.offsetParent;
    }
    return top;
  },

  /**
   * デバウンス関数
   */
  debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        timeout = null;
        if (!immediate) func.apply(this, args);
      };
      const callNow = immediate && !timeout;
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
      if (callNow) func.apply(this, args);
    };
  },

  /**
   * スロットル関数
   */
  throttle(func, limit) {
    let inThrottle;
    return function executedFunction(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  /**
   * クッキーを設定
   */
  setCookie(name, value, days) {
    let expires = '';
    if (days) {
      const date = new Date();
      date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
      expires = `; expires=${date.toUTCString()}`;
    }
    document.cookie = `${name}=${value || ''}${expires}; path=/`;
  },

  /**
   * クッキーを取得
   */
  getCookie(name) {
    const nameEQ = `${name}=`;
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      while (cookie.charAt(0) === ' ') cookie = cookie.substring(1, cookie.length);
      if (cookie.indexOf(nameEQ) === 0) return cookie.substring(nameEQ.length, cookie.length);
    }
    return null;
  },

  /**
   * ローカルストレージに保存（エラーハンドリング付き）
   */
  setLocalStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('ローカルストレージへの保存に失敗:', error);
      return false;
    }
  },

  /**
   * ローカルストレージから取得（エラーハンドリング付き）
   */
  getLocalStorage(key) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('ローカルストレージからの取得に失敗:', error);
      return null;
    }
  }
};

// DOM読み込み完了後に初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new PartsLibrary();
  });
} else {
  new PartsLibrary();
}

// グローバルオブジェクトとしてエクスポート
window.PartsLibrary = PartsLibrary;
window.Utils = Utils;