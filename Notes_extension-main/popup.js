const noteInput = document.getElementById('note-input');
const addBtn = document.getElementById('add-btn');
const notesList = document.getElementById('notes-list');
const categorySelect = document.getElementById('category-select');
const prioritySelect = document.getElementById('priority-select');
const searchInput = document.getElementById('search-input');

// Load notes from Chrome storage
chrome.storage.sync.get(['notes'], (result) => {
    if (result.notes) result.notes.forEach(note => addNoteToDOM(note));
});

// Add new note
addBtn.addEventListener('click', () => {
    const text = noteInput.value.trim();
    if (!text) return;

    const note = {
        text,
        category: categorySelect.value,
        priority: prioritySelect.value
    };

    addNoteToDOM(note);
    saveNote(note);
    noteInput.value = '';
});

// Save note
function saveNote(note) {
    chrome.storage.sync.get(['notes'], (result) => {
        const notes = result.notes || [];
        notes.push(note);
        chrome.storage.sync.set({notes});
    });
}

// Delete note
function deleteNote(note, li) {
    chrome.storage.sync.get(['notes'], (result) => {
        const notes = (result.notes || []).filter(n => n !== note);
        chrome.storage.sync.set({notes}, () => li.remove());
    });
}

// Edit note
function editNote(note, li) {
    const newText = prompt("Edit note text:", note.text);
    if (newText === null) return;

    const newCategory = prompt("Edit category:", note.category) || note.category;
    const newPriority = prompt("Edit priority (Low/Medium/High):", note.priority) || note.priority;

    const updatedNote = { text: newText, category: newCategory, priority: newPriority };

    chrome.storage.sync.get(['notes'], (result) => {
        const notes = (result.notes || []).map(n => n === note ? updatedNote : n);
        chrome.storage.sync.set({notes}, () => {
            li.remove();
            addNoteToDOM(updatedNote);
        });
    });
}

// Add note to DOM
function addNoteToDOM(note) {
    const li = document.createElement('li');

    const infoDiv = document.createElement('div');
    infoDiv.className = 'note-info';
    const textSpan = document.createElement('span');
    textSpan.textContent = note.text;
    const metaSpan = document.createElement('span');
    metaSpan.textContent = `${note.category} | ${note.priority}`;
    metaSpan.className = `priority-${note.priority}`;
    infoDiv.appendChild(textSpan);
    infoDiv.appendChild(metaSpan);

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.className = 'edit-btn';
    editBtn.addEventListener('click', () => editNote(note, li));

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.className = 'delete-btn';
    delBtn.addEventListener('click', () => deleteNote(note, li));

    li.appendChild(infoDiv);
    li.appendChild(editBtn);
    li.appendChild(delBtn);
    notesList.appendChild(li);
}

// Search/filter
searchInput.addEventListener('input', () => {
    const query = searchInput.value.toLowerCase();
    Array.from(notesList.children).forEach(li => {
        const text = li.querySelector('span').textContent.toLowerCase();
        li.style.display = text.includes(query) ? 'flex' : 'none';
    });
});
