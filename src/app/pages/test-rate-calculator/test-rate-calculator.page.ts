import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonIcon,
  IonRippleEffect,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  checkmarkOutline,
  closeOutline,
  flaskOutline,
  searchOutline,
} from 'ionicons/icons';

import { StandardTestRate } from './models/standard-test-rate.model';
import { TestRateCalculatorService } from './test-rate-calculator.service';

@Component({
  selector: 'app-test-rate-calculator',
  templateUrl: './test-rate-calculator.page.html',
  styleUrls: ['./test-rate-calculator.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonIcon,
    IonRippleEffect,
  ],
  providers: [
    TestRateCalculatorService,
  ],
})
export class TestRateCalculatorPage implements OnInit, OnDestroy {
  private readonly initialVisibleCount = 20;
  private readonly visibleCountIncrement = 10;

  @ViewChild('loadMoreSentinel')
  set loadMoreSentinel(element: ElementRef<HTMLElement> | undefined) {
    if (element) {
      this.observeLoadMoreSentinel(element.nativeElement);
    }
  }

  searchQuery = '';
  tests: StandardTestRate[] = [];
  selectedTestIds = new Set<number>();
  visibleCount = this.initialVisibleCount;
  errorMessage = '';
  isLoading = false;

  private loadMoreObserver?: IntersectionObserver;

  constructor(private readonly testRateCalculatorService: TestRateCalculatorService) {
    addIcons({
      checkmarkOutline,
      closeOutline,
      flaskOutline,
      searchOutline,
    });
  }

  async ngOnInit(): Promise<void> {
    await this.loadTests();
  }

  ngOnDestroy(): void {
    this.loadMoreObserver?.disconnect();
  }

  get filteredTests(): StandardTestRate[] {
    const searchQuery = this.normalize(this.searchQuery);

    if (!searchQuery) {
      return this.tests;
    }

    return this.tests.filter((test) => this.matchesSearchQuery(test, searchQuery));
  }

  get visibleTests(): StandardTestRate[] {
    return this.filteredTests.slice(0, this.visibleCount);
  }

  get hasMoreTests(): boolean {
    return this.visibleCount < this.filteredTests.length;
  }

  get selectedTests(): StandardTestRate[] {
    return this.tests.filter((test) => this.selectedTestIds.has(test.id));
  }

  get selectedTotal(): number {
    return this.selectedTests.reduce((total, test) => total + this.getRate(test), 0);
  }

  async loadTests(): Promise<void> {
    this.errorMessage = '';
    this.isLoading = true;

    try {
      const response = await this.testRateCalculatorService.getStandardTestRates();
      this.tests = Array.isArray(response.data) ? response.data : [];
      this.visibleCount = this.initialVisibleCount;
    } catch {
      this.tests = [];
      this.errorMessage = 'Unable to load test rates. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  updateSearchQuery(value: string | null | undefined): void {
    this.searchQuery = String(value ?? '');
    this.visibleCount = this.initialVisibleCount;
  }

  clearSearch(): void {
    this.updateSearchQuery('');
  }

  toggleTest(test: StandardTestRate): void {
    if (this.selectedTestIds.has(test.id)) {
      this.selectedTestIds.delete(test.id);
      return;
    }

    this.selectedTestIds.add(test.id);
  }

  removeSelectedTest(testId: number): void {
    this.selectedTestIds.delete(testId);
  }

  clearSelectedTests(): void {
    this.selectedTestIds.clear();
  }

  isSelected(testId: number): boolean {
    return this.selectedTestIds.has(testId);
  }

  loadMoreTests(): void {
    if (!this.hasMoreTests) {
      return;
    }

    this.visibleCount = Math.min(this.visibleCount + this.visibleCountIncrement, this.filteredTests.length);
  }

  formatCurrency(value: number | null): string {
    return new Intl.NumberFormat('en-PK', {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    }).format(value ?? 0);
  }

  getRate(test: StandardTestRate): number {
    return test.rate ?? 0;
  }

  getTestSummary(test: StandardTestRate): string {
    return test.testDetails?.trim()
      || test.synonyms?.trim()
      || test.specimenReqQuantity?.trim()
      || 'Test details unavailable';
  }

  getTurnaroundTime(test: StandardTestRate): string {
    return test.reportDate?.trim()
      || test.reportDays?.trim()
      || test.testDate?.trim()
      || test.testDays?.trim()
      || 'Time unavailable';
  }

  private observeLoadMoreSentinel(element: HTMLElement): void {
    this.loadMoreObserver?.disconnect();
    this.loadMoreObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        this.loadMoreTests();
      }
    });
    this.loadMoreObserver.observe(element);
  }

  private matchesSearchQuery(test: StandardTestRate, searchQuery: string): boolean {
    return [
      test.code,
      test.name,
      test.synonyms,
      test.testDetails,
      test.specimenReqQuantity,
    ].some((value) => this.normalize(value ?? '').includes(searchQuery));
  }

  private normalize(value: string): string {
    return value.trim().toLowerCase();
  }
}
