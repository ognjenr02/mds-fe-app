import { CommonModule } from '@angular/common';
import { Component, effect, input, model, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-pagination',
  imports: [FormsModule, CommonModule, NgSelectModule],
  templateUrl: './pagination.html',
  styleUrl: './pagination.scss',
})
export class Pagination {
  /** I/O */
  itemsPerPage = model<number>(0);
  totalItems = input<number>(0);
  currentPage = signal<number>(0);
  currentPageInput = input<number>(0, { alias: 'currentPage' });
  existingPagination = input<boolean>(false);
  pageChanged = output<number>();
  itemsPerPageChanged = output<number>();

  /** Props */
  pages = signal<any[]>([]);
  numberOfPages = signal<number>(0);

  /** Constants */
  readonly id = Math.random().toString(36).substring(2, 7);
  readonly pageSizes: number[] = [5, 10, 20, 50, 100];

  constructor() {
    // Sync currentPage input to internal signal
    effect(() => {
      this.currentPage.set(this.currentPageInput());
    });

    // React to totalItems or itemsPerPage changes
    effect(() => {
      const total = this.totalItems();
      const perPage = this.itemsPerPage();
      if (total > 0 && perPage > 0) {
        this.numberOfPages.set(Math.ceil(total / perPage));
        this._changePaginationPagesStructure();
      }
    });
  }

  goToPage(page: any) {
    if (page === '...') {
      return;
    } else if (page === '<') {
      if (this.currentPage() === 0) {
        return;
      }
      this.currentPage.update((p) => p - 1);
    } else if (page === '>') {
      if (this.currentPage() === this.numberOfPages() - 1) {
        return;
      }
      this.currentPage.update((p) => p + 1);
    } else {
      this.currentPage.set(page - 1);
    }

    this.pageChanged.emit(this.currentPage());
    this._changePaginationPagesStructure();
  }

  /**
   * Determines what type of pagination structure will write to html
   * Examples : ********, *...*****, *...***...* or *****...*
   */
  private _changePaginationPagesStructure() {
    const numPages = this.numberOfPages();
    const currPage = this.currentPage();

    if (numPages <= 8) {
      this._handleInitPages();
    } else if (currPage < 4) {
      this._handleStartPages();
    } else if (currPage >= numPages - 5) {
      this._handleEndPages();
    } else {
      this._handleMiddlePages();
    }

    this._addPreviousAndNextButtons();
  }

  /**
   * This method is called when the number is less than or equal to 8.
   * It handles the case where the number of pages is small.
   */
  private _handleInitPages(): void {
    const result = Array.from({ length: this.numberOfPages() }, (_, index) => index + 1);
    this.pages.set(result);
  }

  /**
   * This method is called when the number is greater than 8 and the currentPage is less than 4.
   * It processes the case when there is a larger number but the page is still within the initial range.
   */
  private _handleStartPages(): void {
    const numberOfStartPages = 5;
    const numPages = this.numberOfPages();

    const result: any[] = Array.from({ length: Math.min(numberOfStartPages, numPages) }, (_, i) => i + 1);

    if (numPages > numberOfStartPages) {
      result.push('...', numPages);
    }
    this.pages.set(result);
  }

  /**
   * This method is called when the number is greater than 8 and the currentPage is greater than or equal to (n - 5).
   * It processes the case when we are on ending pages.
   */
  private _handleEndPages(): void {
    const n = this.numberOfPages();
    const result: any[] = [1, '...', n - 4, n - 3, n - 2, n - 1, n];
    this.pages.set(result);
  }

  /**
   * This method is called when the number is greater than 8,
   * the currentPage is greater than or equals to 4, and the currentPage is less than (n - 5).
   * It processes the case when we are on middle pages.
   */
  private _handleMiddlePages(): void {
    const currPage = this.currentPage();
    const result: any[] = [1, '...', currPage, currPage + 1, currPage + 2, '...', this.numberOfPages()];
    this.pages.set(result);
  }

  private _addPreviousAndNextButtons() {
    this.pages.update((p) => ['<', ...p, '>']);
  }

  onItemsPerPageChange() {
    this.itemsPerPageChanged.emit(this.itemsPerPage());
  }
}
