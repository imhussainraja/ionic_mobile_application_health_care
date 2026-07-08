import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { BehaviorSubject } from 'rxjs';

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private readonly storageKey = 'todos:v1';
  private readonly todosSubject = new BehaviorSubject<Todo[]>([]);
  private loaded = false;

  readonly todos$ = this.todosSubject.asObservable();

  async loadTodos(): Promise<void> {
    if (this.loaded) {
      return;
    }

    const { value } = await Preferences.get({ key: this.storageKey });
    const todos = this.parseTodos(value);
    this.todosSubject.next(todos);
    this.loaded = true;
  }

  async addTodo(title: string): Promise<boolean> {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      return false;
    }

    await this.loadTodos();

    const todo: Todo = {
      id: this.createId(),
      title: trimmedTitle,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    await this.setTodos([todo, ...this.todosSubject.value]);
    return true;
  }

  async toggleTodo(id: string): Promise<void> {
    await this.loadTodos();

    const todos = this.todosSubject.value.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );

    await this.setTodos(todos);
  }

  async deleteTodo(id: string): Promise<void> {
    await this.loadTodos();

    const todos = this.todosSubject.value.filter((todo) => todo.id !== id);
    await this.setTodos(todos);
  }

  async clearCompleted(): Promise<void> {
    await this.loadTodos();

    const todos = this.todosSubject.value.filter((todo) => !todo.completed);
    await this.setTodos(todos);
  }

  private async setTodos(todos: Todo[]): Promise<void> {
    this.todosSubject.next(todos);
    await Preferences.set({
      key: this.storageKey,
      value: JSON.stringify(todos),
    });
  }

  private parseTodos(value: string | null): Todo[] {
    if (!value) {
      return [];
    }

    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.filter(this.isTodo) : [];
    } catch {
      return [];
    }
  }

  private isTodo(value: unknown): value is Todo {
    const candidate = value as Todo;

    return (
      typeof candidate?.id === 'string' &&
      typeof candidate.title === 'string' &&
      typeof candidate.completed === 'boolean' &&
      typeof candidate.createdAt === 'string'
    );
  }

  private createId(): string {
    return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
