import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, Subscription } from 'rxjs';

import { AppHeaderComponent } from './components/app-header/app-header.component';
import { BottomTabItem, BottomTabsComponent } from './components/bottom-tabs/bottom-tabs.component';

@Component({
  selector: 'app-layout',
  templateUrl: './app-layout.component.html',
  styleUrls: ['./app-layout.component.scss'],
  standalone: true,
  imports: [
    AppHeaderComponent,
    BottomTabsComponent,
    RouterOutlet,
  ],
})
export class AppLayoutComponent implements OnInit, OnDestroy {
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

  pageTitle = '';

  private routerSubscription?: Subscription;

  constructor(
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.updatePageTitle();
    this.routerSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => this.updatePageTitle());
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

  private updatePageTitle(): void {
    let activeRoute = this.route;

    while (activeRoute.firstChild) {
      activeRoute = activeRoute.firstChild;
    }

    this.pageTitle = String(activeRoute.snapshot.data['title'] ?? 'NEXUSPRO');
  }
}
