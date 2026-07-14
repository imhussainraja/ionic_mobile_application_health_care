import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IonIcon, IonRippleEffect } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { homeOutline, personOutline } from 'ionicons/icons';

export interface BottomTabItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-bottom-tabs',
  templateUrl: './bottom-tabs.component.html',
  styleUrls: ['./bottom-tabs.component.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonRippleEffect,
    RouterLink,
    RouterLinkActive,
  ],
})
export class BottomTabsComponent {
  @Input({ required: true }) tabs: BottomTabItem[] = [];

  get tabCount(): number {
    return Math.max(this.tabs.length, 1);
  }

  constructor() {
    addIcons({
      homeOutline,
      personOutline,
    });
  }
}
