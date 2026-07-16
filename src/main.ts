import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { inject, provideAppInitializer } from '@angular/core';
import { PreloadAllModules, RouteReuseStrategy, provideRouter, withPreloading } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  checkmarkCircleOutline,
  checkmarkDoneOutline,
  clipboardOutline,
  ellipseOutline,
  listOutline,
  ribbonOutline,
  trashOutline,
} from 'ionicons/icons';

import { AppComponent } from './app/app.component';
import { appRoutes } from './app/app.routes';
import { LoginService } from './app/pages/login/login.service';

addIcons({
  addOutline,
  checkmarkCircleOutline,
  checkmarkDoneOutline,
  clipboardOutline,
  ellipseOutline,
  listOutline,
  ribbonOutline,
  trashOutline,
});

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),
    provideIonicAngular(),
    provideAppInitializer(() => inject(LoginService).restoreSession()),
    provideRouter(appRoutes, withPreloading(PreloadAllModules)),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
  ],
}).catch((err) => console.log(err));
