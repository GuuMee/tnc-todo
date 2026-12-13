import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TodoService } from './todo.service';

describe('TodoService', () => {
  let service: TodoService;

  const create = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    return TestBed.inject(TodoService);
  };

  beforeEach(() => {
    localStorage.clear();
    service = create();
  });

  afterEach(() => localStorage.clear());

  it('starts with the demo tasks', () => {
    expect(service.total()).toBeGreaterThan(0);
  });

  it('adds a task (CREATE)', () => {
    const before = service.total();
    const created = service.add({ title: '  Write   the README ', priority: 'high' });

    expect(created).not.toBeNull();
    expect(service.total()).toBe(before + 1);
    expect(service.todos()[0]).toMatchObject({
      title: 'Write the README', // trimmed and whitespace-collapsed
      completed: false,
      priority: 'high',
    });
  });

  it('refuses an empty title', () => {
    const before = service.total();
    expect(service.add({ title: '   ', priority: 'low' })).toBeNull();
    expect(service.total()).toBe(before);
  });

  it('updates a task (UPDATE)', () => {
    const created = service.add({ title: 'Draft', priority: 'normal' })!;

    service.update(created.id, { title: 'Final', priority: 'low' });
    expect(service.todos().find((t) => t.id === created.id)).toMatchObject({
      title: 'Final',
      priority: 'low',
    });

    service.toggle(created.id);
    expect(service.todos().find((t) => t.id === created.id)?.completed).toBe(true);
  });

  it('deletes a task (DELETE)', () => {
    const created = service.add({ title: 'Throwaway', priority: 'normal' })!;
    service.remove(created.id);
    expect(service.todos().some((t) => t.id === created.id)).toBe(false);
  });

  it('clears completed tasks only', () => {
    service.add({ title: 'Keep me', priority: 'normal' });
    const done = service.add({ title: 'Remove me', priority: 'normal' })!;
    service.toggle(done.id);

    service.clearCompleted();

    expect(service.completedCount()).toBe(0);
    expect(service.todos().some((t) => t.title === 'Keep me')).toBe(true);
  });

  it('filters and searches the visible list', () => {
    const target = service.add({ title: 'Unique needle', priority: 'normal' })!;
    service.toggle(target.id);

    service.setFilter('completed');
    expect(service.visibleTodos().every((t) => t.completed)).toBe(true);

    service.setFilter('all');
    service.setQuery('needle');
    expect(service.visibleTodos().length).toBe(1);

    service.setQuery('');
    service.setFilter('active');
    expect(service.visibleTodos().some((t) => t.completed)).toBe(false);
  });

  it('persists to localStorage and reloads (PERSISTENCE)', async () => {
    const created = service.add({ title: 'Survives a reload', priority: 'high' })!;

    // The service mirrors state into storage from an `effect`, so flush it
    // before reading storage back (effects are batched by design).
    await TestBed.inject(ApplicationRef).whenStable();

    const reloaded = create(); // fresh injector = fresh service instance
    expect(reloaded.todos().some((t) => t.id === created.id)).toBe(true);

    const raw = localStorage.getItem('tncgroup-todo:v1');
    expect(raw).toContain('Survives a reload');
  });
});
