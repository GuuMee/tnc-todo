import { Injectable, computed, effect, signal } from '@angular/core';
import { NewTodo, Todo, TodoFilter, TodoPatch, TodoPriority } from '../interfaces/todo.interface';

/** Versioned key so a future schema change can be migrated instead of crashing. */
const STORAGE_KEY = 'tncgroup-todo:v1';

/** Order used when sorting tasks with the same completion state. */
const PRIORITY_WEIGHT: Record<TodoPriority, number> = { high: 3, normal: 2, low: 1 };

/**
 * Single source of truth for the task list.
 *
 * State lives in a couple of signals; every derived value (counters, filtered
 * list, progress) is a `computed`, and an `effect` mirrors the array into
 * localStorage so a refresh never loses data.
 */
@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly state = signal<Todo[]>(this.read());
  private readonly filterState = signal<TodoFilter>('all');
  private readonly queryState = signal('');

  /** All tasks, newest first (as stored). */
  readonly todos = this.state.asReadonly();
  readonly filter = this.filterState.asReadonly();
  readonly query = this.queryState.asReadonly();

  readonly total = computed(() => this.state().length);
  readonly completedCount = computed(() => this.state().filter((todo) => todo.completed).length);
  readonly activeCount = computed(() => this.total() - this.completedCount());
  readonly progress = computed(() => {
    const total = this.total();
    return total === 0 ? 0 : Math.round((this.completedCount() / total) * 100);
  });

  /** Tasks matching the active filter *and* the search query. */
  readonly visibleTodos = computed(() => {
    const filter = this.filterState();
    const query = this.queryState().trim().toLocaleLowerCase('tr');

    return this.state()
      .filter((todo) => {
        if (filter === 'active') return !todo.completed;
        if (filter === 'completed') return todo.completed;
        return true;
      })
      .filter((todo) => query === '' || todo.title.toLocaleLowerCase('tr').includes(query))
      .slice()
      .sort(
        (a, b) =>
          Number(a.completed) - Number(b.completed) ||
          PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] ||
          b.createdAt.localeCompare(a.createdAt),
      );
  });

  readonly isEmpty = computed(() => this.total() === 0);
  readonly hasNoMatches = computed(() => this.total() > 0 && this.visibleTodos().length === 0);

  constructor() {
    // Persist on every change. `effect` runs in the injection context of the
    // service and tracks `state()` automatically.
    effect(() => {
      const todos = this.state();
      this.write(todos);
    });
  }

  // ---------------------------------------------------------------------------
  // Mutations: Add / Update / Delete
  // ---------------------------------------------------------------------------

  /** CREATE — returns the new task, or `null` when the title is blank. */
  add({ title, priority }: NewTodo): Todo | null {
    const cleanTitle = title.trim().replace(/\s+/g, ' ');
    if (cleanTitle.length === 0) return null;

    const now = new Date().toISOString();
    const todo: Todo = {
      id: createId(),
      title: cleanTitle,
      completed: false,
      priority,
      createdAt: now,
      updatedAt: now,
    };

    this.state.update((todos) => [todo, ...todos]);
    return todo;
  }

  /** UPDATE — patch one task by id (title, completed, priority). */
  update(id: string, patch: TodoPatch): void {
    const cleanPatch: TodoPatch = { ...patch };
    if (typeof cleanPatch.title === 'string') {
      cleanPatch.title = cleanPatch.title.trim().replace(/\s+/g, ' ');
      if (cleanPatch.title.length === 0) delete cleanPatch.title;
    }

    this.state.update((todos) =>
      todos.map((todo) =>
        todo.id === id ? { ...todo, ...cleanPatch, updatedAt: new Date().toISOString() } : todo,
      ),
    );
  }

  /** UPDATE — flip the completed flag. */
  toggle(id: string): void {
    const todo = this.state().find((item) => item.id === id);
    if (!todo) return;
    this.update(id, { completed: !todo.completed });
  }

  /** DELETE — remove a single task. */
  remove(id: string): void {
    this.state.update((todos) => todos.filter((todo) => todo.id !== id));
  }

  /** DELETE — remove every completed task. */
  clearCompleted(): void {
    this.state.update((todos) => todos.filter((todo) => !todo.completed));
  }

  /** Restore the demo list (handy after clearing everything). */
  reset(): void {
    this.state.set(seed());
    this.filterState.set('all');
    this.queryState.set('');
  }

  // ---------------------------------------------------------------------------
  // View state
  // ---------------------------------------------------------------------------

  setFilter(filter: TodoFilter): void {
    this.filterState.set(filter);
  }

  setQuery(query: string): void {
    this.queryState.set(query);
  }

  // ---------------------------------------------------------------------------
  // Persistence
  // ---------------------------------------------------------------------------

  private read(): Todo[] {
    if (!hasStorage()) return seed();

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        const initial = seed();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isTodo).map(normalise);
    } catch {
      // Corrupted or unreadable entry: start from an empty list rather than crash.
      return [];
    }
  }

  private write(todos: Todo[]): void {
    if (!hasStorage()) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Quota exceeded / private mode — keep the in-memory state usable.
    }
  }
}

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function hasStorage(): boolean {
  try {
    return typeof localStorage !== 'undefined';
  } catch {
    return false;
  }
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate['id'] === 'string' && typeof candidate['title'] === 'string';
}

/** Defensive: fill in fields that older/corrupted payloads may be missing. */
function normalise(todo: Todo): Todo {
  const now = new Date().toISOString();
  const priority: TodoPriority =
    todo.priority === 'high' || todo.priority === 'low' ? todo.priority : 'normal';

  return {
    id: todo.id,
    title: todo.title,
    completed: Boolean(todo.completed),
    priority,
    createdAt: todo.createdAt ?? now,
    updatedAt: todo.updatedAt ?? todo.createdAt ?? now,
  };
}

/** First-run content so the deployed app is never an empty page. */
function seed(): Todo[] {
  const now = Date.now();
  const at = (minutesAgo: number) => new Date(now - minutesAgo * 60_000).toISOString();

  return [
    {
      id: createId(),
      title: 'Read the Angular project brief from TNCGROUP',
      completed: true,
      priority: 'normal',
      createdAt: at(180),
      updatedAt: at(90),
    },
    {
      id: createId(),
      title: 'Add, list, update and delete a task with Angular signals',
      completed: false,
      priority: 'high',
      createdAt: at(60),
      updatedAt: at(60),
    },
    {
      id: createId(),
      title: 'Push the repository to GitHub and deploy on Netlify',
      completed: false,
      priority: 'low',
      createdAt: at(15),
      updatedAt: at(15),
    },
  ];
}
