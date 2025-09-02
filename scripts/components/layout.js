/**
 * レイアウトコンポーネント - JavaScript機能
 */

class LayoutComponent {
  constructor() {
    this.sortableColumns = new Map();
    this.searchTimeout = null;
    this.init();
  }

  init() {
    this.initSortableTables();
    this.initSearchableTables();
    this.initResponsiveTables();
    this.initMasonryGrid();
  }

  /**
   * ソート可能テーブルの初期化
   */
  initSortableTables() {
    const sortableHeaders = document.querySelectorAll('.table th[data-sortable]');
    
    sortableHeaders.forEach(header => {
      header.addEventListener('click', () => {
        this.sortTable(header);
      });

      // キーボードサポート
      header.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.sortTable(header);
        }
      });

      header.setAttribute('tabindex', '0');
      header.setAttribute('role', 'button');
      header.setAttribute('aria-label', `${header.textContent}でソート`);
    });
  }

  /**
   * テーブルをソート
   */
  sortTable(header) {
    const table = header.closest('.table');
    const tbody = table.querySelector('tbody');
    const columnIndex = Array.from(header.parentNode.children).indexOf(header);
    const sortType = header.dataset.sortType || 'string';
    
    // 現在のソート状態を取得
    let currentSort = 'none';
    if (header.classList.contains('table__sort--asc')) {
      currentSort = 'asc';
    } else if (header.classList.contains('table__sort--desc')) {
      currentSort = 'desc';
    }
    
    // 他のヘッダーのソートクラスをリセット
    const allHeaders = table.querySelectorAll('.table th[data-sortable]');
    allHeaders.forEach(h => {
      h.classList.remove('table__sort--asc', 'table__sort--desc');
    });
    
    // 新しいソート方向を決定
    let newSort = 'asc';
    if (currentSort === 'asc') {
      newSort = 'desc';
    } else if (currentSort === 'desc') {
      newSort = 'asc';
    }
    
    header.classList.add(`table__sort--${newSort}`);
    header.setAttribute('aria-label', `${header.textContent}で${newSort === 'asc' ? '昇順' : '降順'}ソート中`);
    
    // 行を配列に変換
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    // ソート実行
    rows.sort((a, b) => {
      const aValue = this.getCellValue(a, columnIndex, sortType);
      const bValue = this.getCellValue(b, columnIndex, sortType);
      
      let result = this.compareValues(aValue, bValue, sortType);
      
      return newSort === 'desc' ? -result : result;
    });
    
    // ソート済みの行をテーブルに追加し直す
    rows.forEach(row => tbody.appendChild(row));
    
    // カスタムイベントを発火
    const sortEvent = new CustomEvent('tableSort', {
      detail: {
        table: table,
        column: columnIndex,
        direction: newSort,
        sortType: sortType
      }
    });
    table.dispatchEvent(sortEvent);
  }

  /**
   * セルの値を取得
   */
  getCellValue(row, columnIndex, sortType) {
    const cell = row.children[columnIndex];
    let value = cell.textContent.trim();
    
    // data-sort-value属性があればそれを使用
    if (cell.dataset.sortValue !== undefined) {
      value = cell.dataset.sortValue;
    }
    
    switch (sortType) {
      case 'number':
        return parseFloat(value.replace(/[^\d.-]/g, '')) || 0;
      case 'date':
        return new Date(value).getTime() || 0;
      case 'string':
      default:
        return value.toLowerCase();
    }
  }

  /**
   * 値を比較
   */
  compareValues(a, b, sortType) {
    switch (sortType) {
      case 'number':
      case 'date':
        return a - b;
      case 'string':
      default:
        return a.localeCompare(b, 'ja');
    }
  }

  /**
   * 検索可能テーブルの初期化
   */
  initSearchableTables() {
    const searchInputs = document.querySelectorAll('[data-table-search]');
    
    searchInputs.forEach(input => {
      const tableSelector = input.dataset.tableSearch;
      const table = document.querySelector(tableSelector);
      
      if (!table) return;

      input.addEventListener('input', (e) => {
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
          this.searchTable(table, e.target.value);
        }, 300);
      });
    });
  }

  /**
   * テーブル内を検索
   */
  searchTable(table, searchTerm) {
    const tbody = table.querySelector('tbody');
    const rows = tbody.querySelectorAll('tr');
    const term = searchTerm.toLowerCase().trim();
    
    let visibleCount = 0;
    
    rows.forEach(row => {
      if (term === '') {
        row.style.display = '';
        visibleCount++;
      } else {
        const text = row.textContent.toLowerCase();
        if (text.includes(term)) {
          row.style.display = '';
          visibleCount++;
        } else {
          row.style.display = 'none';
        }
      }
    });
    
    // 結果が0件の場合のメッセージ表示
    this.updateSearchResults(table, visibleCount, term);
    
    // カスタムイベントを発火
    const searchEvent = new CustomEvent('tableSearch', {
      detail: {
        table: table,
        searchTerm: term,
        visibleRows: visibleCount
      }
    });
    table.dispatchEvent(searchEvent);
  }

  /**
   * 検索結果を更新
   */
  updateSearchResults(table, visibleCount, searchTerm) {
    const container = table.closest('.table-container');
    if (!container) return;
    
    let noResultsRow = table.querySelector('.table__no-results');
    
    if (visibleCount === 0 && searchTerm !== '') {
      if (!noResultsRow) {
        noResultsRow = document.createElement('tr');
        noResultsRow.className = 'table__no-results';
        
        const cell = document.createElement('td');
        cell.colSpan = table.querySelector('thead tr').children.length;
        cell.style.textAlign = 'center';
        cell.style.padding = 'var(--spacing-xl)';
        cell.style.color = 'var(--color-text-muted)';
        cell.textContent = '該当する結果が見つかりません';
        
        noResultsRow.appendChild(cell);
        table.querySelector('tbody').appendChild(noResultsRow);
      }
      noResultsRow.style.display = '';
    } else if (noResultsRow) {
      noResultsRow.style.display = 'none';
    }
    
    // フッターの情報を更新
    const info = container.querySelector('.table-container__info');
    if (info) {
      const totalRows = table.querySelectorAll('tbody tr:not(.table__no-results)').length;
      if (searchTerm === '') {
        info.textContent = `全 ${totalRows} 件`;
      } else {
        info.textContent = `${visibleCount} / ${totalRows} 件表示（"${searchTerm}" で検索中）`;
      }
    }
  }

  /**
   * レスポンシブテーブルの初期化
   */
  initResponsiveTables() {
    const responsiveTables = document.querySelectorAll('.table[data-responsive]');
    
    responsiveTables.forEach(table => {
      this.makeTableResponsive(table);
    });
    
    // リサイズ時の対応
    window.addEventListener('resize', Utils.debounce(() => {
      responsiveTables.forEach(table => {
        this.makeTableResponsive(table);
      });
    }, 250));
  }

  /**
   * テーブルをレスポンシブ化
   */
  makeTableResponsive(table) {
    const wrapper = table.closest('.table__wrapper');
    if (!wrapper) return;
    
    if (wrapper.scrollWidth > wrapper.clientWidth) {
      wrapper.classList.add('table__wrapper--scrollable');
    } else {
      wrapper.classList.remove('table__wrapper--scrollable');
    }
  }

  /**
   * Masonryグリッドの初期化
   */
  initMasonryGrid() {
    const masonryGrids = document.querySelectorAll('[data-masonry]');
    
    masonryGrids.forEach(grid => {
      this.layoutMasonry(grid);
    });
    
    // リサイズ時の再配置
    window.addEventListener('resize', Utils.debounce(() => {
      masonryGrids.forEach(grid => {
        this.layoutMasonry(grid);
      });
    }, 250));
  }

  /**
   * Masonryレイアウトを適用
   */
  layoutMasonry(container) {
    const items = container.querySelectorAll('.grid__item, .card');
    const containerWidth = container.offsetWidth;
    const itemWidth = items[0] ? items[0].offsetWidth : 300;
    const columns = Math.floor(containerWidth / (itemWidth + 20)) || 1;
    const columnHeights = new Array(columns).fill(0);
    
    items.forEach(item => {
      const shortestColumnIndex = columnHeights.indexOf(Math.min(...columnHeights));
      const x = shortestColumnIndex * (itemWidth + 20);
      const y = columnHeights[shortestColumnIndex];
      
      item.style.position = 'absolute';
      item.style.left = x + 'px';
      item.style.top = y + 'px';
      
      columnHeights[shortestColumnIndex] += item.offsetHeight + 20;
    });
    
    container.style.position = 'relative';
    container.style.height = Math.max(...columnHeights) + 'px';
  }

  /**
   * テーブルの行を追加
   */
  addTableRow(table, rowData, index = -1) {
    const tbody = table.querySelector('tbody');
    const row = document.createElement('tr');
    
    rowData.forEach(cellData => {
      const cell = document.createElement('td');
      
      if (typeof cellData === 'object') {
        cell.innerHTML = cellData.html || '';
        cell.className = cellData.className || '';
        if (cellData.sortValue !== undefined) {
          cell.dataset.sortValue = cellData.sortValue;
        }
      } else {
        cell.textContent = cellData;
      }
      
      row.appendChild(cell);
    });
    
    if (index === -1) {
      tbody.appendChild(row);
    } else {
      const existingRows = tbody.querySelectorAll('tr');
      if (index < existingRows.length) {
        tbody.insertBefore(row, existingRows[index]);
      } else {
        tbody.appendChild(row);
      }
    }
    
    return row;
  }

  /**
   * テーブルの行を削除
   */
  removeTableRow(row) {
    if (row && row.parentNode) {
      row.parentNode.removeChild(row);
    }
  }

  /**
   * テーブルを CSV エクスポート
   */
  exportTableToCSV(table, filename = 'table-data.csv') {
    const rows = [];
    
    // ヘッダー行
    const headerCells = table.querySelectorAll('thead th');
    const headers = Array.from(headerCells).map(cell => 
      cell.textContent.trim().replace(/"/g, '""')
    );
    rows.push('"' + headers.join('","') + '"');
    
    // データ行
    const dataCells = table.querySelectorAll('tbody tr');
    dataCells.forEach(row => {
      if (row.style.display !== 'none') {
        const cells = Array.from(row.querySelectorAll('td')).map(cell =>
          cell.textContent.trim().replace(/"/g, '""')
        );
        rows.push('"' + cells.join('","') + '"');
      }
    });
    
    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}

// ユーティリティ関数
const LayoutUtils = {
  /**
   * 動的にカードを作成
   */
  createCard(options = {}) {
    const {
      title = '',
      subtitle = '',
      content = '',
      image = '',
      actions = [],
      variant = '',
      size = ''
    } = options;

    const card = document.createElement('div');
    card.className = `card ${variant ? `card--${variant}` : ''} ${size ? `card--${size}` : ''}`;

    if (image) {
      const img = document.createElement('img');
      img.src = image;
      img.className = 'card__image';
      img.alt = title;
      card.appendChild(img);
    }

    if (title || subtitle) {
      const header = document.createElement('div');
      header.className = 'card__header';

      if (title) {
        const titleEl = document.createElement('h3');
        titleEl.className = 'card__title';
        titleEl.textContent = title;
        header.appendChild(titleEl);
      }

      if (subtitle) {
        const subtitleEl = document.createElement('p');
        subtitleEl.className = 'card__subtitle';
        subtitleEl.textContent = subtitle;
        header.appendChild(subtitleEl);
      }

      card.appendChild(header);
    }

    if (content) {
      const body = document.createElement('div');
      body.className = 'card__body';
      
      if (typeof content === 'string') {
        const text = document.createElement('p');
        text.className = 'card__text';
        text.textContent = content;
        body.appendChild(text);
      } else {
        body.appendChild(content);
      }
      
      card.appendChild(body);
    }

    if (actions.length > 0) {
      const footer = document.createElement('div');
      footer.className = 'card__footer';

      const actionsContainer = document.createElement('div');
      actionsContainer.className = 'card__actions';

      actions.forEach(action => {
        const button = document.createElement('button');
        button.className = action.className || 'btn btn--primary';
        button.textContent = action.text || 'Action';
        
        if (action.onClick) {
          button.addEventListener('click', action.onClick);
        }
        
        actionsContainer.appendChild(button);
      });

      footer.appendChild(actionsContainer);
      card.appendChild(footer);
    }

    return card;
  },

  /**
   * 動的にテーブルを作成
   */
  createTable(data, options = {}) {
    const {
      columns = [],
      sortable = true,
      searchable = false,
      striped = false,
      bordered = false,
      className = ''
    } = options;

    const wrapper = document.createElement('div');
    wrapper.className = 'table__wrapper';

    const table = document.createElement('table');
    table.className = `table ${striped ? 'table--striped' : ''} ${bordered ? 'table--bordered' : ''} ${className}`;

    // ヘッダー作成
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    
    columns.forEach(column => {
      const th = document.createElement('th');
      th.textContent = column.title || column.key;
      
      if (sortable && column.sortable !== false) {
        th.dataset.sortable = '';
        th.dataset.sortType = column.sortType || 'string';
      }
      
      headerRow.appendChild(th);
    });
    
    thead.appendChild(headerRow);
    table.appendChild(thead);

    // ボディ作成
    const tbody = document.createElement('tbody');
    
    data.forEach(row => {
      const tr = document.createElement('tr');
      
      columns.forEach(column => {
        const td = document.createElement('td');
        const value = row[column.key];
        
        if (column.render) {
          td.innerHTML = column.render(value, row);
        } else {
          td.textContent = value;
        }
        
        if (column.className) {
          td.className = column.className;
        }
        
        tr.appendChild(td);
      });
      
      tbody.appendChild(tr);
    });
    
    table.appendChild(tbody);
    wrapper.appendChild(table);

    return wrapper;
  },

  /**
   * レスポンシブグリッドを作成
   */
  createGrid(items, columns = 3) {
    const grid = document.createElement('div');
    grid.className = `grid grid--${columns}`;
    
    items.forEach(item => {
      const gridItem = document.createElement('div');
      gridItem.className = 'grid__item';
      
      if (typeof item === 'string') {
        gridItem.innerHTML = item;
      } else {
        gridItem.appendChild(item);
      }
      
      grid.appendChild(gridItem);
    });
    
    return grid;
  },

  /**
   * メディアオブジェクトを作成
   */
  createMediaObject(options = {}) {
    const {
      image = '',
      title = '',
      content = '',
      imageSize = '64px'
    } = options;

    const media = document.createElement('div');
    media.className = 'media';

    if (image) {
      const mediaObject = document.createElement('div');
      mediaObject.className = 'media__object';
      
      const img = document.createElement('img');
      img.src = image;
      img.alt = title;
      img.style.width = imageSize;
      img.style.height = imageSize;
      img.style.borderRadius = '50%';
      img.style.objectFit = 'cover';
      
      mediaObject.appendChild(img);
      media.appendChild(mediaObject);
    }

    const body = document.createElement('div');
    body.className = 'media__body';

    if (title) {
      const titleEl = document.createElement('h4');
      titleEl.className = 'media__title';
      titleEl.textContent = title;
      body.appendChild(titleEl);
    }

    if (content) {
      const contentEl = document.createElement('p');
      contentEl.className = 'media__text';
      contentEl.textContent = content;
      body.appendChild(contentEl);
    }

    media.appendChild(body);
    return media;
  }
};

// グローバルに公開
window.LayoutComponent = LayoutComponent;
window.LayoutUtils = LayoutUtils;

// DOM読み込み完了後に初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new LayoutComponent();
  });
} else {
  new LayoutComponent();
}