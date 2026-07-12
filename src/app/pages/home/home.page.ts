import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonIcon,
  IonRippleEffect,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  calculatorOutline,
  clipboardOutline,
  documentTextOutline,
  peopleCircleOutline,
} from 'ionicons/icons';

import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';

interface HomeSlide {
  eyebrow: string;
  title: string;
  description: string;
}

interface HomeFeature {
  title: string;
  description: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    AppHeaderComponent,
    IonContent,
    IonIcon,
    IonRippleEffect,
    RouterLink,
  ],
})
export class HomePage implements OnInit, OnDestroy {
  readonly slides: HomeSlide[] = [
    {
      eyebrow: 'NEXUSPRO',
      title: 'One connected healthcare workspace',
      description: 'Access patient services, reports, and test information from one place.',
    },
    {
      eyebrow: 'Reports',
      title: 'Health records when you need them',
      description: 'Review patient reports and profile details with a simple mobile flow.',
    },
    {
      eyebrow: 'Testing',
      title: 'Plan tests with clear information',
      description: 'Browse health tests and estimate costs before visiting the center.',
    },
  ];

  readonly features: HomeFeature[] = [
    {
      title: 'Test Rate Calculator',
      description: 'Estimate costs and fees.',
      icon: 'calculator-outline',
      route: '/test-rate-calculator',
    },
    {
      title: 'Test Menu',
      description: 'Browse available health tests.',
      icon: 'clipboard-outline',
      route: '/test-menu',
    },
    {
      title: 'My Reports',
      description: 'Access your test results.',
      icon: 'document-text-outline',
      route: '/my-reports',
    },
    {
      title: 'Patient Profiles',
      description: 'Manage patient account details.',
      icon: 'people-circle-outline',
      route: '/patient-profiles',
    },
  ];

  activeSlideIndex = 0;
  private slideTimer?: ReturnType<typeof setInterval>;

  constructor() {
    addIcons({
      calculatorOutline,
      clipboardOutline,
      documentTextOutline,
      peopleCircleOutline,
    });
  }

  ngOnInit(): void {
    this.slideTimer = setInterval(() => {
      this.activeSlideIndex = (this.activeSlideIndex + 1) % this.slides.length;
    }, 3500);
  }

  ngOnDestroy(): void {
    if (this.slideTimer) {
      clearInterval(this.slideTimer);
    }
  }
}
