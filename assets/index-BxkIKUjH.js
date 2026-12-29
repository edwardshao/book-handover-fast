(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var e=`BookHandoverDB`,t=2,n=`books`,r=`handoverHistory`,i=()=>new Promise((i,a)=>{let o=indexedDB.open(e,t);o.onerror=e=>{console.error(`Database error:`,e.target.error),a(e.target.error)},o.onsuccess=e=>{i(e.target.result)},o.onupgradeneeded=e=>{let t=e.target.result;t.objectStoreNames.contains(n)||t.createObjectStore(n,{keyPath:`id`,autoIncrement:!0}),t.objectStoreNames.contains(r)||t.createObjectStore(r,{keyPath:`id`,autoIncrement:!0})}}),a=async e=>{let t=await i();return new Promise((r,i)=>{let a=t.transaction([n],`readwrite`),o=a.objectStore(n);a.oncomplete=()=>r(),a.onerror=e=>i(e.target.error),e.forEach(e=>{let t={title:e.title||`Unknown Title`,quantity:parseInt(e.quantity)||0,isbns:Array.isArray(e.isbns)?e.isbns:e.isbn?[e.isbn]:[],handedOver:parseInt(e.handedOver)||0,createdAt:new Date().toISOString()};o.add(t)})})},o=async()=>{let e=await i();return new Promise((t,r)=>{let i=e.transaction([n],`readonly`).objectStore(n).getAll();i.onsuccess=()=>t(i.result),i.onerror=e=>r(e.target.error)})},s=async(e,t)=>{let r=await i();return new Promise((i,a)=>{let o=r.transaction([n],`readwrite`).objectStore(n),s=o.get(e);s.onsuccess=()=>{let e=s.result;e.handedOver=t;let n=o.put(e);n.onsuccess=()=>i(),n.onerror=e=>a(e.target.error)},s.onerror=e=>a(e.target.error)})},c=async()=>{let e=await i();return new Promise((t,r)=>{let i=e.transaction([n],`readwrite`).objectStore(n).clear();i.onsuccess=()=>t(),i.onerror=e=>r(e.target.error)})},l=async e=>{let t=await i();return new Promise((n,i)=>{let a=t.transaction([r],`readwrite`).objectStore(r),o={bookId:e.bookId,title:e.title||`Unknown Title`,isbn:e.isbn||``,action:e.action||`increment`,method:e.method||`manual`,timestamp:e.timestamp||new Date().toISOString()},s=a.add(o);s.onsuccess=()=>n(s.result),s.onerror=e=>i(e.target.error)})},u=async()=>{let e=await i();return new Promise((t,n)=>{let i=e.transaction([r],`readonly`).objectStore(r).getAll();i.onsuccess=()=>t(i.result),i.onerror=e=>n(e.target.error)})},d=async()=>{let e=await i();return new Promise((t,n)=>{let i=e.transaction([r],`readwrite`).objectStore(r).clear();i.onsuccess=()=>t(),i.onerror=e=>n(e.target.error)})},f=e=>new Promise(t=>setTimeout(t,e)),p=async e=>{let t=localStorage.getItem(`cors_proxy_url`);if(!t)return console.warn(`CORS Proxy URL is not set. Skipping fetch.`),``;let n=`${t}?${encodeURIComponent(e)}`;for(let e=0;e<5;e++)try{let t=await fetch(n);if(t.ok)return await t.text();if((t.status===429||t.status===400)&&(console.warn(`Proxy returned ${t.status}. Retrying (${e+1}/5)...`),e<4)){await f(1e3);continue}throw Error(`Proxy Error: ${t.status}`)}catch(t){if(e===4)throw t;console.warn(`Fetch error: ${t.message}. Retrying (${e+1}/5)...`),await f(1e3)}},m=async e=>{try{console.log(`Searching Books.com.tw for: ${e}`);let t=await p(`https://search.books.com.tw/search/query/key/${encodeURIComponent(e)}/cat/all`),n=new DOMParser,r=n.parseFromString(t,`text/html`).querySelector(`h4 a[href*="item/"]`);if(!r)return console.log(`No results found on Books.com.tw`),[];let i=r.getAttribute(`href`),a=i.match(/item\/([\w\d]+)/);if(!a||!a[1])return console.log(`Could not extract item ID from link:`,i),[];let o=`https://www.books.com.tw/products/${a[1]}`;console.log(`Constructed detail URL: ${o}`);let s=await p(o),c=n.parseFromString(s,`text/html`).body.textContent.match(/ISBN：(\d{13})/);return c&&c[1]?(console.log(`Found ISBN on Books.com.tw: ${c[1]}`),[c[1]]):[]}catch(e){return console.error(`Error searching Books.com.tw:`,e),[]}},h=async(e,t)=>{try{t&&t(`Google Books`);let n=localStorage.getItem(`google_books_api_key`),r=`https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(e)}&maxResults=5`;n&&(r+=`&key=${n}`);let i=await fetch(r);if(i.status===429)console.warn(`Google Books API Rate Limit Exceeded. Trying fallback...`);else if(i.ok){let e=await i.json();if(e.items&&e.items.length>0){let t=new Set;if(e.items.forEach(e=>{let n=e.volumeInfo?.industryIdentifiers;n&&n.forEach(e=>{e.type===`ISBN_13`&&t.add(e.identifier)})}),t.size>0)return Array.from(t)}}return localStorage.getItem(`cors_proxy_url`)?(console.log(`Google Books returned no results. Trying Books.com.tw fallback...`),t&&t(`Books.com.tw`),await m(e)):(console.log(`Google Books returned no results and no CORS Proxy set. Skipping Books.com.tw fallback.`),[])}catch(n){return console.error(`Error searching ISBN for "${e}":`,n),localStorage.getItem(`cors_proxy_url`)?(t&&t(`Books.com.tw`),await m(e)):[]}},g=e=>{let t=e.split(/\r?\n/).filter(e=>e.trim()!==``);return t.length===0?[]:(t[0].split(`,`).map(e=>e.trim().replace(/^"(.*)"$/,`$1`)),t.slice(1).map(e=>{let t=[],n=``,r=!1;for(let i=0;i<e.length;i++){let a=e[i];a===`"`?r=!r:a===`,`&&!r?(t.push(n.trim().replace(/^"(.*)"$/,`$1`)),n=``):n+=a}return t.push(n.trim().replace(/^"(.*)"$/,`$1`)),{title:t[0]||``,quantity:parseInt(t[1])||0}}).filter(e=>e.title!==``))},_=(e,t)=>{let n=new Blob([JSON.stringify(e,null,2)],{type:`application/json`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=t,document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(r)},v=null,y=()=>{(v||=new(window.AudioContext||window.webkitAudioContext)).state===`suspended`&&v.resume()},b=()=>{try{y();let e=v.createOscillator(),t=v.createGain();e.connect(t),t.connect(v.destination),e.type=`sine`,e.frequency.setValueAtTime(880,v.currentTime),t.gain.setValueAtTime(0,v.currentTime),t.gain.linearRampToValueAtTime(.1,v.currentTime+.05),t.gain.exponentialRampToValueAtTime(.01,v.currentTime+.2),e.start(),e.stop(v.currentTime+.2)}catch(e){console.error(`Audio playback failed:`,e)}},x=e=>String(e).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`),S=()=>{try{y();let e=v.createOscillator(),t=v.createGain();e.connect(t),t.connect(v.destination),e.type=`square`,e.frequency.setValueAtTime(150,v.currentTime),t.gain.setValueAtTime(0,v.currentTime),t.gain.linearRampToValueAtTime(.1,v.currentTime+.05),t.gain.exponentialRampToValueAtTime(.01,v.currentTime+.4),e.start(),e.stop(v.currentTime+.4)}catch(e){console.error(`Audio playback failed:`,e)}},C=()=>{let e=localStorage.getItem(`google_books_api_key`)?`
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
  `},w=({reloadData:e,renderView:t})=>{let n=document.getElementById(`csv-upload-box`),r=document.getElementById(`csv-file-input`),i=document.getElementById(`save-api-key-btn`),a=document.getElementById(`clear-api-key-btn`),o=document.getElementById(`api-key-input`);i&&i.addEventListener(`click`,()=>{let e=o.value.trim();e&&(localStorage.setItem(`google_books_api_key`,e),t(`convert`))}),a&&a.addEventListener(`click`,()=>{confirm(`確定要清除 API Key 嗎？`)&&(localStorage.removeItem(`google_books_api_key`),t(`convert`))});let s=document.getElementById(`save-proxy-url-btn`),c=document.getElementById(`clear-proxy-url-btn`),l=document.getElementById(`proxy-url-input`);s&&s.addEventListener(`click`,()=>{let e=l.value.trim();if(e){if(!e.startsWith(`http://`)&&!e.startsWith(`https://`)){alert(`請輸入包含 http:// 或 https:// 的完整 URL`);return}localStorage.setItem(`cors_proxy_url`,e),t(`convert`)}}),c&&c.addEventListener(`click`,()=>{confirm(`確定要清除 CORS Proxy URL 嗎？`)&&(localStorage.removeItem(`cors_proxy_url`),t(`convert`))}),n.addEventListener(`click`,()=>r.click()),r.addEventListener(`change`,async n=>{let r=n.target.files[0];r&&await T(r,{reloadData:e,renderView:t})}),n.addEventListener(`dragover`,e=>{e.preventDefault(),n.style.borderColor=`var(--accent-color)`}),n.addEventListener(`dragleave`,()=>{n.style.borderColor=`var(--border-color)`}),n.addEventListener(`drop`,async r=>{r.preventDefault(),n.style.borderColor=`var(--border-color)`;let i=r.dataTransfer.files[0];i&&i.name.endsWith(`.csv`)&&await T(i,{reloadData:e,renderView:t})})},T=async(e,{reloadData:t,renderView:n})=>{let r=document.getElementById(`convert-result`);r.innerHTML=`<div class="spinner"></div><p>正在讀取 CSV 並查詢 ISBN...</p>`;let i=g(await e.text());if(i.length===0){r.innerHTML=`<p style="color: var(--danger-color);">❌ CSV 檔案格式錯誤或無資料</p>`;return}let o=[];for(let e=0;e<i.length;e++){let t=i[e],n=await h(t.title,n=>{r.innerHTML=`<div class="spinner"></div>
                                   <p>正在查詢 ISBN... (${e+1}/${i.length})</p>
                                   <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.5rem;">來源: <span style="color: var(--accent-color); font-weight: 500;">${n}</span></p>
                                   <p style="font-size: 0.85rem; color: var(--text-secondary);">書名: ${t.title}</p>`});o.push({title:t.title,quantity:t.quantity,isbns:n}),await new Promise(e=>setTimeout(e,300))}let s=`<h3>✅ 轉換完成</h3>`;s+=`<table class="data-table"><thead><tr><th>書名</th><th>數量</th><th>ISBN</th></tr></thead><tbody>`,o.forEach(e=>{let t=e.isbns.length>0?e.isbns.join(`, `):`查無 ISBN`;s+=`<tr><td>${e.title}</td><td>${e.quantity}</td><td>${t}</td></tr>`}),s+=`</tbody></table>`,s+=`<div style="margin-top: 1.5rem;">`,s+=`<button class="btn" id="download-json-btn" style="margin-right: 1rem;">💾 下載 JSON 檔案</button>`,s+=`<button class="btn btn-primary" id="import-db-btn">📥 直接匯入資料庫</button>`,s+=`</div>`,r.innerHTML=s,document.getElementById(`download-json-btn`).addEventListener(`click`,()=>{let e=new Date().toISOString().split(`T`)[0];_(o,`book-handover-list-${e}.json`)}),document.getElementById(`import-db-btn`).addEventListener(`click`,async()=>{await a(o.map(e=>({title:e.title,quantity:parseInt(e.quantity)||0,isbns:Array.isArray(e.isbns)?e.isbns:[],handedOver:0}))),await t(),n(`upload`)})},E=e=>`
    <div class="view-card">
      <h2>📥 上傳點交系統書單</h2>
      <p class="description">上傳先前產生的 JSON 書單檔案，系統會將資料儲存至本地資料庫。</p>
      
      ${e.length>0?`
        <div style="background: rgba(88, 166, 255, 0.1); border: 1px solid var(--accent-color); border-radius: 8px; padding: 1rem; margin-bottom: 1.5rem;">
          <p style="color: var(--accent-color);">📊 資料庫中已有 ${e.length} 筆書籍資料</p>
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
  `,D=({getBooksData:e,reloadData:t,renderView:n})=>{let r=document.getElementById(`json-upload-box`),i=document.getElementById(`json-file-input`),a=document.getElementById(`clear-db-btn`),o=document.getElementById(`download-db-btn`);o&&o.addEventListener(`click`,()=>{_(e().map(e=>({title:e.title,quantity:e.quantity,isbns:e.isbns})),`book-handover-list-${new Date().toISOString().split(`T`)[0]}.json`)}),a&&a.addEventListener(`click`,async()=>{confirm(`確定要清空所有書籍資料嗎？此操作無法復原！`)&&(await c(),await d(),await t(),n(`upload`))}),r.addEventListener(`click`,()=>i.click()),i.addEventListener(`change`,async e=>{let r=e.target.files[0];r&&await O(r,{reloadData:t,renderView:n})}),r.addEventListener(`dragover`,e=>{e.preventDefault(),r.style.borderColor=`var(--accent-color)`}),r.addEventListener(`dragleave`,()=>{r.style.borderColor=`var(--border-color)`}),r.addEventListener(`drop`,async e=>{e.preventDefault(),r.style.borderColor=`var(--border-color)`;let i=e.dataTransfer.files[0];i&&i.name.endsWith(`.json`)&&await O(i,{reloadData:t,renderView:n})})},O=async(e,{reloadData:t,renderView:n})=>{let r=document.getElementById(`upload-result`);try{let i=await e.text(),o=JSON.parse(i);if(!Array.isArray(o))throw Error(`JSON 格式錯誤：必須是陣列`);let s=o.map(e=>({title:e.title,quantity:parseInt(e.quantity)||0,isbns:Array.isArray(e.isbns)?e.isbns:[],handedOver:0}));await a(s),await t(),r.innerHTML=`<p style="color: var(--success-color);">✅ 成功上傳 ${s.length} 筆書籍資料！</p>`,setTimeout(()=>n(`upload`),1500)}catch(e){r.innerHTML=`<p style="color: var(--danger-color);">❌ 上傳失敗: ${e.message}</p>`}},k=e=>{let t=e.filter(e=>e.isbns&&e.isbns.length>0),n=t.filter(e=>e.handedOver<e.quantity),r=t.filter(e=>e.handedOver>=e.quantity),i=n.reduce((e,t)=>e+(t.quantity-t.handedOver),0),a=r.reduce((e,t)=>e+t.handedOver,0);return`
    <div class="view-card">
      <h2>✅ 有 ISBN 的書籍</h2>
      <p class="description">顯示所有已查詢到 ISBN 的書籍資料</p>
      
      <div class="book-list-section">
        <h3>
          📋 未點交的書
          <span style="color: var(--warning-color); font-size: 0.9em;">
            (${n.length} 款 / 共 ${i} 本)
          </span>
        </h3>
        ${j(n)}
      </div>
      
      <div class="book-list-section" style="margin-top: 1.5rem;">
        <h3>
          ✅ 已點交的書
          <span style="color: var(--success-color); font-size: 0.9em;">
            (${r.length} 款 / 共 ${a} 本)
          </span>
        </h3>
        ${j(r)}
      </div>
    </div>
  `},A=e=>{let t=e.filter(e=>!e.isbns||e.isbns.length===0),n=t.filter(e=>e.handedOver<e.quantity),r=t.filter(e=>e.handedOver>=e.quantity),i=n.reduce((e,t)=>e+(t.quantity-t.handedOver),0),a=r.reduce((e,t)=>e+t.handedOver,0);return`
    <div class="view-card">
      <h2>❌ 沒有 ISBN 的書籍</h2>
      <p class="description">顯示所有未查詢到 ISBN 的書籍資料</p>
      
      <div class="book-list-section">
        <h3>
          📋 未點交的書
          <span style="color: var(--warning-color); font-size: 0.9em;">
            (${n.length} 款 / 共 ${i} 本)
          </span>
        </h3>
        ${j(n,!0)}
      </div>

      <div class="book-list-section" style="margin-top: 1.5rem;">
        <h3>
          ✅ 已點交的書
          <span style="color: var(--success-color); font-size: 0.9em;">
            (${r.length} 款 / 共 ${a} 本)
          </span>
        </h3>
        ${j(r,!0)}
      </div>
    </div>
  `},j=(e,t=!1)=>{if(e.length===0)return`<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">目前沒有資料</p>`;let n=`<table class="data-table"><thead><tr><th>書名</th><th>數量</th><th>ISBN</th><th>已點交</th></tr></thead><tbody>`;return e.forEach(e=>{let r=`查無 ISBN`,i=e.title;if(!t&&e.isbns&&e.isbns.length>0)r=e.isbns.join(`, `);else if(t){let t=`https://search.books.com.tw/search/query/key/${encodeURIComponent(e.title)}/cat/all`;i+=` <a href="${t}" target="_blank" style="text-decoration: none; font-size: 0.8rem; margin-left: 0.5rem;" title="在博客來搜尋">🔍</a>`}n+=`
      <tr>
        <td>${i}</td>
        <td>${e.quantity}</td>
        <td style="font-size: 0.85rem; color: var(--text-secondary);">${r}</td>
        <td><span style="color: ${e.handedOver>=e.quantity?`var(--success-color)`:`var(--warning-color)`}; font-weight: 600;">${e.handedOver}/${e.quantity}</span></td>
      </tr>
    `}),n+=`</tbody></table>`},M=(e,t)=>{let n=e.filter(e=>e.handedOver<e.quantity),r=e.filter(e=>e.handedOver>=e.quantity),i=n.reduce((e,t)=>e+(t.quantity-t.handedOver),0),a=r.reduce((e,t)=>e+t.handedOver,0);return`
    <div class="handover-view">
      <div class="split-left">
        <div class="book-list-section">
          <h3>
            📋 未點交的書
            <span id="pending-stats" style="color: var(--warning-color); font-size: 0.9em;">
              (${n.length} 款 / 共 ${i} 本)
            </span>
          </h3>
          <div id="pending-books">${F(n,!0,`pending`)}</div>
        </div>
        
        <div class="book-list-section">
          <h3>
            ✅ 已點交的書
            <span id="completed-stats" style="color: var(--success-color); font-size: 0.9em;">
              (${r.length} 款 / 共 ${a} 本)
            </span>
          </h3>
          <div id="completed-books">${F(r,!0,`completed`)}</div>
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
            <span id="history-count" class="history-count">(${t.length} 筆)</span>
          </div>
          <div id="handover-history-list" class="history-list">
            ${P(t)}
          </div>
        </div>
      </div>
    </div>
  `},N=({getBooksData:e,getHandoverHistory:t,reloadData:n})=>{let r=document.getElementById(`isbn-input`),i=document.getElementById(`match-result`),a=document.getElementById(`pending-books`),o=document.getElementById(`completed-books`),c=()=>{let n=e(),r=t(),i=n.filter(e=>e.handedOver<e.quantity),a=n.filter(e=>e.handedOver>=e.quantity);document.getElementById(`pending-books`).innerHTML=F(i,!0,`pending`),document.getElementById(`completed-books`).innerHTML=F(a,!0,`completed`);let o=i.reduce((e,t)=>e+(t.quantity-t.handedOver),0),s=a.reduce((e,t)=>e+t.handedOver,0),c=document.getElementById(`pending-stats`),l=document.getElementById(`completed-stats`);c&&(c.textContent=`(${i.length} 款 / 共 ${o} 本)`),l&&(l.textContent=`(${a.length} 款 / 共 ${s} 本)`);let u=document.getElementById(`handover-history-list`),d=document.getElementById(`history-count`);u&&(u.innerHTML=P(r)),d&&(d.textContent=`(${r.length} 筆)`)},u=async t=>{if(t.target.classList.contains(`btn-handover`)){let r=parseInt(t.target.getAttribute(`data-book-id`)),i=e().find(e=>e.id===r);if(i){let e,r;if(t.target.classList.contains(`btn-increment`))e=i.handedOver+1,r=`increment`;else if(t.target.classList.contains(`btn-decrement`)){if(i.handedOver<=0)return;e=Math.max(0,i.handedOver-1),r=`decrement`}e!==void 0&&(await s(i.id,e),await l({bookId:i.id,title:i.title,isbn:i.isbns&&i.isbns.length>0?i.isbns[0]:``,action:r,method:`manual`}),await n(),c())}}};a&&a.addEventListener(`click`,u),o&&o.addEventListener(`click`,u),r.addEventListener(`keypress`,async t=>{if(t.key===`Enter`){let t=r.value.trim();if(!t)return;let a=e().find(e=>e.isbns&&e.isbns.some(e=>e===t));if(a&&a.handedOver<a.quantity){let e=a.handedOver+1;await s(a.id,e),await l({bookId:a.id,title:a.title,isbn:t,action:`increment`,method:`isbn`}),await n(),b(),i.innerHTML=`
          <div style="background: rgba(35, 134, 54, 0.2); border: 1px solid var(--success-color); border-radius: 8px; padding: 1rem;">
            <p style="color: var(--success-color); font-weight: 600;">✅ 點交成功！</p>
            <p style="margin-top: 0.5rem;">${a.title}</p>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">已點交: ${e}/${a.quantity}</p>
          </div>
        `,c()}else a&&a.handedOver>=a.quantity?(S(),i.innerHTML=`
          <div style="background: rgba(210, 153, 34, 0.2); border: 1px solid var(--warning-color); border-radius: 8px; padding: 1rem;">
            <p style="color: var(--warning-color); font-weight: 600;">⚠️ 此書已全部點交完成</p>
            <p style="margin-top: 0.5rem;">${a.title}</p>
          </div>
        `):(S(),i.innerHTML=`
          <div style="background: rgba(248, 81, 73, 0.2); border: 1px solid var(--danger-color); border-radius: 8px; padding: 1rem;">
            <p style="color: var(--danger-color); font-weight: 600;">❌ 找不到符合的書籍</p>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">ISBN: ${t}</p>
          </div>
        `);r.value=``,setTimeout(()=>{i.innerHTML=``},2e3)}})},P=e=>!e||e.length===0?`<p class="history-empty">尚無點交紀錄</p>`:e.map((e,t)=>({...e,seq:t+1})).reverse().map(e=>{let t=e.method===`isbn`?`method-isbn`:`method-manual`,n=e.method===`isbn`?`輸入 ISBN`:`手動點交`,r=e.action===`decrement`?`action-dec`:`action-inc`,i=e.action===`decrement`?`-1`:`+1`,a=new Date(e.timestamp).toLocaleString(`zh-TW`,{hour12:!1}),o=e.isbn?`<span class="history-isbn">${x(e.isbn)}</span>`:``;return`
              <div class="history-item">
                <div class="history-item-top">
                  <span class="history-seq">#${e.seq}</span>
                  <span class="history-time" title="${x(a)}">${x((e=>new Date(e).toLocaleString(`zh-TW`,{hour12:!1,month:`2-digit`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`}))(e.timestamp))}</span>
                </div>
                <div class="history-title">${x(e.title)}</div>
                <div class="history-item-bottom">
                  <span class="history-badge ${t}">${n}</span>
                  <span class="history-badge ${r}">${i}</span>
                  ${o}
                </div>
              </div>
            `}).join(``),F=(e,t=!1,n=`pending`)=>{if(e.length===0)return`<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">目前沒有資料</p>`;let r=`<table class="data-table"><thead><tr><th>書名</th><th>數量</th><th>ISBN</th><th>已點交</th>`;return t&&(r+=`<th>手動點交</th>`),r+=`</tr></thead><tbody>`,e.forEach(e=>{let i=`查無 ISBN`,a=e.title;if(e.isbns&&e.isbns.length>0)i=e.isbns.join(`, `);else{let t=`https://search.books.com.tw/search/query/key/${encodeURIComponent(e.title)}/cat/all`;a+=` <a href="${t}" target="_blank" style="text-decoration: none; font-size: 0.8rem; margin-left: 0.5rem;" title="在博客來搜尋">🔍</a>`}r+=`
      <tr>
        <td>${a}</td>
        <td>${e.quantity}</td>
        <td style="font-size: 0.85rem; color: var(--text-secondary);">${i}</td>
        <td><span style="color: ${e.handedOver>=e.quantity?`var(--success-color)`:`var(--warning-color)`}; font-weight: 600;">${e.handedOver}/${e.quantity}</span></td>`,t&&(r+=`<td><div class="btn-group">`,r+=n===`completed`?`<button class="btn-handover btn-decrement" data-book-id="${e.id}">-1</button>`:`<button class="btn-handover btn-decrement" data-book-id="${e.id}">-1</button>
                         <button class="btn-handover btn-increment" data-book-id="${e.id}">+1</button>`,r+=`</div></td>`),r+=`</tr>`}),r+=`</tbody></table>`},I=[],L=[];document.addEventListener(`DOMContentLoaded`,async()=>{await i(),await z(),R(),V(`convert`),B()});var R=()=>{let e=document.querySelectorAll(`.nav-btn`);e.forEach(t=>{t.addEventListener(`click`,()=>{e.forEach(e=>e.classList.remove(`active`)),t.classList.add(`active`),V(t.getAttribute(`data-view`))})})},z=async()=>{I=await o(),L=await u(),B()},B=()=>{let e=I.reduce((e,t)=>e+t.quantity,0),t=I.reduce((e,t)=>e+t.handedOver,0),n=e>0?Math.round(t/e*100):0;document.getElementById(`overall-progress`).textContent=n},V=e=>{let t=document.getElementById(`view-container`);document.querySelectorAll(`.nav-btn`).forEach(t=>{t.getAttribute(`data-view`)===e?t.classList.add(`active`):t.classList.remove(`active`)});let n={getBooksData:()=>I,getHandoverHistory:()=>L,reloadData:z,renderView:V};switch(e){case`convert`:t.innerHTML=C(),w(n);break;case`upload`:t.innerHTML=E(I),D(n);break;case`with-isbn`:t.innerHTML=k(I);break;case`without-isbn`:t.innerHTML=A(I);break;case`handover`:t.innerHTML=M(I,L),N(n)}};