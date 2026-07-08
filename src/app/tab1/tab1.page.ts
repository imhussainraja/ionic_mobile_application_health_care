import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';

import { Todo, TodoService } from '../services/todo.service';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonCheckbox,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToast,
    IonToolbar,
  ],
})
export class Tab1Page {
  todos: Todo[] = [];
  newTodoTitle = '';
  toastMessage = '';
  toastOpen = false;

  private todosSubscription?: Subscription;

  constructor(private readonly todoService: TodoService) {}

  async ngOnInit(): Promise<void> {
    await this.todoService.loadTodos();
    this.todosSubscription = this.todoService.todos$.subscribe((todos) => {
      this.todos = todos;
    });
  }

  ngOnDestroy(): void {
    this.todosSubscription?.unsubscribe();
  }

  get completedCount(): number {
    return this.todos.filter((todo) => todo.completed).length;
  }

  async addTodo(): Promise<void> {
    const added = await this.todoService.addTodo(this.newTodoTitle);

    if (added) {
      this.newTodoTitle = '';
      this.showToast('Todo added');
    }
  }

  async toggleTodo(todo: Todo): Promise<void> {
    await this.todoService.toggleTodo(todo.id);
  }

  async deleteTodo(todo: Todo): Promise<void> {
    await this.todoService.deleteTodo(todo.id);
    this.showToast('Todo deleted');
  }

  async clearCompleted(): Promise<void> {
    await this.todoService.clearCompleted();
    this.showToast('Completed todos cleared');
  }

  dismissToast(): void {
    this.toastOpen = false;
  }

  private showToast(message: string): void {
    this.toastMessage = message;
    this.toastOpen = true;
  }

}
