import { updateBookHandedOver, addHandoverHistory } from '../db.js';
import { playSuccessSound, playErrorSound, escapeHtml, formatHistoryTime } from '../utils.js';

// ===== VIEW 5: Handover System =====
export const renderHandoverView = (booksData, handoverHistory) => {
    const pending = booksData.filter(book => book.handedOver < book.quantity);
    const completed = booksData.filter(book => book.handedOver >= book.quantity);

    const pendingTotal = pending.reduce((sum, book) => sum + (book.quantity - book.handedOver), 0);
    const completedTotal = completed.reduce((sum, book) => sum + book.handedOver, 0);

    return `
    <div class="handover-view">
      <div class="split-left">
        <div class="book-list-section">
          <h3>
            📋 未點交的書
            <span id="pending-stats" style="color: var(--warning-color); font-size: 0.9em;">
              (${pending.length} 款 / 共 ${pendingTotal} 本)
            </span>
          </h3>
          <div id="pending-books">${renderHandoverBookTable(pending, true, 'pending')}</div>
        </div>
        
        <div class="book-list-section">
          <h3>
            ✅ 已點交的書
            <span id="completed-stats" style="color: var(--success-color); font-size: 0.9em;">
              (${completed.length} 款 / 共 ${completedTotal} 本)
            </span>
          </h3>
          <div id="completed-books">${renderHandoverBookTable(completed, true, 'completed')}</div>
        </div>
      </div>
      
      <div class="split-right">
        <div class="view-card">
          <h3>🔍 輸入 ISBN</h3>
          <p class="description">掃描或輸入書籍的 ISBN 條碼</p>
          
          <div class="input-group">
            <input type="text" id="isbn-input" placeholder="請輸入 ISBN..." autofocus>
            <div id="match-result" style="margin-top: 1rem; min-height: 60px;"></div>
          </div>
        </div>

        <div class="view-card history-card">
          <div class="history-card-header">
            <h3>🕘 點交歷史</h3>
            <span id="history-count" class="history-count">(${handoverHistory.length} 筆)</span>
          </div>
          <div id="handover-history-list" class="history-list">
            ${renderHandoverHistoryList(handoverHistory)}
          </div>
        </div>
      </div>
    </div>
  `;
};

export const setupHandoverHandlers = ({ getBooksData, getHandoverHistory, reloadData }) => {
    const isbnInput = document.getElementById('isbn-input');
    const matchResult = document.getElementById('match-result');
    const pendingBooksContainer = document.getElementById('pending-books');
    const completedBooksContainer = document.getElementById('completed-books');

    const refreshBookLists = () => {
        const booksData = getBooksData();
        const handoverHistory = getHandoverHistory();
        const pending = booksData.filter(book => book.handedOver < book.quantity);
        const completed = booksData.filter(book => book.handedOver >= book.quantity);

        document.getElementById('pending-books').innerHTML = renderHandoverBookTable(
            pending,
            true,
            'pending'
        );
        document.getElementById('completed-books').innerHTML = renderHandoverBookTable(
            completed,
            true,
            'completed'
        );

        const pendingTotal = pending.reduce((sum, book) => sum + (book.quantity - book.handedOver), 0);
        const completedTotal = completed.reduce((sum, book) => sum + book.handedOver, 0);

        const pendingStats = document.getElementById('pending-stats');
        const completedStats = document.getElementById('completed-stats');

        if (pendingStats) pendingStats.textContent = `(${pending.length} 款 / 共 ${pendingTotal} 本)`;
        if (completedStats) completedStats.textContent = `(${completed.length} 款 / 共 ${completedTotal} 本)`;

        const historyList = document.getElementById('handover-history-list');
        const historyCount = document.getElementById('history-count');
        if (historyList) historyList.innerHTML = renderHandoverHistoryList(handoverHistory);
        if (historyCount) historyCount.textContent = `(${handoverHistory.length} 筆)`;
    };

    const handleButtonClick = async (e) => {
        if (e.target.classList.contains('btn-handover')) {
            const bookId = parseInt(e.target.getAttribute('data-book-id'));
            const book = getBooksData().find(b => b.id === bookId);

            if (book) {
                let newHandedOver;
                let action;
                if (e.target.classList.contains('btn-increment')) {
                    newHandedOver = book.handedOver + 1;
                    action = 'increment';
                } else if (e.target.classList.contains('btn-decrement')) {
                    if (book.handedOver <= 0) return;
                    newHandedOver = Math.max(0, book.handedOver - 1);
                    action = 'decrement';
                }

                if (newHandedOver !== undefined) {
                    await updateBookHandedOver(book.id, newHandedOver);
                    await addHandoverHistory({
                        bookId: book.id,
                        title: book.title,
                        isbn: book.isbns && book.isbns.length > 0 ? book.isbns[0] : '',
                        action,
                        method: 'manual'
                    });
                    await reloadData();
                    refreshBookLists();
                }
            }
        }
    };

    if (pendingBooksContainer) {
        pendingBooksContainer.addEventListener('click', handleButtonClick);
    }
    if (completedBooksContainer) {
        completedBooksContainer.addEventListener('click', handleButtonClick);
    }

    isbnInput.addEventListener('keypress', async (e) => {
        if (e.key === 'Enter') {
            const isbn = isbnInput.value.trim();
            if (!isbn) return;

            const matchedBook = getBooksData().find(book =>
                book.isbns && book.isbns.some(bookIsbn => bookIsbn === isbn)
            );

            if (matchedBook && matchedBook.handedOver < matchedBook.quantity) {
                const newHandedOver = matchedBook.handedOver + 1;
                await updateBookHandedOver(matchedBook.id, newHandedOver);
                await addHandoverHistory({
                    bookId: matchedBook.id,
                    title: matchedBook.title,
                    isbn,
                    action: 'increment',
                    method: 'isbn'
                });
                await reloadData();

                playSuccessSound();

                matchResult.innerHTML = `
          <div style="background: rgba(35, 134, 54, 0.2); border: 1px solid var(--success-color); border-radius: 8px; padding: 1rem;">
            <p style="color: var(--success-color); font-weight: 600;">✅ 點交成功！</p>
            <p style="margin-top: 0.5rem;">${matchedBook.title}</p>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">已點交: ${newHandedOver}/${matchedBook.quantity}</p>
          </div>
        `;

                refreshBookLists();
            } else if (matchedBook && matchedBook.handedOver >= matchedBook.quantity) {
                playErrorSound();

                matchResult.innerHTML = `
          <div style="background: rgba(210, 153, 34, 0.2); border: 1px solid var(--warning-color); border-radius: 8px; padding: 1rem;">
            <p style="color: var(--warning-color); font-weight: 600;">⚠️ 此書已全部點交完成</p>
            <p style="margin-top: 0.5rem;">${matchedBook.title}</p>
          </div>
        `;
            } else {
                playErrorSound();

                matchResult.innerHTML = `
          <div style="background: rgba(248, 81, 73, 0.2); border: 1px solid var(--danger-color); border-radius: 8px; padding: 1rem;">
            <p style="color: var(--danger-color); font-weight: 600;">❌ 找不到符合的書籍</p>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">ISBN: ${isbn}</p>
          </div>
        `;
            }

            isbnInput.value = '';
            setTimeout(() => {
                matchResult.innerHTML = '';
            }, 2000);
        }
    });
};

const renderHandoverHistoryList = (history) => {
    if (!history || history.length === 0) {
        return '<p class="history-empty">尚無點交紀錄</p>';
    }

    return history
        .map((item, idx) => ({ ...item, seq: idx + 1 }))
        .reverse()
        .map(item => {
            const methodClass = item.method === 'isbn' ? 'method-isbn' : 'method-manual';
            const methodLabel = item.method === 'isbn' ? '輸入 ISBN' : '手動點交';
            const actionClass = item.action === 'decrement' ? 'action-dec' : 'action-inc';
            const actionLabel = item.action === 'decrement' ? '-1' : '+1';
            const fullTime = new Date(item.timestamp).toLocaleString('zh-TW', { hour12: false });
            const isbnHtml = item.isbn ? `<span class="history-isbn">${escapeHtml(item.isbn)}</span>` : '';

            return `
              <div class="history-item">
                <div class="history-item-top">
                  <span class="history-seq">#${item.seq}</span>
                  <span class="history-time" title="${escapeHtml(fullTime)}">${escapeHtml(formatHistoryTime(item.timestamp))}</span>
                </div>
                <div class="history-title">${escapeHtml(item.title)}</div>
                <div class="history-item-bottom">
                  <span class="history-badge ${methodClass}">${methodLabel}</span>
                  <span class="history-badge ${actionClass}">${actionLabel}</span>
                  ${isbnHtml}
                </div>
              </div>
            `;
        })
        .join('');
};

const renderHandoverBookTable = (books, showHandoverButton = false, buttonType = 'pending') => {
    if (books.length === 0) {
        return '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">目前沒有資料</p>';
    }

    let html = '<table class="data-table"><thead><tr><th>書名</th><th>數量</th><th>ISBN</th><th>已點交</th>';
    if (showHandoverButton) {
        html += '<th>手動點交</th>';
    }
    html += '</tr></thead><tbody>';

    books.forEach(book => {
        let isbnDisplay = '查無 ISBN';
        let titleHtml = book.title;

        if (book.isbns && book.isbns.length > 0) {
            isbnDisplay = book.isbns.join(', ');
        } else {
            const searchUrl = `https://search.books.com.tw/search/query/key/${encodeURIComponent(book.title)}/cat/all`;
            titleHtml += ` <a href="${searchUrl}" target="_blank" style="text-decoration: none; font-size: 0.8rem; margin-left: 0.5rem;" title="在博客來搜尋">🔍</a>`;
        }

        html += `
      <tr>
        <td>${titleHtml}</td>
        <td>${book.quantity}</td>
        <td style="font-size: 0.85rem; color: var(--text-secondary);">${isbnDisplay}</td>
        <td><span style="color: ${book.handedOver >= book.quantity ? 'var(--success-color)' : 'var(--warning-color)'}; font-weight: 600;">${book.handedOver}/${book.quantity}</span></td>`;

        if (showHandoverButton) {
            html += `<td><div class="btn-group">`;
            if (buttonType === 'completed') {
                html += `<button class="btn-handover btn-decrement" data-book-id="${book.id}">-1</button>`;
            } else {
                html += `<button class="btn-handover btn-decrement" data-book-id="${book.id}">-1</button>
                         <button class="btn-handover btn-increment" data-book-id="${book.id}">+1</button>`;
            }
            html += `</div></td>`;
        }
        html += '</tr>';
    });
    html += '</tbody></table>';
    return html;
};
