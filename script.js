// DOM Elements
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const todoCount = document.getElementById('todoCount');
const clearBtn = document.getElementById('clearBtn');
const filterButtons = document.querySelectorAll('.filter-btn');

// State
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// Event Listeners
addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

clearBtn.addEventListener('click', clearCompleted);

filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTodos();
    });
});

// Add Todo Function
function addTodo() {
    const text = todoInput.value.trim();

    if (text === '') {
        alert('Please enter a task!');
        return;
    }

    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toLocaleString()
    };

    todos.push(todo);
    saveTodos();
    todoInput.value = '';
    todoInput.focus();
    renderTodos();
}

// Render Todos Function
function renderTodos() {
    todoList.innerHTML = '';

    let visibleTodos = todos;
    if (currentFilter === 'active') {
        visibleTodos = todos.filter((todo) => !todo.completed);
    } else if (currentFilter === 'completed') {
        visibleTodos = todos.filter((todo) => todo.completed);
    }

    if (visibleTodos.length === 0) {
        todoList.innerHTML = '<div class="empty-state"><p>No tasks yet. Add one to get started!</p></div>';
        updateTodoCount();
        return;
    }

    visibleTodos.forEach((todo) => {
        const todoItem = createTodoElement(todo);
        todoList.appendChild(todoItem);
    });

    updateTodoCount();
}

// Create Todo Element
function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;

    li.innerHTML = `
        <input 
            type="checkbox" 
            class="todo-checkbox" 
            ${todo.completed ? 'checked' : ''}
        >
        <span class="todo-text">${escapeHtml(todo.text)}</span>
        <button class="delete-btn">Delete</button>
    `;

    // Checkbox event listener
    const checkbox = li.querySelector('.todo-checkbox');
    checkbox.addEventListener('change', () => {
        toggleComplete(todo.id);
    });

    // Delete button event listener
    const deleteBtn = li.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => {
        deleteTodo(todo.id);
    });

    return li;
}

// Toggle Complete Function
function toggleComplete(id) {
    const todo = todos.find((t) => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// Delete Todo Function
function deleteTodo(id) {
    todos = todos.filter((t) => t.id !== id);
    saveTodos();
    renderTodos();
}

// Clear Completed Function
function clearCompleted() {
    const completedCount = todos.filter((t) => t.completed).length;

    if (completedCount === 0) {
        alert('No completed tasks to clear!');
        return;
    }

    if (confirm(`Clear ${completedCount} completed task(s)?`)) {
        todos = todos.filter((t) => !t.completed);
        saveTodos();
        renderTodos();
    }
}

// Update Todo Count
function updateTodoCount() {
    const activeCount = todos.filter((t) => !t.completed).length;
    const totalCount = todos.length;

    if (activeCount === 0 && totalCount === 0) {
        todoCount.textContent = 'No tasks';
    } else if (activeCount === 1) {
        todoCount.textContent = '1 task remaining';
    } else {
        todoCount.textContent = `${activeCount} tasks remaining`;
    }

    // Enable/disable clear button
    clearBtn.disabled = todos.filter((t) => t.completed).length === 0;
}

// Save Todos to LocalStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initial Render
renderTodos();
