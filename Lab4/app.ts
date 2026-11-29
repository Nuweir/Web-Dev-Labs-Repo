interface Todo {
    id: string;
    text: string;
    completed: boolean;
}

class TodoApp {
    private todos: Todo[] = [];
    private filter: 'all' | 'active' | 'completed' = 'all';
    private editingId: string | null = null;

    private input = document.getElementById('todo-input') as HTMLInputElement;
    private list = document.getElementById('todo-list') as HTMLUListElement;
    private itemsLeft = document.getElementById('items-left') as HTMLElement;
    private clearCompletedBtn = document.getElementById('clear-completed-btn') as HTMLButtonElement;
    private clearAllBtn = document.getElementById('clear-all-btn') as HTMLButtonElement;

    constructor() {
        const saved = localStorage.getItem('lab4_todos');
        this.todos = saved ? JSON.parse(saved) : [
            { id: '1', text: 'See Lecture', completed: false },
            { id: '2', text: 'Solve assignment', completed: false }
        ];
        this.bindEvents();
        this.render();
    }

    // Helper: find the Todo object for whichever <li> was clicked or edited
    private getTodo(e: Event): Todo | undefined {
        const item = (e.target as HTMLElement).closest('.todo-item') as HTMLElement | null;
        return this.todos.find(t => t.id === item?.dataset.id);
    }

    // Getter: return todos matching the active filter tab ('all', 'active', 'completed')
    private get filteredTodos(): Todo[] {
        if (this.filter === 'active') return this.todos.filter(t => !t.completed);
        if (this.filter === 'completed') return this.todos.filter(t => t.completed);
        return this.todos;
    }

    private render(): void {
        // Save current todos array to localStorage
        localStorage.setItem('lab4_todos', JSON.stringify(this.todos));

        // 2. Update footer counter and button disabled states
        const activeCount = this.todos.filter(t => !t.completed).length;
        this.itemsLeft.textContent = `${activeCount} item${activeCount === 1 ? '' : 's'} left`;
        this.clearCompletedBtn.disabled = activeCount === this.todos.length;
        this.clearAllBtn.disabled = this.todos.length === 0;

        // 3. Render empty message or todo list HTML
        if (this.filteredTodos.length === 0) {
            this.list.innerHTML = '<li class="todo-empty">No tasks</li>';
            return;
        }

        this.list.innerHTML = this.filteredTodos.map(({ id, text, completed }) => `
            <li class="todo-item ${completed ? 'completed' : ''} ${this.editingId === id ? 'editing' : ''}" data-id="${id}">
                <div class="todo-view">
                    <label class="todo-checkbox-container">
                        <input type="checkbox" class="todo-checkbox" ${completed ? 'checked' : ''}>
                        <span class="custom-checkbox">
                            <svg viewBox="0 0 12 10"><polyline points="1.5 5 4.5 8 10.5 2"></polyline></svg>
                        </span>
                    </label>
                    <span class="todo-text">${text}</span>
                    <button type="button" class="btn-delete" title="Delete todo">
                        <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                </div>
                <input type="text" class="todo-edit-input" value="${text}">
            </li>
        `).join('');

        // Focus the edit input if a todo is currently being edited
        if (this.editingId) {
            const editInput = this.list.querySelector<HTMLInputElement>('.todo-item.editing .todo-edit-input');
            editInput?.focus();
        }
    }

    private bindEvents(): void {
        // Add new todo on form submit
        document.getElementById('todo-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = this.input.value.trim();
            if (text) {
                this.todos.push({ id: Date.now().toString(), text, completed: false });
                this.input.value = '';
                this.render();
            }
        });

        // Filter buttons (All / Active / Completed)
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.filter = (btn.getAttribute('data-filter') as 'all' | 'active' | 'completed') || 'all';
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b === btn));
                this.render();
            });
        });

        // Clear completed & Clear all buttons
        this.clearCompletedBtn.addEventListener('click', () => {
            this.todos = this.todos.filter(t => !t.completed);
            this.render();
        });

        this.clearAllBtn.addEventListener('click', () => {
            this.todos = [];
            this.render();
        });

        // Toggle checkbox completion
        this.list.addEventListener('change', (e) => {
            const todo = this.getTodo(e);
            if (todo) {
                todo.completed = (e.target as HTMLInputElement).checked;
                this.render();
            }
        });

        // Delete button click
        this.list.addEventListener('click', (e) => {
            if ((e.target as HTMLElement).closest('.btn-delete')) {
                const todo = this.getTodo(e);
                this.todos = this.todos.filter(t => t !== todo);
                this.render();
            }
        });

        // Double-click todo text to enter edit mode
        this.list.addEventListener('dblclick', (e) => {
            const todo = this.getTodo(e);
            if (todo) {
                this.editingId = todo.id;
                this.render();
            }
        });

        // Press Enter to save edit (or Escape to cancel)
        this.list.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const todo = this.getTodo(e);
                const newText = (e.target as HTMLInputElement).value.trim();
                if (todo && newText) todo.text = newText;
                this.editingId = null;
                this.render();
            } else if (e.key === 'Escape') {
                this.editingId = null;
                this.render();
            }
        });
    }
}

new TodoApp();
