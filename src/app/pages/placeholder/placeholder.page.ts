import { Component, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';

@Component({
  selector: 'app-placeholder-page',
  templateUrl: './placeholder.page.html',
  styleUrls: ['./placeholder.page.scss'],
  standalone: true,
  imports: [
    AppHeaderComponent,
    IonContent,
  ],
})
export class PlaceholderPage {
  @Input() title = 'Feature';
  @Input() description = 'This screen will be added in the next workflow.';

  constructor(private readonly route: ActivatedRoute) {
    const routeData = this.route.snapshot.data;
    this.title = String(routeData['title'] ?? this.title);
    this.description = String(routeData['description'] ?? this.description);
  }
}
