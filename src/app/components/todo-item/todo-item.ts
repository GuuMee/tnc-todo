import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Todo, TodoPriority } from '../../interfaces/todo.interface';
import { TodoService } from '../../services/todo.service';

const PRIORITY_BADGE: Record<TodoPriority, { label: string; class: string }> = {
  high: { label: 'High', class: 'bg-brand-50 text-brand-700 ring-brand-200' },
  normal: { label: 'Normal', class: 'bg-amber-50 text-amber-700 ring-amber-200' },
  low: { label: 'Low', class: 'bg-slate-100 text-slate-600 ring-slate-200' },
};

const NEXT_PRIORITY: Record<TodoPriority, TodoPriority> = {
  low: 'normal',
  normal: 'high',
  high: 'low',
};

/** A single row: toggle, inline edit (UPDATE), delete (DELETE). */
@Component({
  selector: 'app-todo-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './todo-item.html',
})
export class TodoItem {
  readonly todo = input.required<Todo>();

  private readonly store = inject(TodoService);
  private readonly editor = viewChild<ElementRef<HTMLInputElement>>('editor');

  protected readonly editing = signal(false);
  protected readonly draft = signal('');

  protected readonly badge = computed(() => PRIORITY_BADGE[this.todo().priority]);

  protected readonly relativeTime = computed(() => {
    const created = new Date(this.todo().createdAt).getTime();
    if (Number.isNaN(created)) return '';

    const minutes = Math.round((Date.now() - created) / 60_000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} h ago`;
    const days = Math.round(hours / 24);
    return days === 1 ? 'yesterday' : `${days} days ago`;
  });

  // --- CREATE-adjacent interactions -----------------------------------------

  protected toggle(): void {
    this.store.toggle(this.todo().id);
  }

  protected cyclePriority(): void {
    this.store.update(this.todo().id, {
      priority: NEXT_PRIORITY[this.todo().priority],
    });
  }

  // --- UPDATE (inline editing) ----------------------------------------------

  protected startEdit(): void {
    this.draft.set(this.todo().title);
    this.editing.set(true);
    // Focus after the editor is rendered in the @if block.
    setTimeout(() => {
      const input = this.editor()?.nativeElement;
      input?.focus();
      input?.select();
    });
  }

  protected onDraftInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
  }

  protected commit(): void {
    if (!this.editing()) return;

    const title = this.draft().trim();
    this.editing.set(false);

    if (title.length === 0 || title === this.todo().title) return;
    this.store.update(this.todo().id, { title });
  }

  protected cancel(): void {
    this.editing.set(false);
    this.draft.set('');
  }

  protected onEditKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.commit();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.cancel();
    }
  }

  // --- DELETE ----------------------------------------------------------------

  protected remove(): void {
    this.store.remove(this.todo().id);
  }
}
