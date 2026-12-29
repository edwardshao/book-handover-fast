import { saveBooks } from '../db.js';
import { searchISBNByTitle } from '../api.js';
import { parseCSV, downloadJSON } from '../utils.js';

// ===== VIEW 1: Convert CSV to JSON =====
export const renderConvertView = () => {
    const apiKey = localStorage.getItem('google_books_api_key');
    const apiKeyHtml = apiKey
        ? `
        <div class="api-key-section" style="margin-bottom: 2rem; padding: 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: rgba(35, 134, 54, 0.1);">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <p style="color: var(--success-color); font-weight: 600;">✅ API Key 已設定</p>
                <button class="btn btn-secondary" id="clear-api-key-btn" style="font-size: 0.85rem; padding: 0.4rem 0.8rem;">清除 API Key</button>
            </div>
        </div>`
        : `
        <div class="api-key-section" style="margin-bottom: 2rem; padding: 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-color);">
            <p style="margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-secondary);">設定 Google Books API Key (選填，可增加查詢配額)</p>
            <div style="display: flex; gap: 0.5rem;">
                <input type="text" id="api-key-input" placeholder="輸入 API Key..." style="flex: 1; padding: 0.5rem; border-radius: 6px; border: 1px solid var(--border-color); background: var(--panel-bg); color: var(--text-primary);">
                <button class="btn" id="save-api-key-btn" style="padding: 0.5rem 1rem;">儲存</button>
            </div>
        </div>`;

    const proxyUrl = localStorage.getItem('cors_proxy_url');
    const proxyUrlHtml = proxyUrl
        ? `
        <div class="proxy-url-section" style="margin-bottom: 2rem; padding: 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: rgba(88, 166, 255, 0.1);">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <p style="color: var(--accent-color); font-weight: 600;">🌐 CORS Proxy 已設定</p>
                    <p style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.2rem;">URL: ${proxyUrl}</p>
                </div>
                <button class="btn btn-secondary" id="clear-proxy-url-btn" style="font-size: 0.85rem; padding: 0.4rem 0.8rem;">清除 Proxy</button>
            </div>
        </div>`
        : `
        <div class="proxy-url-section" style="margin-bottom: 2rem; padding: 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-color);">
            <p style="margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-secondary);">設定 CORS Proxy URL (選填，用於抓取博客來資料)</p>
            <p style="margin-bottom: 0.5rem; font-size: 0.75rem; color: var(--text-tertiary);">範例: https://proxy.example.com/api</p>
            <div style="display: flex; gap: 0.5rem;">
                <input type="text" id="proxy-url-input" placeholder="輸入完整 Proxy URL (包含 http/https)..." style="flex: 1; padding: 0.5rem; border-radius: 6px; border: 1px solid var(--border-color); background: var(--panel-bg); color: var(--text-primary);">
                <button class="btn" id="save-proxy-url-btn" style="padding: 0.5rem 1rem;">儲存</button>
            </div>
        </div>`;

    return `
    <div class="view-card">
      <h2>📄 轉換書單 → 點交系統書單</h2>
      <p class="description">上傳 CSV 書單，系統會自動使用 Google Books API 查詢 ISBN，並產生點交系統專用的 JSON 檔案。</p>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          ${apiKeyHtml}
          ${proxyUrlHtml}
      </div>

      <div class="upload-box" id="csv-upload-box">
        <p style="font-size: 2rem; margin-bottom: 1rem;">📤</p>
        <p>點擊或拖曳 CSV 檔案至此處</p>
        <input type="file" id="csv-file-input" accept=".csv" style="display: none;">
      </div>
      
      <div id="convert-result" style="margin-top: 2rem;"></div>
    </div>
  `;
};

export const setupConvertHandlers = ({ reloadData, renderView }) => {
    const uploadBox = document.getElementById('csv-upload-box');
    const fileInput = document.getElementById('csv-file-input');

    // API Key Handlers
    const saveKeyBtn = document.getElementById('save-api-key-btn');
    const clearKeyBtn = document.getElementById('clear-api-key-btn');
    const apiKeyInput = document.getElementById('api-key-input');

    if (saveKeyBtn) {
        saveKeyBtn.addEventListener('click', () => {
            const key = apiKeyInput.value.trim();
            if (key) {
                localStorage.setItem('google_books_api_key', key);
                renderView('convert');
            }
        });
    }

    if (clearKeyBtn) {
        clearKeyBtn.addEventListener('click', () => {
            if (confirm('確定要清除 API Key 嗎？')) {
                localStorage.removeItem('google_books_api_key');
                renderView('convert');
            }
        });
    }

    // Proxy URL Handlers
    const saveProxyBtn = document.getElementById('save-proxy-url-btn');
    const clearProxyBtn = document.getElementById('clear-proxy-url-btn');
    const proxyUrlInput = document.getElementById('proxy-url-input');

    if (saveProxyBtn) {
        saveProxyBtn.addEventListener('click', () => {
            const url = proxyUrlInput.value.trim();
            if (url) {
                if (!url.startsWith('http://') && !url.startsWith('https://')) {
                    alert('請輸入包含 http:// 或 https:// 的完整 URL');
                    return;
                }
                localStorage.setItem('cors_proxy_url', url);
                renderView('convert');
            }
        });
    }

    if (clearProxyBtn) {
        clearProxyBtn.addEventListener('click', () => {
            if (confirm('確定要清除 CORS Proxy URL 嗎？')) {
                localStorage.removeItem('cors_proxy_url');
                renderView('convert');
            }
        });
    }

    uploadBox.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
            await processCSVFile(file, { reloadData, renderView });
        }
    });

    uploadBox.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadBox.style.borderColor = 'var(--accent-color)';
    });

    uploadBox.addEventListener('dragleave', () => {
        uploadBox.style.borderColor = 'var(--border-color)';
    });

    uploadBox.addEventListener('drop', async (e) => {
        e.preventDefault();
        uploadBox.style.borderColor = 'var(--border-color)';
        const file = e.dataTransfer.files[0];
        if (file && file.name.endsWith('.csv')) {
            await processCSVFile(file, { reloadData, renderView });
        }
    });
};

const processCSVFile = async (file, { reloadData, renderView }) => {
    const resultDiv = document.getElementById('convert-result');
    resultDiv.innerHTML = '<div class="spinner"></div><p>正在讀取 CSV 並查詢 ISBN...</p>';

    const text = await file.text();
    const books = parseCSV(text);

    if (books.length === 0) {
        resultDiv.innerHTML = '<p style="color: var(--danger-color);">❌ CSV 檔案格式錯誤或無資料</p>';
        return;
    }

    // Search ISBN for each book
    const results = [];
    for (let i = 0; i < books.length; i++) {
        const book = books[i];

        const isbns = await searchISBNByTitle(book.title, (source) => {
            resultDiv.innerHTML = `<div class="spinner"></div>
                                   <p>正在查詢 ISBN... (${i + 1}/${books.length})</p>
                                   <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.5rem;">來源: <span style="color: var(--accent-color); font-weight: 500;">${source}</span></p>
                                   <p style="font-size: 0.85rem; color: var(--text-secondary);">書名: ${book.title}</p>`;
        });
        results.push({
            title: book.title,
            quantity: book.quantity,
            isbns: isbns
        });

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 300));
    }

    // Display results
    let html = '<h3>✅ 轉換完成</h3>';
    html += '<table class="data-table"><thead><tr><th>書名</th><th>數量</th><th>ISBN</th></tr></thead><tbody>';
    results.forEach(book => {
        const isbnDisplay = book.isbns.length > 0 ? book.isbns.join(', ') : '查無 ISBN';
        html += `<tr><td>${book.title}</td><td>${book.quantity}</td><td>${isbnDisplay}</td></tr>`;
    });
    html += '</tbody></table>';
    html += '<div style="margin-top: 1.5rem;">';
    html += '<button class="btn" id="download-json-btn" style="margin-right: 1rem;">💾 下載 JSON 檔案</button>';
    html += '<button class="btn btn-primary" id="import-db-btn">📥 直接匯入資料庫</button>';
    html += '</div>';

    resultDiv.innerHTML = html;

    document.getElementById('download-json-btn').addEventListener('click', () => {
        const timestamp = new Date().toISOString().split('T')[0];
        downloadJSON(results, `book-handover-list-${timestamp}.json`);
    });

    document.getElementById('import-db-btn').addEventListener('click', async () => {
        const transformedBooks = results.map(item => ({
            title: item.title,
            quantity: parseInt(item.quantity) || 0,
            isbns: Array.isArray(item.isbns) ? item.isbns : [],
            handedOver: 0
        }));
        await saveBooks(transformedBooks);
        await reloadData();
        renderView('upload');
    });
};
