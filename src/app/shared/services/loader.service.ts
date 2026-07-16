import { Injectable } from '@angular/core';
import { LoadingController } from '@ionic/angular/standalone';

@Injectable({
  providedIn: 'root',
})
export class LoaderService {
  private readonly loaderCssClass = 'app-loader';
  private readonly spinnerName = 'bubbles' as const;
  private activeRequests = 0;
  private activeLoader?: HTMLIonLoadingElement;

  constructor(private readonly loadingController: LoadingController) {}

  async show(): Promise<void> {
    this.activeRequests += 1;

    if (this.activeLoader) {
      return;
    }

    this.activeLoader = await this.loadingController.create({
      cssClass: this.loaderCssClass,
      htmlAttributes: {
        'aria-label': 'Loading',
      },
      message: 'Please wait..',
      spinner: this.spinnerName,
      translucent: true,
    });

    await this.activeLoader.present();
  }

  async hide(): Promise<void> {
    this.activeRequests = Math.max(0, this.activeRequests - 1);

    if (this.activeRequests > 0 || !this.activeLoader) {
      return;
    }

    const loader = this.activeLoader;
    this.activeLoader = undefined;
    await loader.dismiss();
  }
}
