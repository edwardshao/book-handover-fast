// ===== VIEW 3: Books with ISBN =====
export const renderWithISBNView = (booksData) => {
    const booksWithISBN = booksData.filter(book => book.isbns && book.isbns.length > 0);
    const pending = booksWithISBN.filter(book => book.handedOver < book.quantity);
    const completed = booksWithISBN.filter(book => book.handedOver >= book.quantity);

    const pendingTotal = pending.reduce((sum, book) => sum + (book.quantity - book.handedOver), 0);
    const completedTotal = completed.reduce((sum, book) => sum + book.handedOver, 0);

    return `
    <div class="view-card">
      <h2>✅ 有 ISBN 的書籍</h2>
      <p class="description">顯示所有已查詢到 ISBN 的書籍資料</p>
      
      <div class="book-list-section">
        <h3>
          📋 未點交的書
          <span style="color: var(--warning-color); font-size: 0.9em;">
            (${pending.length} 款 / 共 ${pendingTotal} 本)
          </span>
        </h3>
        ${renderBookTable(pending)}
      </div>
      
      <div class="book-list-section" style="margin-top: 1.5rem;">
        <h3>
          ✅ 已點交的書
          <span style="color: var(--success-color); font-size: 0.9em;">
            (${completed.length} 款 / 共 ${completedTotal} 本)
          </span>
        </h3>
        ${renderBookTable(completed)}
      </div>
    </div>
  `;
};

// ===== VIEW 4: Books without ISBN =====
export const renderWithoutISBNView = (booksData) => {
    const booksWithoutISBN = booksData.filter(book => !book.isbns || book.isbns.length === 0);
    const pending = booksWithoutISBN.filter(book => book.handedOver < book.quantity);
    const completed = booksWithoutISBN.filter(book => book.handedOver >= book.quantity);

    const pendingTotal = pending.reduce((sum, book) => sum + (book.quantity - book.handedOver), 0);
    const completedTotal = completed.reduce((sum, book) => sum + book.handedOver, 0);

    return `
    <div class="view-card">
      <h2>❌ 沒有 ISBN 的書籍</h2>
      <p class="description">顯示所有未查詢到 ISBN 的書籍資料</p>
      
      <div class="book-list-section">
        <h3>
          📋 未點交的書
          <span style="color: var(--warning-color); font-size: 0.9em;">
            (${pending.length} 款 / 共 ${pendingTotal} 本)
          </span>
        </h3>
        ${renderBookTable(pending, true)}
      </div>

      <div class="book-list-section" style="margin-top: 1.5rem;">
        <h3>
          ✅ 已點交的書
          <span style="color: var(--success-color); font-size: 0.9em;">
            (${completed.length} 款 / 共 ${completedTotal} 本)
          </span>
        </h3>
        ${renderBookTable(completed, true)}
      </div>
    </div>
  `;
};

const renderBookTable = (books, showNoISBN = false) => {
    if (books.length === 0) {
        return '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">目前沒有資料</p>';
    }

    let html = '<table class="data-table"><thead><tr><th>書名</th><th>數量</th><th>ISBN</th><th>已點交</th></tr></thead><tbody>';
    books.forEach(book => {
        let isbnDisplay = '查無 ISBN';
        let titleHtml = book.title;

        if (!showNoISBN && book.isbns && book.isbns.length > 0) {
            isbnDisplay = book.isbns.join(', ');
        } else if (showNoISBN) {
            const searchUrl = `https://search.books.com.tw/search/query/key/${encodeURIComponent(book.title)}/cat/all`;
            titleHtml += ` <a href="${searchUrl}" target="_blank" style="text-decoration: none; font-size: 0.8rem; margin-left: 0.5rem;" title="在博客來搜尋">🔍</a>`;
        }

        html += `
      <tr>
        <td>${titleHtml}</td>
        <td>${book.quantity}</td>
        <td style="font-size: 0.85rem; color: var(--text-secondary);">${isbnDisplay}</td>
        <td><span style="color: ${book.handedOver >= book.quantity ? 'var(--success-color)' : 'var(--warning-color)'}; font-weight: 600;">${book.handedOver}/${book.quantity}</span></td>
      </tr>
    `;
    });
    html += '</tbody></table>';
    return html;
};
