import { Component, inject, OnInit, signal } from '@angular/core';
import { UsersService, User } from './users.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Pagination } from '../../shared/components/pagination/pagination';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, Pagination],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  /** Injects */
  private usersService = inject(UsersService);

  /** Props */
  users = signal<User[]>([]);
  totalUsers = signal<number>(0);

  /** Pagination */
  page = 0;
  itemsPerPage = 10;
  existingPagination = true;

  ngOnInit(): void {
    this.fetchUsers();
  }

  private fetchUsers(): void {
    this.usersService.getUsers(this.page + 1, this.itemsPerPage).subscribe({
      next: (response) => {
        this.users.set(response.body || []);
        const total = response.headers.get('X-Total-Count');
        this.totalUsers.set(total ? parseInt(total, 10) : 0);
        console.log('Users fetched:', response.body);
      },
      error: (err) => {
        console.error('Error fetching users:', err);
      },
    });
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
}
