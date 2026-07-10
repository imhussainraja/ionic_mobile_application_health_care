import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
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
    provideRouter(appRoutes, withPreloading(PreloadAllModules)),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
  ],
}).catch((err) => console.log(err));
