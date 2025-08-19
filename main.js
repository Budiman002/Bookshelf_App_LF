// main.js
// ===== STORAGE & DATA =====
const STORAGE_KEY = 'BOOKSHELF_APPS';
let books = [];
let currentEditId = null;
let currentSearchTerm = '';

// ===== DOM ELEMENTS =====
const bookForm = document.getElementById('bookForm');
const bookFormTitle = document.getElementById('bookFormTitle');
const bookFormAuthor = document.getElementById('bookFormAuthor');
const bookFormYear = document.getElementById('bookFormYear');
const bookFormIsComplete = document.getElementById('bookFormIsComplete');
const bookFormSubmit = document.getElementById('bookFormSubmit');

const searchForm = document.getElementById('searchBook');
const searchInput = document.getElementById('searchBookTitle');

const incompleteBookList = document.getElementById('incompleteBookList');
const completeBookList = document.getElementById('completeBookList');

const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editTitle = document.getElementById('editTitle');
const editAuthor = document.getElementById('editAuthor');
const editYear = document.getElementById('editYear');
const editIsComplete = document.getElementById('editIsComplete');
const closeModal = document.querySelector('.close');

// ===== UTILITY FUNCTIONS =====
function generateId() {
    return +new Date();
}

function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    if (serializedData !== null) {
        books = JSON.parse(serializedData);
    }
}

function saveDataToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function isStorageExist() {
    if (typeof Storage === 'undefined') {
        alert('Browser kamu tidak mendukung local storage');
        return false;
    }
    return true;
}

function findBook(bookId) {
    return books.find(book => book.id === bookId);
}

function findBookIndex(bookId) {
    return books.findIndex(book => book.id === bookId);
}

// ===== BOOK OPERATIONS =====
function addBook(title, author, year, isComplete) {
    const book = {
        id: generateId(),
        title: title.trim(),
        author: author.trim(),
        year: parseInt(year),
        isComplete: isComplete
    };
    
    books.push(book);
    saveDataToStorage();
    renderBooks();
}

function removeBook(bookId) {
    const bookIndex = findBookIndex(bookId);
    if (bookIndex !== -1) {
        const book = books[bookIndex];
        if (confirm(`Apakah Anda yakin ingin menghapus buku "${book.title}"?`)) {
            books.splice(bookIndex, 1);
            saveDataToStorage();
            renderBooks();
        }
    }
}

function toggleBookComplete(bookId) {
    const book = findBook(bookId);
    if (book) {
        book.isComplete = !book.isComplete;
        saveDataToStorage();
        renderBooks();
    }
}

function updateBook(bookId, title, author, year, isComplete) {
    const book = findBook(bookId);
    if (book) {
        book.title = title.trim();
        book.author = author.trim();
        book.year = parseInt(year);
        book.isComplete = isComplete;
        
        saveDataToStorage();
        renderBooks();
        closeEditModal();
    }
}

// ===== RENDER FUNCTIONS =====
function createBookElement(book) {
    const bookItem = document.createElement('div');
    bookItem.setAttribute('data-bookid', book.id);
    bookItem.setAttribute('data-testid', 'bookItem');

    // Highlight search term if exists
    const highlightText = (text) => {
        if (currentSearchTerm && text.toLowerCase().includes(currentSearchTerm.toLowerCase())) {
            const regex = new RegExp(`(${currentSearchTerm})`, 'gi');
            return text.replace(regex, '<span class="search-highlight">$1</span>');
        }
        return text;
    };

    bookItem.innerHTML = `
        <h3 data-testid="bookItemTitle">${highlightText(book.title)}</h3>
        <p data-testid="bookItemAuthor">Penulis: ${highlightText(book.author)}</p>
        <p data-testid="bookItemYear">Tahun: ${book.year}</p>
        <div>
            <button data-testid="bookItemIsCompleteButton" onclick="toggleBookComplete(${book.id})">
                ${book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca'}
            </button>
            <button data-testid="bookItemDeleteButton" onclick="removeBook(${book.id})">
                Hapus Buku
            </button>
            <button data-testid="bookItemEditButton" onclick="openEditModal(${book.id})">
                Edit Buku
            </button>
        </div>
    `;

    return bookItem;
}

function renderBooks() {
    const incompleteBooks = books.filter(book => !book.isComplete);
    const completeBooks = books.filter(book => book.isComplete);

    // Filter books based on search term
    const filteredIncompleteBooks = currentSearchTerm ? 
        incompleteBooks.filter(book => 
            book.title.toLowerCase().includes(currentSearchTerm.toLowerCase()) ||
            book.author.toLowerCase().includes(currentSearchTerm.toLowerCase())
        ) : incompleteBooks;

    const filteredCompleteBooks = currentSearchTerm ? 
        completeBooks.filter(book => 
            book.title.toLowerCase().includes(currentSearchTerm.toLowerCase()) ||
            book.author.toLowerCase().includes(currentSearchTerm.toLowerCase())
        ) : completeBooks;

    // Clear only dynamic content, keep template examples
    clearDynamicBooks();

    // Add filtered books
    filteredIncompleteBooks.forEach(book => {
        incompleteBookList.appendChild(createBookElement(book));
    });

    filteredCompleteBooks.forEach(book => {
        completeBookList.appendChild(createBookElement(book));
    });

    // Show empty state if no books and no search
    if (!currentSearchTerm && incompleteBooks.length === 0) {
        showEmptyShelf(incompleteBookList, 'Belum ada buku yang sedang dibaca');
    }
    
    if (!currentSearchTerm && completeBooks.length === 0) {
        showEmptyShelf(completeBookList, 'Belum ada buku yang selesai dibaca');
    }
}

function clearDynamicBooks() {
    const dynamicIncomplete = incompleteBookList.querySelectorAll('[data-bookid]:not([data-bookid="123123123"])');
    const dynamicComplete = completeBookList.querySelectorAll('[data-bookid]:not([data-bookid="456456456"])');
    
    dynamicIncomplete.forEach(item => item.remove());
    dynamicComplete.forEach(item => item.remove());
    
    const emptyMessages = document.querySelectorAll('.empty-shelf');
    emptyMessages.forEach(msg => msg.remove());
}

function showEmptyShelf(container, message) {
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'empty-shelf';
    emptyDiv.innerHTML = `<p>${message}</p>`;
    container.appendChild(emptyDiv);
}

// ===== MODAL FUNCTIONS =====
function openEditModal(bookId) {
    const book = findBook(bookId);
    if (book) {
        currentEditId = bookId;
        editTitle.value = book.title;
        editAuthor.value = book.author;
        editYear.value = book.year;
        editIsComplete.checked = book.isComplete;
        editModal.style.display = 'block';
    }
}

function closeEditModal() {
    editModal.style.display = 'none';
    currentEditId = null;
    editForm.reset();
}

// ===== EVENT LISTENERS =====

// Book form submission
bookForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const title = bookFormTitle.value;
    const author = bookFormAuthor.value;
    const year = bookFormYear.value;
    const isComplete = bookFormIsComplete.checked;
    
    if (!title || !author || !year) {
        alert('Semua field harus diisi!');
        return;
    }
    
    if (year < 1000 || year > new Date().getFullYear()) {
        alert('Tahun tidak valid!');
        return;
    }
    
    addBook(title, author, year, isComplete);
    bookForm.reset();
    updateSubmitButtonText();
});

// Search form submission
searchForm.addEventListener('submit', function(e) {
    e.preventDefault();
    currentSearchTerm = searchInput.value.trim();
    renderBooks();
});

// Real-time search
searchInput.addEventListener('input', function() {
    currentSearchTerm = this.value.trim();
    renderBooks();
});

// Edit form submission
editForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (currentEditId) {
        const title = editTitle.value;
        const author = editAuthor.value;
        const year = editYear.value;
        const isComplete = editIsComplete.checked;
        
        if (!title || !author || !year) {
            alert('Semua field harus diisi!');
            return;
        }
        
        if (year < 1000 || year > new Date().getFullYear()) {
            alert('Tahun tidak valid!');
            return;
        }
        
        updateBook(currentEditId, title, author, year, isComplete);
    }
});

// Modal close events
closeModal.addEventListener('click', closeEditModal);

window.addEventListener('click', function(e) {
    if (e.target === editModal) {
        closeEditModal();
    }
});


function updateSubmitButtonText() {
    const span = bookFormSubmit.querySelector('span');
    if (bookFormIsComplete.checked) {
        span.textContent = 'Selesai dibaca';
    } else {
        span.textContent = 'Belum selesai dibaca';
    }
}

bookFormIsComplete.addEventListener('change', updateSubmitButtonText);

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    if (isStorageExist()) {
        loadDataFromStorage();
        renderBooks();
        updateSubmitButtonText();
    }
});

window.toggleBookComplete = toggleBookComplete;
window.removeBook = removeBook;
window.openEditModal = openEditModal;