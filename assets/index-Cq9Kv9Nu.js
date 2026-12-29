(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var e=`BookHandoverDB`,t=1,n=`books`,r=()=>new Promise((r,i)=>{let a=indexedDB.open(e,t);a.onerror=e=>{console.error(`Database error:`,e.target.error),i(e.target.error)},a.onsuccess=e=>{r(e.target.result)},a.onupgradeneeded=e=>{let t=e.target.result;t.objectStoreNames.contains(n)||t.createObjectStore(n,{keyPath:`id`,autoIncrement:!0})}}),i=async e=>{let t=await r();return new Promise((r,i)=>{let a=t.transaction([n],`readwrite`),o=a.objectStore(n);a.oncomplete=()=>r(),a.onerror=e=>i(e.target.error),e.forEach(e=>{let t={title:e.title||`Unknown Title`,quantity:parseInt(e.quantity)||0,isbns:Array.isArray(e.isbns)?e.isbns:e.isbn?[e.isbn]:[],handedOver:parseInt(e.handedOver)||0,createdAt:new Date().toISOString()};o.add(t)})})},a=async()=>{let e=await r();return new Promise((t,r)=>{let i=e.transaction([n],`readonly`).objectStore(n).getAll();i.onsuccess=()=>t(i.result),i.onerror=e=>r(e.target.error)})},o=async(e,t)=>{let i=await r();return new Promise((r,a)=>{let o=i.transaction([n],`readwrite`).objectStore(n),s=o.get(e);s.onsuccess=()=>{let e=s.result;e.handedOver=t;let n=o.put(e);n.onsuccess=()=>r(),n.onerror=e=>a(e.target.error)},s.onerror=e=>a(e.target.error)})},s=async()=>{let e=await r();return new Promise((t,r)=>{let i=e.transaction([n],`readwrite`).objectStore(n).clear();i.onsuccess=()=>t(),i.onerror=e=>r(e.target.error)})},c=e=>new Promise(t=>setTimeout(t,e)),l=async e=>{let t=localStorage.getItem(`cors_proxy_url`);if(!t)return console.warn(`CORS Proxy URL is not set. Skipping fetch.`),``;let n=`${t}?${encodeURIComponent(e)}`;for(let e=0;e<5;e++)try{let t=await fetch(n);if(t.ok)return await t.text();if((t.status===429||t.status===400)&&(console.warn(`Proxy returned ${t.status}. Retrying (${e+1}/5)...`),e<4)){await c(1e3);continue}throw Error(`Proxy Error: ${t.status}`)}catch(t){if(e===4)throw t;console.warn(`Fetch error: ${t.message}. Retrying (${e+1}/5)...`),await c(1e3)}},u=async e=>{try{console.log(`Searching Books.com.tw for: ${e}`);let t=await l(`https://search.books.com.tw/search/query/key/${encodeURIComponent(e)}/cat/all`),n=new DOMParser,r=n.parseFromString(t,`text/html`).querySelector(`h4 a[href*="item/"]`);if(!r)return console.log(`No results found on Books.com.tw`),[];let i=r.getAttribute(`href`),a=i.match(/item\/([\w\d]+)/);if(!a||!a[1])return console.log(`Could not extract item ID from link:`,i),[];let o=`https://www.books.com.tw/products/${a[1]}`;console.log(`Constructed detail URL: ${o}`);let s=await l(o),c=n.parseFromString(s,`text/html`).body.textContent.match(/ISBN：(\d{13})/);return c&&c[1]?(console.log(`Found ISBN on Books.com.tw: ${c[1]}`),[c[1]]):[]}catch(e){return console.error(`Error searching Books.com.tw:`,e),[]}},d=async(e,t)=>{try{t&&t(`Google Books`);let n=localStorage.getItem(`google_books_api_key`),r=`https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(e)}&maxResults=5`;n&&(r+=`&key=${n}`);let i=await fetch(r);if(i.status===429)console.warn(`Google Books API Rate Limit Exceeded. Trying fallback...`);else if(i.ok){let e=await i.json();if(e.items&&e.items.length>0){let t=new Set;if(e.items.forEach(e=>{let n=e.volumeInfo?.industryIdentifiers;n&&n.forEach(e=>{e.type===`ISBN_13`&&t.add(e.identifier)})}),t.size>0)return Array.from(t)}}return localStorage.getItem(`cors_proxy_url`)?(console.log(`Google Books returned no results. Trying Books.com.tw fallback...`),t&&t(`Books.com.tw`),await u(e)):(console.log(`Google Books returned no results and no CORS Proxy set. Skipping Books.com.tw fallback.`),[])}catch(n){return console.error(`Error searching ISBN for "${e}":`,n),localStorage.getItem(`cors_proxy_url`)?(t&&t(`Books.com.tw`),await u(e)):[]}},f=e=>{let t=e.split(/\r?\n/).filter(e=>e.trim()!==``);return t.length===0?[]:(t[0].split(`,`).map(e=>e.trim().replace(/^"(.*)"$/,`$1`)),t.slice(1).map(e=>{let t=[],n=``,r=!1;for(let i=0;i<e.length;i++){let a=e[i];a===`"`?r=!r:a===`,`&&!r?(t.push(n.trim().replace(/^"(.*)"$/,`$1`)),n=``):n+=a}return t.push(n.trim().replace(/^"(.*)"$/,`$1`)),{title:t[0]||``,quantity:parseInt(t[1])||0}}).filter(e=>e.title!==``))},p=(e,t)=>{let n=new Blob([JSON.stringify(e,null,2)],{type:`application/json`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=t,document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(r)},m=null,h=()=>{(m||=new(window.AudioContext||window.webkitAudioContext)).state===`suspended`&&m.resume()},g=()=>{try{h();let e=m.createOscillator(),t=m.createGain();e.connect(t),t.connect(m.destination),e.type=`sine`,e.frequency.setValueAtTime(880,m.currentTime),t.gain.setValueAtTime(0,m.currentTime),t.gain.linearRampToValueAtTime(.1,m.currentTime+.05),t.gain.exponentialRampToValueAtTime(.01,m.currentTime+.2),e.start(),e.stop(m.currentTime+.2)}catch(e){console.error(`Audio playback failed:`,e)}},_=()=>{try{h();let e=m.createOscillator(),t=m.createGain();e.connect(t),t.connect(m.destination),e.type=`square`,e.frequency.setValueAtTime(150,m.currentTime),t.gain.setValueAtTime(0,m.currentTime),t.gain.linearRampToValueAtTime(.1,m.currentTime+.05),t.gain.exponentialRampToValueAtTime(.01,m.currentTime+.4),e.start(),e.stop(m.currentTime+.4)}catch(e){console.error(`Audio playback failed:`,e)}},v=[];document.addEventListener(`DOMContentLoaded`,async()=>{await r(),await b(),y(),S(`convert`),x()});var y=()=>{let e=document.querySelectorAll(`.nav-btn`);e.forEach(t=>{t.addEventListener(`click`,()=>{e.forEach(e=>e.classList.remove(`active`)),t.classList.add(`active`),S(t.getAttribute(`data-view`))})})},b=async()=>{v=await a(),x()},x=()=>{let e=v.reduce((e,t)=>e+t.quantity,0),t=v.reduce((e,t)=>e+t.handedOver,0),n=e>0?Math.round(t/e*100):0;document.getElementById(`overall-progress`).textContent=n},S=e=>{let t=document.getElementById(`view-container`);switch(document.querySelectorAll(`.nav-btn`).forEach(t=>{t.getAttribute(`data-view`)===e?t.classList.add(`active`):t.classList.remove(`active`)}),e){case`convert`:t.innerHTML=C(),w();break;case`upload`:t.innerHTML=E(),D();break;case`with-isbn`:t.innerHTML=k();break;case`without-isbn`:t.innerHTML=A();break;case`handover`:t.innerHTML=j(),M()}},C=()=>{let e=localStorage.getItem(`google_books_api_key`)?`
        <div class="api-key-section" style="margin-bottom: 2rem; padding: 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: rgba(35, 134, 54, 0.1);">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <p style="color: var(--success-color); font-weight: 600;">✅ API Key 已設定</p>
                <button class="btn btn-secondary" id="clear-api-key-btn" style="font-size: 0.85rem; padding: 0.4rem 0.8rem;">清除 API Key</button>
            </div>
        </div>`:`
        <div class="api-key-section" style="margin-bottom: 2rem; padding: 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-color);">
            <p style="margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-secondary);">設定 Google Books API Key (選填，可增加查詢配額)</p>
            <div style="display: flex; gap: 0.5rem;">
                <input type="text" id="api-key-input" placeholder="輸入 API Key..." style="flex: 1; padding: 0.5rem; border-radius: 6px; border: 1px solid var(--border-color); background: var(--panel-bg); color: var(--text-primary);">
                <button class="btn" id="save-api-key-btn" style="padding: 0.5rem 1rem;">儲存</button>
            </div>
        </div>`,t=localStorage.getItem(`cors_proxy_url`);return`
    <div class="view-card">
      <h2>📄 轉換書單 → 點交系統書單</h2>
      <p class="description">上傳 CSV 書單，系統會自動使用 Google Books API 查詢 ISBN，並產生點交系統專用的 JSON 檔案。</p>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          ${e}
          ${t?`
        <div class="proxy-url-section" style="margin-bottom: 2rem; padding: 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: rgba(88, 166, 255, 0.1);">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <p style="color: var(--accent-color); font-weight: 600;">🌐 CORS Proxy 已設定</p>
                    <p style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.2rem;">URL: ${t}</p>
                </div>
                <button class="btn btn-secondary" id="clear-proxy-url-btn" style="font-size: 0.85rem; padding: 0.4rem 0.8rem;">清除 Proxy</button>
            </div>
        </div>`:`
        <div class="proxy-url-section" style="margin-bottom: 2rem; padding: 1rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-color);">
            <p style="margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-secondary);">設定 CORS Proxy URL (選填，用於抓取博客來資料)</p>
            <p style="margin-bottom: 0.5rem; font-size: 0.75rem; color: var(--text-tertiary);">範例: https://proxy.example.com/api</p>
            <div style="display: flex; gap: 0.5rem;">
                <input type="text" id="proxy-url-input" placeholder="輸入完整 Proxy URL (包含 http/https)..." style="flex: 1; padding: 0.5rem; border-radius: 6px; border: 1px solid var(--border-color); background: var(--panel-bg); color: var(--text-primary);">
                <button class="btn" id="save-proxy-url-btn" style="padding: 0.5rem 1rem;">儲存</button>
            </div>
        </div>`}
      </div>

      <div class="upload-box" id="csv-upload-box">
        <p style="font-size: 2rem; margin-bottom: 1rem;">📤</p>
        <p>點擊或拖曳 CSV 檔案至此處</p>
        <input type="file" id="csv-file-input" accept=".csv" style="display: none;">
      </div>
      
      <div id="convert-result" style="margin-top: 2rem;"></div>
    </div>
  `},w=()=>{let e=document.getElementById(`csv-upload-box`),t=document.getElementById(`csv-file-input`),n=document.getElementById(`save-api-key-btn`),r=document.getElementById(`clear-api-key-btn`),i=document.getElementById(`api-key-input`);n&&n.addEventListener(`click`,()=>{let e=i.value.trim();e&&(localStorage.setItem(`google_books_api_key`,e),S(`convert`))}),r&&r.addEventListener(`click`,()=>{confirm(`確定要清除 API Key 嗎？`)&&(localStorage.removeItem(`google_books_api_key`),S(`convert`))});let a=document.getElementById(`save-proxy-url-btn`),o=document.getElementById(`clear-proxy-url-btn`),s=document.getElementById(`proxy-url-input`);a&&a.addEventListener(`click`,()=>{let e=s.value.trim();if(e){if(!e.startsWith(`http://`)&&!e.startsWith(`https://`)){alert(`請輸入包含 http:// 或 https:// 的完整 URL`);return}localStorage.setItem(`cors_proxy_url`,e),S(`convert`)}}),o&&o.addEventListener(`click`,()=>{confirm(`確定要清除 CORS Proxy URL 嗎？`)&&(localStorage.removeItem(`cors_proxy_url`),S(`convert`))}),e.addEventListener(`click`,()=>t.click()),t.addEventListener(`change`,async e=>{let t=e.target.files[0];t&&await T(t)}),e.addEventListener(`dragover`,t=>{t.preventDefault(),e.style.borderColor=`var(--accent-color)`}),e.addEventListener(`dragleave`,()=>{e.style.borderColor=`var(--border-color)`}),e.addEventListener(`drop`,async t=>{t.preventDefault(),e.style.borderColor=`var(--border-color)`;let n=t.dataTransfer.files[0];n&&n.name.endsWith(`.csv`)&&await T(n)})},T=async e=>{let t=document.getElementById(`convert-result`);t.innerHTML=`<div class="spinner"></div><p>正在讀取 CSV 並查詢 ISBN...</p>`;let n=f(await e.text());if(n.length===0){t.innerHTML=`<p style="color: var(--danger-color);">❌ CSV 檔案格式錯誤或無資料</p>`;return}let r=[];for(let e=0;e<n.length;e++){let i=n[e],a=await d(i.title,r=>{t.innerHTML=`<div class="spinner"></div>
                                   <p>正在查詢 ISBN... (${e+1}/${n.length})</p>
                                   <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.5rem;">來源: <span style="color: var(--accent-color); font-weight: 500;">${r}</span></p>
                                   <p style="font-size: 0.85rem; color: var(--text-secondary);">書名: ${i.title}</p>`});r.push({title:i.title,quantity:i.quantity,isbns:a}),await new Promise(e=>setTimeout(e,300))}let a=`<h3>✅ 轉換完成</h3>`;a+=`<table class="data-table"><thead><tr><th>書名</th><th>數量</th><th>ISBN</th></tr></thead><tbody>`,r.forEach(e=>{let t=e.isbns.length>0?e.isbns.join(`, `):`查無 ISBN`;a+=`<tr><td>${e.title}</td><td>${e.quantity}</td><td>${t}</td></tr>`}),a+=`</tbody></table>`,a+=`<div style="margin-top: 1.5rem;">`,a+=`<button class="btn" id="download-json-btn" style="margin-right: 1rem;">💾 下載 JSON 檔案</button>`,a+=`<button class="btn btn-primary" id="import-db-btn">📥 直接匯入資料庫</button>`,a+=`</div>`,t.innerHTML=a,document.getElementById(`download-json-btn`).addEventListener(`click`,()=>{let e=new Date().toISOString().split(`T`)[0];p(r,`book-handover-list-${e}.json`)}),document.getElementById(`import-db-btn`).addEventListener(`click`,async()=>{await i(r.map(e=>({title:e.title,quantity:parseInt(e.quantity)||0,isbns:Array.isArray(e.isbns)?e.isbns:[],handedOver:0}))),await b(),S(`upload`)})},E=()=>`
    <div class="view-card">
      <h2>📥 上傳點交系統書單</h2>
      <p class="description">上傳先前產生的 JSON 書單檔案，系統會將資料儲存至本地資料庫。</p>
      
      ${v.length>0?`
        <div style="background: rgba(88, 166, 255, 0.1); border: 1px solid var(--accent-color); border-radius: 8px; padding: 1rem; margin-bottom: 1.5rem;">
          <p style="color: var(--accent-color);">📊 資料庫中已有 ${v.length} 筆書籍資料</p>
          <div style="margin-top: 0.5rem;">
            <button class="btn" id="download-db-btn" style="margin-right: 0.5rem;">💾 下載書單</button>
            <button class="btn btn-danger" id="clear-db-btn">🗑️ 清空現有資料</button>
          </div>
        </div>
      `:``}
      
      <div class="upload-box" id="json-upload-box">
        <p style="font-size: 2rem; margin-bottom: 1rem;">📤</p>
        <p>點擊或拖曳 JSON 檔案至此處</p>
        <input type="file" id="json-file-input" accept=".json" style="display: none;">
      </div>
      
      <div id="upload-result" style="margin-top: 2rem;"></div>
    </div>
  `,D=()=>{let e=document.getElementById(`json-upload-box`),t=document.getElementById(`json-file-input`),n=document.getElementById(`clear-db-btn`),r=document.getElementById(`download-db-btn`);r&&r.addEventListener(`click`,()=>{p(v.map(e=>({title:e.title,quantity:e.quantity,isbns:e.isbns})),`book-handover-list-${new Date().toISOString().split(`T`)[0]}.json`)}),n&&n.addEventListener(`click`,async()=>{confirm(`確定要清空所有書籍資料嗎？此操作無法復原！`)&&(await s(),await b(),S(`upload`))}),e.addEventListener(`click`,()=>t.click()),t.addEventListener(`change`,async e=>{let t=e.target.files[0];t&&await O(t)}),e.addEventListener(`dragover`,t=>{t.preventDefault(),e.style.borderColor=`var(--accent-color)`}),e.addEventListener(`dragleave`,()=>{e.style.borderColor=`var(--border-color)`}),e.addEventListener(`drop`,async t=>{t.preventDefault(),e.style.borderColor=`var(--border-color)`;let n=t.dataTransfer.files[0];n&&n.name.endsWith(`.json`)&&await O(n)})},O=async e=>{let t=document.getElementById(`upload-result`);try{let n=await e.text(),r=JSON.parse(n);if(!Array.isArray(r))throw Error(`JSON 格式錯誤：必須是陣列`);let a=r.map(e=>({title:e.title,quantity:parseInt(e.quantity)||0,isbns:Array.isArray(e.isbns)?e.isbns:[],handedOver:0}));await i(a),await b(),t.innerHTML=`<p style="color: var(--success-color);">✅ 成功上傳 ${a.length} 筆書籍資料！</p>`,setTimeout(()=>S(`upload`),1500)}catch(e){t.innerHTML=`<p style="color: var(--danger-color);">❌ 上傳失敗: ${e.message}</p>`}},k=()=>{let e=v.filter(e=>e.isbns&&e.isbns.length>0),t=e.filter(e=>e.handedOver<e.quantity),n=e.filter(e=>e.handedOver>=e.quantity),r=t.reduce((e,t)=>e+(t.quantity-t.handedOver),0),i=n.reduce((e,t)=>e+t.handedOver,0);return`
    <div class="view-card">
      <h2>✅ 有 ISBN 的書籍</h2>
      <p class="description">顯示所有已查詢到 ISBN 的書籍資料</p>
      
      <div class="book-list-section">
        <h3>
          📋 未點交的書
          <span style="color: var(--warning-color); font-size: 0.9em;">
            (${t.length} 款 / 共 ${r} 本)
          </span>
        </h3>
        ${P(t)}
      </div>
      
      <div class="book-list-section" style="margin-top: 1.5rem;">
        <h3>
          ✅ 已點交的書
          <span style="color: var(--success-color); font-size: 0.9em;">
            (${n.length} 款 / 共 ${i} 本)
          </span>
        </h3>
        ${P(n)}
      </div>
    </div>
  `},A=()=>{let e=v.filter(e=>!e.isbns||e.isbns.length===0),t=e.filter(e=>e.handedOver<e.quantity),n=e.filter(e=>e.handedOver>=e.quantity),r=t.reduce((e,t)=>e+(t.quantity-t.handedOver),0),i=n.reduce((e,t)=>e+t.handedOver,0);return`
    <div class="view-card">
      <h2>❌ 沒有 ISBN 的書籍</h2>
      <p class="description">顯示所有未查詢到 ISBN 的書籍資料</p>
      
      <div class="book-list-section">
        <h3>
          📋 未點交的書
          <span style="color: var(--warning-color); font-size: 0.9em;">
            (${t.length} 款 / 共 ${r} 本)
          </span>
        </h3>
        ${P(t,!0)}
      </div>

      <div class="book-list-section" style="margin-top: 1.5rem;">
        <h3>
          ✅ 已點交的書
          <span style="color: var(--success-color); font-size: 0.9em;">
            (${n.length} 款 / 共 ${i} 本)
          </span>
        </h3>
        ${P(n,!0)}
      </div>
    </div>
  `},j=()=>{let e=v.filter(e=>e.handedOver<e.quantity),t=v.filter(e=>e.handedOver>=e.quantity),n=e.reduce((e,t)=>e+(t.quantity-t.handedOver),0),r=t.reduce((e,t)=>e+t.handedOver,0);return`
    <div class="handover-view">
      <div class="split-left">
        <div class="book-list-section">
          <h3>
            📋 未點交的書
            <span id="pending-stats" style="color: var(--warning-color); font-size: 0.9em;">
              (${e.length} 款 / 共 ${n} 本)
            </span>
          </h3>
          <div id="pending-books">${N(e,!0,`pending`)}</div>
        </div>
        
        <div class="book-list-section">
          <h3>
            ✅ 已點交的書
            <span id="completed-stats" style="color: var(--success-color); font-size: 0.9em;">
              (${t.length} 款 / 共 ${r} 本)
            </span>
          </h3>
          <div id="completed-books">${N(t,!0,`completed`)}</div>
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
      </div>
    </div>
  `},M=()=>{let e=document.getElementById(`isbn-input`),t=document.getElementById(`match-result`),n=document.getElementById(`pending-books`),r=document.getElementById(`completed-books`),i=()=>{let e=v.filter(e=>e.handedOver<e.quantity),t=v.filter(e=>e.handedOver>=e.quantity);document.getElementById(`pending-books`).innerHTML=N(e,!0,`pending`),document.getElementById(`completed-books`).innerHTML=N(t,!0,`completed`);let n=e.reduce((e,t)=>e+(t.quantity-t.handedOver),0),r=t.reduce((e,t)=>e+t.handedOver,0),i=document.getElementById(`pending-stats`),a=document.getElementById(`completed-stats`);i&&(i.textContent=`(${e.length} 款 / 共 ${n} 本)`),a&&(a.textContent=`(${t.length} 款 / 共 ${r} 本)`)},a=async e=>{if(e.target.classList.contains(`btn-handover`)){let t=parseInt(e.target.getAttribute(`data-book-id`)),n=v.find(e=>e.id===t);if(n){let t;e.target.classList.contains(`btn-increment`)?t=n.handedOver+1:e.target.classList.contains(`btn-decrement`)&&(t=Math.max(0,n.handedOver-1)),t!==void 0&&(await o(n.id,t),await b(),i(),x())}}};n&&n.addEventListener(`click`,a),r&&r.addEventListener(`click`,a),e.addEventListener(`keypress`,async n=>{if(n.key===`Enter`){let n=e.value.trim();if(!n)return;let r=v.find(e=>e.isbns&&e.isbns.some(e=>e===n));if(r&&r.handedOver<r.quantity){let e=r.handedOver+1;await o(r.id,e),await b(),g(),t.innerHTML=`
          <div style="background: rgba(35, 134, 54, 0.2); border: 1px solid var(--success-color); border-radius: 8px; padding: 1rem;">
            <p style="color: var(--success-color); font-weight: 600;">✅ 點交成功！</p>
            <p style="margin-top: 0.5rem;">${r.title}</p>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">已點交: ${e}/${r.quantity}</p>
          </div>
        `,i(),x()}else r&&r.handedOver>=r.quantity?(_(),t.innerHTML=`
          <div style="background: rgba(210, 153, 34, 0.2); border: 1px solid var(--warning-color); border-radius: 8px; padding: 1rem;">
            <p style="color: var(--warning-color); font-weight: 600;">⚠️ 此書已全部點交完成</p>
            <p style="margin-top: 0.5rem;">${r.title}</p>
          </div>
        `):(_(),t.innerHTML=`
          <div style="background: rgba(248, 81, 73, 0.2); border: 1px solid var(--danger-color); border-radius: 8px; padding: 1rem;">
            <p style="color: var(--danger-color); font-weight: 600;">❌ 找不到符合的書籍</p>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">ISBN: ${n}</p>
          </div>
        `);e.value=``,setTimeout(()=>{t.innerHTML=``},2e3)}})},N=(e,t=!1,n=`pending`)=>{if(e.length===0)return`<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">目前沒有資料</p>`;let r=`<table class="data-table"><thead><tr><th>書名</th><th>數量</th><th>ISBN</th><th>已點交</th>`;return t&&(r+=`<th>手動點交</th>`),r+=`</tr></thead><tbody>`,e.forEach(e=>{let i=`查無 ISBN`,a=e.title;if(e.isbns&&e.isbns.length>0)i=e.isbns.join(`, `);else{let t=`https://search.books.com.tw/search/query/key/${encodeURIComponent(e.title)}/cat/all`;a+=` <a href="${t}" target="_blank" style="text-decoration: none; font-size: 0.8rem; margin-left: 0.5rem;" title="在博客來搜尋">🔍</a>`}r+=`
      <tr>
        <td>${a}</td>
        <td>${e.quantity}</td>
        <td style="font-size: 0.85rem; color: var(--text-secondary);">${i}</td>
        <td><span style="color: ${e.handedOver>=e.quantity?`var(--success-color)`:`var(--warning-color)`}; font-weight: 600;">${e.handedOver}/${e.quantity}</span></td>`,t&&(r+=`<td><div class="btn-group">`,r+=n===`completed`?`<button class="btn-handover btn-decrement" data-book-id="${e.id}">-1</button>`:`<button class="btn-handover btn-decrement" data-book-id="${e.id}">-1</button>
                         <button class="btn-handover btn-increment" data-book-id="${e.id}">+1</button>`,r+=`</div></td>`),r+=`</tr>`}),r+=`</tbody></table>`},P=(e,t=!1)=>{if(e.length===0)return`<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">目前沒有資料</p>`;let n=`<table class="data-table"><thead><tr><th>書名</th><th>數量</th><th>ISBN</th><th>已點交</th></tr></thead><tbody>`;return e.forEach(e=>{let r=`查無 ISBN`,i=e.title;if(!t&&e.isbns&&e.isbns.length>0)r=e.isbns.join(`, `);else if(t){let t=`https://search.books.com.tw/search/query/key/${encodeURIComponent(e.title)}/cat/all`;i+=` <a href="${t}" target="_blank" style="text-decoration: none; font-size: 0.8rem; margin-left: 0.5rem;" title="在博客來搜尋">🔍</a>`}n+=`
      <tr>
        <td>${i}</td>
        <td>${e.quantity}</td>
        <td style="font-size: 0.85rem; color: var(--text-secondary);">${r}</td>
        <td><span style="color: ${e.handedOver>=e.quantity?`var(--success-color)`:`var(--warning-color)`}; font-weight: 600;">${e.handedOver}/${e.quantity}</span></td>
      </tr>
    `}),n+=`</tbody></table>`};