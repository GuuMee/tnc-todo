/**
 * Domain model for a single task.
 * Kept intentionally serialisable so it can round-trip through localStorage.
 */
export type TodoPriority = 'low' | 'normal' | 'high';

export interface Todo {
  /** Stable unique identifier (crypto.randomUUID when available). */
  id: string;
  /** Short, human readable task description. */
  title: string;
  /** Whether the task has been completed. */
  completed: boolean;
  /** Rough urgency, used for sorting and the coloured badge. */
  priority: TodoPriority;
  /** ISO timestamp of creation. */
  createdAt: string;
  /** ISO timestamp of the last mutation (edit, toggle...). */
  updatedAt: string;
}

/** Payload accepted by `TodoService.add()`. */
export interface NewTodo {
  title: string;
  priority: TodoPriority;
}

/** Partial patch accepted by `TodoService.update()`. */
export type TodoPatch = Partial<Pick<Todo, 'title' | 'completed' | 'priority'>>;

/** Which slice of the list is currently displayed. */
export type TodoFilter = 'all' | 'active' | 'completed';
