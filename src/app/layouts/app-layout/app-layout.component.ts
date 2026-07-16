import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Data, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import {
  IonContent,
  IonIcon,
  IonMenu,
  IonRippleEffect,
  MenuController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  chatboxEllipsesOutline,
  chevronForwardOutline,
  documentTextOutline,
  idCardOutline,
  locationOutline,
  logOutOutline,
} from 'ionicons/icons';
import { filter, Subscription } from 'rxjs';

import { LoginService } from '../../pages/login/login.service';
import { AppHeaderComponent, HeaderAction } from './components/app-header/app-header.component';
import { BottomTabItem, BottomTabsComponent } from './components/bottom-tabs/bottom-tabs.component';

interface AppMenuItem {
  label: string;
  icon: string;
  route: string;
}

interface AppMenuSection {
  title: string;
  items: AppMenuItem[];
}

@Component({
  selector: 'app-layout',
  templateUrl: './app-layout.component.html',
  styleUrls: ['./app-layout.component.scss'],
  standalone: true,
  imports: [
    AppHeaderComponent,
    BottomTabsComponent,
    IonContent,
    IonIcon,
    IonMenu,
    IonRippleEffect,
    RouterOutlet,
  ],
})
export class AppLayoutComponent implements OnInit, OnDestroy {
  private readonly menuId = 'main-menu';

  readonly tabs: BottomTabItem[] = [
    {
      label: 'Home',
      icon: 'home-outline',
      route: '/home',
    },
    {
      label: 'Profile',
      icon: 'person-outline',
      route: '/profile',
    },
  ];

  readonly menuSections: AppMenuSection[] = [
    {
      title: 'Account Settings',
      items: [
        {
          label: 'Patients Profile',
          icon: 'id-card-outline',
          route: '/patient-profiles',
        },
        {
          label: 'Addresses',
          icon: 'location-outline',
          route: '/addresses',
        },
      ],
    },
    {
      title: 'Help Centre',
      items: [
        {
          label: 'Customer Support',
          icon: 'chatbox-ellipses-outline',
          route: '/customer-support',
        },
        {
          label: 'Terms & Services',
          icon: 'document-text-outline',
          route: '/terms-services',
        },
      ],
    },
  ];

  pageTitle = '';
  headerAction: HeaderAction = 'menu';

  private currentAuthenticatedUrl = '';
  private previousAuthenticatedUrl = '';
  private routerSubscription?: Subscription;

  constructor(
    private readonly loginService: LoginService,
    private readonly menuController: MenuController,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {
    addIcons({
      arrowBackOutline,
      chatboxEllipsesOutline,
      chevronForwardOutline,
      documentTextOutline,
      idCardOutline,
      locationOutline,
      logOutOutline,
    });
  }

  ngOnInit(): void {
    this.currentAuthenticatedUrl = this.getAuthenticatedUrl(this.router.url);
    this.updateHeaderState();

    this.routerSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.trackAuthenticatedNavigation(event.urlAfterRedirects);
        this.updateHeaderState();
      });
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

  onHeaderAction(action: HeaderAction): void {
    if (action === 'back') {
      this.navigateBack();
      return;
    }

    void this.openMenu();
  }

  onChildRouteActivated(): void {
    this.updateHeaderState();
  }

  async closeMenu(): Promise<void> {
    await this.menuController.close(this.menuId);
  }

  async navigateFromMenu(route: string): Promise<void> {
    await this.closeMenu();
    await this.router.navigateByUrl(route);
  }

  async logout(): Promise<void> {
    await this.loginService.clearAuthState();
    await this.closeMenu();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  private updateHeaderState(): void {
    let activeRoute = this.route;

    while (activeRoute.firstChild) {
      activeRoute = activeRoute.firstChild;
    }

    const routeData = activeRoute.snapshot.data;
    const fallbackRouteData = this.getRouteDataForUrl(this.router.url);

    this.pageTitle = String(routeData['title'] ?? fallbackRouteData['title'] ?? 'NEXUSPRO');
    this.headerAction = this.resolveHeaderAction(routeData['headerAction'] ?? fallbackRouteData['headerAction']);
  }

  private trackAuthenticatedNavigation(url: string): void {
    const authenticatedUrl = this.getAuthenticatedUrl(url);

    if (!authenticatedUrl || authenticatedUrl === this.currentAuthenticatedUrl) {
      return;
    }

    if (this.currentAuthenticatedUrl) {
      this.previousAuthenticatedUrl = this.currentAuthenticatedUrl;
    }

    this.currentAuthenticatedUrl = authenticatedUrl;
  }

  private navigateBack(): void {
    const currentPath = this.getPathFromUrl(this.router.url);

    if (currentPath === '/my-reports/details') {
      void this.router.navigateByUrl('/my-reports');
      return;
    }

    if (this.shouldReturnHome(currentPath)) {
      void this.router.navigateByUrl('/home');
      return;
    }

    if (this.isSafePreviousAuthenticatedUrl(currentPath)) {
      void this.router.navigateByUrl(this.previousAuthenticatedUrl);
      return;
    }

    void this.router.navigateByUrl('/home');
  }

  private async openMenu(): Promise<void> {
    await this.menuController.open(this.menuId);
  }

  private shouldReturnHome(currentPath: string): boolean {
    return currentPath === '/my-reports';
  }

  private isSafePreviousAuthenticatedUrl(currentPath: string): boolean {
    return Boolean(
      this.previousAuthenticatedUrl &&
      this.getPathFromUrl(this.previousAuthenticatedUrl) !== currentPath
    );
  }

  private resolveHeaderAction(action: unknown): HeaderAction {
    return action === 'back' ? 'back' : 'menu';
  }

  private getAuthenticatedUrl(url: string): string {
    const path = this.getPathFromUrl(url);
    const authenticatedRoutes = this.route.routeConfig?.children
      ?.map((childRoute) => childRoute.path)
      .filter((routePath): routePath is string => Boolean(routePath))
      .map((routePath) => `/${routePath}`) ?? [];

    return authenticatedRoutes.includes(path) ? url : '';
  }

  private getRouteDataForUrl(url: string): Data {
    const path = this.getPathFromUrl(url);
    const childRoute = this.route.routeConfig?.children?.find((routeConfig) => `/${routeConfig.path}` === path);

    return childRoute?.data ?? {};
  }

  private getPathFromUrl(url: string): string {
    return url.split('?')[0].split('#')[0];
  }
}
