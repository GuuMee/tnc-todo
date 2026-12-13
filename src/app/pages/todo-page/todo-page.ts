import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TodoFilters } from '../../components/todo-filters/todo-filters';
import { TodoForm } from '../../components/todo-form/todo-form';
import { TodoItem } from '../../components/todo-item/todo-item';
import { TodoService } from '../../services/todo.service';

/** The single screen of the app: compose the widgets around the store. */
@Component({
  selector: 'app-todo-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TodoForm, TodoFilters, TodoItem],
  templateUrl: './todo-page.html',
})
export class TodoPage {
  protected readonly store = inject(TodoService);
}
