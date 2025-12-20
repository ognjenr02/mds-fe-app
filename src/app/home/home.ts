import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged, take, takeUntil } from 'rxjs';
import { UsersService, User, Country, Role } from './users.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Pagination } from '../../shared/components/pagination/pagination';
import { NgSelectModule } from '@ng-select/ng-select';
import { ConfirmDialogService } from '../../shared/components/confirm-dialog/confirm-dialog.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, Pagination, NgSelectModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit, OnDestroy {
  /** Injects */
  private usersService = inject(UsersService);
  private confirmDialog = inject(ConfirmDialogService);

  /** Props */
  users = signal<User[]>([]);
  totalUsers = signal<number>(0);
  countries = signal<Country[]>([]);
  roles = signal<Role[]>([]);
  selectedCountry: Country | null = null;
  selectedRole: Role | null = null;
  searchTerm = '';

  /** Sorting */
  sortField: string = '';
  sortOrder: 'asc' | 'desc' | '' = '';

  /** Search */
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  /** Pagination */
  page = 0;
  itemsPerPage = 10;
  existingPagination = true;

  ngOnInit(): void {
    this.fetchCountries();
    this.fetchRoles();
    this.fetchUsers();
    this.setupSearch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSearch(): void {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.page = 0;
        this.fetchUsers();
      });
  }

  onSearchChange(term: string): void {
    this.searchTerm = term;
    this.searchSubject.next(term);
  }

  private fetchUsers(): void {
    const countryId = this.selectedCountry?.id;
    const roleId = this.selectedRole?.id;
    this.usersService.getUsers(this.page + 1, this.itemsPerPage, countryId, roleId, this.searchTerm, this.sortField, this.sortOrder).subscribe({
      next: (response) => {
        this.users.set(response.body || []);
        const total = response.headers.get('X-Total-Count');
        this.totalUsers.set(total ? parseInt(total, 10) : 0);
      },
      error: (err) => {
        console.error('Error fetching users:', err);
      },
    });
  }

  private fetchCountries(): void {
    this.usersService.getCountries().subscribe({
      next: (countries) => {
        this.countries.set(countries);
      },
      error: (err) => {
        console.error('Error fetching countries:', err);
      },
    });
  }

  private fetchRoles(): void {
    this.usersService.getRoles().subscribe({
      next: (roles) => {
        this.roles.set(roles);
      },
      error: (err) => {
        console.error('Error fetching roles:', err);
      },
    });
  }

  onCountryChange(): void {
    this.page = 0;
    this.fetchUsers();
  }

  onRoleChange(): void {
    this.page = 0;
    this.fetchUsers();
  }

  //#region Pagination

  onPageChanged(page: number): void {
    this.page = page;
    this.fetchUsers();
  }

  onItemsPerPageChanged(itemsPerPage: number): void {
    this.itemsPerPage = itemsPerPage;
    this.page = 0;
    this.fetchUsers();
  }

  //#endregion Pagination

  //#region Sorting

  onSort(field: string): void {
    if (this.sortField === field) {
      // Cycle through: asc -> desc -> '' (no sort)
      if (this.sortOrder === 'asc') {
        this.sortOrder = 'desc';
      } else if (this.sortOrder === 'desc') {
        this.sortOrder = '';
        this.sortField = '';
      } else {
        this.sortOrder = 'asc';
      }
    } else {
      this.sortField = field;
      this.sortOrder = 'asc';
    }
    this.page = 0;
    this.fetchUsers();
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) return '';
    if (this.sortOrder === 'asc') return '▲';
    if (this.sortOrder === 'desc') return '▼';
    return '';
  }

  //#endregion Sorting

  deleteUser(user: User): void {
    this.confirmDialog.open({
      title: 'Delete User',
      message: `Are you sure you want to delete ${user.firstName} ${user.lastName}?`,
    });

    this.confirmDialog.response$.pipe(take(1)).subscribe((confirmed) => {
      if (confirmed) {
        this.usersService.deleteUser(user.id).subscribe({
          next: () => this.fetchUsers(),
          error: (err) => console.error('Error deleting user:', err),
        });
      }
    });
  }
}
