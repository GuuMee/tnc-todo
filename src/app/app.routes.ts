import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'TNCGROUP · Todo App',
    loadComponent: () => import('./pages/todo-page/todo-page').then((m) => m.TodoPage),
  },
  { path: '**', redirectTo: '' },
];
