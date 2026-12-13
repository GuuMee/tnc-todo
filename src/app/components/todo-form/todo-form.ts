import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TodoPriority } from '../../interfaces/todo.interface';
import { TodoService } from '../../services/todo.service';

interface PriorityOption {
  value: TodoPriority;
  label: string;
  dot: string;
  active: string;
}

/** "Add a task" form — the CREATE half of the CRUD cycle. */
@Component({
  selector: 'app-todo-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './todo-form.html',
})
export class TodoForm {
  private readonly store = inject(TodoService);

  protected readonly title = signal('');
  protected readonly priority = signal<TodoPriority>('normal');
  protected readonly error = signal<string | null>(null);

  protected readonly priorities: readonly PriorityOption[] = [
    {
      value: 'low',
      label: 'Low',
      dot: 'bg-slate-400',
      active: 'border-slate-400 bg-slate-900 text-white',
    },
    {
      value: 'normal',
      label: 'Normal',
      dot: 'bg-amber-400',
      active: 'border-amber-500 bg-amber-500 text-white',
    },
    {
      value: 'high',
      label: 'High',
      dot: 'bg-brand-600',
      active: 'border-brand-600 bg-brand-600 text-white',
    },
  ];

  protected onInput(event: Event): void {
    this.title.set((event.target as HTMLInputElement).value);
    if (this.error()) this.error.set(null);
  }

  protected pickPriority(priority: TodoPriority): void {
    this.priority.set(priority);
  }

  protected submit(event: Event): void {
    event.preventDefault();

    const created = this.store.add({
      title: this.title(),
      priority: this.priority(),
    });

    if (!created) {
      this.error.set('Please describe the task before adding it.');
      return;
    }

    this.title.set('');
    this.priority.set('normal');
    this.error.set(null);
    document.getElementById('new-todo-title')?.focus();
  }
}
