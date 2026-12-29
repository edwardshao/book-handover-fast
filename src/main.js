import { initDB, getAllBooks, getHandoverHistory } from './db.js';
import { renderConvertView, setupConvertHandlers } from './views/convert.js';
import { renderUploadView, setupUploadHandlers } from './views/upload.js';
import { renderWithISBNView, renderWithoutISBNView } from './views/bookLists.js';
import { renderHandoverView, setupHandoverHandlers } from './views/handover.js';

let currentView = 'convert';
let booksData = [];
let handoverHistory = [];

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
    await initDB();
    await loadBooksData();
    setupNavigation();
    renderView('convert');
    updateProgress();
});

// Setup navigation
const setupNavigation = () => {
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const view = btn.getAttribute('data-view');
            renderView(view);
        });
    });
};

// Load books and history from IndexedDB
const loadBooksData = async () => {
    booksData = await getAllBooks();
    handoverHistory = await getHandoverHistory();
    updateProgress();
};

// Update overall progress
const updateProgress = () => {
    const totalBooks = booksData.reduce((sum, book) => sum + book.quantity, 0);
    const handedOverBooks = booksData.reduce((sum, book) => sum + book.handedOver, 0);
    const percentage = totalBooks > 0 ? Math.round((handedOverBooks / totalBooks) * 100) : 0;
    document.getElementById('overall-progress').textContent = percentage;
};

// Render different views
const renderView = (view) => {
    currentView = view;
    const container = document.getElementById('view-container');

    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        if (btn.getAttribute('data-view') === view) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    const context = {
        getBooksData: () => booksData,
        getHandoverHistory: () => handoverHistory,
        reloadData: loadBooksData,
        renderView
    };

    switch (view) {
        case 'convert':
            container.innerHTML = renderConvertView();
            setupConvertHandlers(context);
            break;
        case 'upload':
            container.innerHTML = renderUploadView(booksData);
            setupUploadHandlers(context);
            break;
        case 'with-isbn':
            container.innerHTML = renderWithISBNView(booksData);
            break;
        case 'without-isbn':
            container.innerHTML = renderWithoutISBNView(booksData);
            break;
        case 'handover':
            container.innerHTML = renderHandoverView(booksData, handoverHistory);
            setupHandoverHandlers(context);
            break;
    }
};
