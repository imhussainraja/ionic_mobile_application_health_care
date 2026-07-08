import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonButton,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonIcon,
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
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonButton,
    IonCheckbox,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToast,
    IonToolbar,
  ],
})
export class Tab3Page {
  completedTodos: Todo[] = [];
  toastMessage = '';
  toastOpen = false;

  private todosSubscription?: Subscription;

  constructor(private readonly todoService: TodoService) {}

  async ngOnInit(): Promise<void> {
    await this.todoService.loadTodos();
    this.todosSubscription = this.todoService.todos$.subscribe((todos) => {
      this.completedTodos = todos.filter((todo) => todo.completed);
    });
  }

  ngOnDestroy(): void {
    this.todosSubscription?.unsubscribe();
  }

  async toggleTodo(todo: Todo): Promise<void> {
    await this.todoService.toggleTodo(todo.id);
    this.showToast('Todo moved to active');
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
