import { saveBooks, clearAllBooks, clearHandoverHistory } from '../db.js';
import { downloadJSON } from '../utils.js';

// ===== VIEW 2: Upload JSON =====
export const renderUploadView = (booksData) => {
    const hasData = booksData.length > 0;

    return `
    <div class="view-card">
      <h2>📥 上傳點交系統書單</h2>
      <p class="description">上傳先前產生的 JSON 書單檔案，系統會將資料儲存至本地資料庫。</p>
      
      ${hasData ? `
        <div style="background: rgba(88, 166, 255, 0.1); border: 1px solid var(--accent-color); border-radius: 8px; padding: 1rem; margin-bottom: 1.5rem;">
          <p style="color: var(--accent-color);">📊 資料庫中已有 ${booksData.length} 筆書籍資料</p>
          <div style="margin-top: 0.5rem;">
            <button class="btn" id="download-db-btn" style="margin-right: 0.5rem;">💾 下載書單</button>
            <button class="btn btn-danger" id="clear-db-btn">🗑️ 清空現有資料</button>
          </div>
        </div>
      ` : ''}
      
      <div class="upload-box" id="json-upload-box">
        <p style="font-size: 2rem; margin-bottom: 1rem;">📤</p>
        <p>點擊或拖曳 JSON 檔案至此處</p>
        <input type="file" id="json-file-input" accept=".json" style="display: none;">
      </div>
      
      <div id="upload-result" style="margin-top: 2rem;"></div>
    </div>
  `;
};

export const setupUploadHandlers = ({ getBooksData, reloadData, renderView }) => {
    const uploadBox = document.getElementById('json-upload-box');
    const fileInput = document.getElementById('json-file-input');
    const clearBtn = document.getElementById('clear-db-btn');
    const downloadBtn = document.getElementById('download-db-btn');

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            const exportData = getBooksData().map(book => ({
                title: book.title,
                quantity: book.quantity,
                isbns: book.isbns
            }));
            const timestamp = new Date().toISOString().split('T')[0];
            downloadJSON(exportData, `book-handover-list-${timestamp}.json`);
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', async () => {
            if (confirm('確定要清空所有書籍資料嗎？此操作無法復原！')) {
                await clearAllBooks();
                await clearHandoverHistory();
                await reloadData();
                renderView('upload');
            }
        });
    }

    uploadBox.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
            await processJSONFile(file, { reloadData, renderView });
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
        if (file && file.name.endsWith('.json')) {
            await processJSONFile(file, { reloadData, renderView });
        }
    });
};

const processJSONFile = async (file, { reloadData, renderView }) => {
    const resultDiv = document.getElementById('upload-result');

    try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (!Array.isArray(data)) {
            throw new Error('JSON 格式錯誤：必須是陣列');
        }

        const books = data.map(item => ({
            title: item.title,
            quantity: parseInt(item.quantity) || 0,
            isbns: Array.isArray(item.isbns) ? item.isbns : [],
            handedOver: 0
        }));

        await saveBooks(books);
        await reloadData();

        resultDiv.innerHTML = `<p style="color: var(--success-color);">✅ 成功上傳 ${books.length} 筆書籍資料！</p>`;

        setTimeout(() => renderView('upload'), 1500);
    } catch (error) {
        resultDiv.innerHTML = `<p style="color: var(--danger-color);">❌ 上傳失敗: ${error.message}</p>`;
    }
};
