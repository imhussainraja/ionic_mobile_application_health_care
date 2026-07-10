import { Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular/standalone';

export enum ToastType {
  success = 'success',
  warning = 'warning',
  danger = 'danger',
  medium = 'medium',
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  constructor(private readonly toastController: ToastController) {}

  async showToast(message: string, header = '', color: ToastType = ToastType.medium): Promise<void> {
    const toast = await this.toastController.create({
      header,
      message,
      color,
      duration: 2500,
      position: 'top',
    });

    await toast.present();
  }
}
