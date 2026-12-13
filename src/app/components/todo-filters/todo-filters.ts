import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TodoFilter } from '../../interfaces/todo.interface';
import { TodoService } from '../../services/todo.service';

interface Tab {
  value: TodoFilter;
  label: string;
}

/** Filter tabs + search + "clear completed" — pure view state, no data mutation. */
@Component({
  selector: 'app-todo-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './todo-filters.html',
})
export class TodoFilters {
  protected readonly store = inject(TodoService);

  protected readonly tabs: readonly Tab[] = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
  ];

  protected countFor(filter: TodoFilter): number {
    if (filter === 'active') return this.store.activeCount();
    if (filter === 'completed') return this.store.completedCount();
    return this.store.total();
  }

  protected onSearch(event: Event): void {
    this.store.setQuery((event.target as HTMLInputElement).value);
  }

  protected clearSearch(): void {
    this.store.setQuery('');
  }
}
