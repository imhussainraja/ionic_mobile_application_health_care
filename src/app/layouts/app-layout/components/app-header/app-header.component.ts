import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, menuOutline } from 'ionicons/icons';

export type HeaderAction = 'menu' | 'back';

@Component({
  selector: 'app-layout-header',
  templateUrl: './app-header.component.html',
  styleUrls: ['./app-header.component.scss'],
  standalone: true,
  imports: [
    IonButton,
    IonButtons,
    IonHeader,
    IonIcon,
    IonTitle,
    IonToolbar,
  ],
})
export class AppHeaderComponent {
  @Input() title = '';
  @Input() action: HeaderAction = 'menu';

  @Output() actionClick = new EventEmitter<HeaderAction>();

  constructor() {
    addIcons({ arrowBackOutline, menuOutline });
  }

  get actionAriaLabel(): string {
    return this.action === 'back' ? 'Go back' : 'Open menu';
  }

  onActionClick(): void {
    this.actionClick.emit(this.action);
  }
}
