# Code Documentation

This document explains the key code patterns and techniques used in this project.

---

## Angular Signals

Signals are Angular's new reactive primitive (introduced in Angular 16+). They hold a value and notify consumers when that value changes.

### Where We Use Signals

**In `home.ts`:**

```typescript
users = signal<User[]>([]);
totalUsers = signal<number>(0);
countries = signal<Country[]>([]);`
roles = signal<Role[]>([]);
```

**Why?** Signals automatically update the template when their value changes. No need for manual change detection.

**How to use:**

```typescript
// Set a value
this.users.set(response.body);

// Read a value
const count = this.totalUsers();

// Update based on current value
this.totalUsers.update(current => current + 1);
```

**In the template:**

```html
@for (user of users(); track $index) {
  <span>{{ user.firstName }}</span>
}
```

Note: We call `users()` with parentheses to read the signal value.

---

## Pagination Component Signals

**In `pagination.ts`:**

```typescript
itemsPerPage = model<number>(0);      // Two-way binding signal
totalItems = input<number>(0);         // Input signal (read-only)
currentPage = signal<number>(0);       // Internal state
pages = signal<any[]>([]);             // Computed page numbers
numberOfPages = signal<number>(0);     // Total page count
```

### Signal Types Explained

| Type      | Purpose                          | Example                        |
| --------- | -------------------------------- | ------------------------------ |
| `signal`  | Internal component state         | `currentPage = signal(0)`      |
| `input`   | Read-only input from parent      | `totalItems = input(0)`        |
| `model`   | Two-way binding with parent      | `itemsPerPage = model(0)`      |
| `output`  | Emit events to parent            | `pageChanged = output<number>()` |

### Effects

Effects run code when signals change:

```typescript
constructor() {
  // Runs whenever totalItems or itemsPerPage changes
  effect(() => {
    const total = this.totalItems();
    const perPage = this.itemsPerPage();
    if (total > 0 && perPage > 0) {
      this.numberOfPages.set(Math.ceil(total / perPage));
      this._changePaginationPagesStructure();
    }
  });
}
```

---

## RxJS Patterns

### Debounced Search

We use RxJS to delay search until the user stops typing:

```typescript
private searchSubject = new Subject<string>();

ngOnInit(): void {
  this.searchSubject
    .pipe(
      debounceTime(300),           // Wait 300ms after last keystroke
      distinctUntilChanged(),       // Only emit if value changed
      takeUntil(this.destroy$)      // Cleanup on destroy
    )
    .subscribe(() => {
      this.page = 0;
      this.fetchUsers();
    });
}

onSearchChange(term: string): void {
  this.searchTerm = term;
  this.searchSubject.next(term);  // Push to subject
}
```

### Cleanup Pattern

Always unsubscribe to prevent memory leaks:

```typescript
private destroy$ = new Subject<void>();

ngOnDestroy(): void {
  this.destroy$.next();
  this.destroy$.complete();
}
```

---

## Dependency Injection

We use Angular's `inject()` function instead of constructor injection:

```typescript
export class Home {
  private usersService = inject(UsersService);
  private confirmDialog = inject(ConfirmDialogService);
}
```

**Why?** Cleaner code, works with inheritance, and allows injection in functions.

---

## Service Pattern

### UsersService

Located in `home/users.service.ts`. Handles all API calls:

```typescript
@Injectable({ providedIn: 'root' })
export class UsersService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3008/users';

  getUsers(page, limit, countryId, roleId, search, sortField, sortOrder) {
    // Build query params and make HTTP request
    return this.http.get<User[]>(this.apiUrl, { params, observe: 'response' });
  }
}
```

**Key points:**
- `providedIn: 'root'` — Single instance shared across the app
- Returns `Observable` — Caller subscribes to get data
- `observe: 'response'` — Returns full response including headers (for `X-Total-Count`)

---

## Confirm Dialog Service

A simple pub/sub pattern for showing dialogs:

```typescript
@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  private dialogSubject = new Subject<ConfirmDialogData>();
  private responseSubject = new Subject<boolean>();

  dialogData$ = this.dialogSubject.asObservable();
  response$ = this.responseSubject.asObservable();

  open(data: ConfirmDialogData): void {
    this.dialogSubject.next(data);
  }

  respond(confirmed: boolean): void {
    this.responseSubject.next(confirmed);
  }
}
```

**Usage:**

```typescript
// Open dialog
this.confirmDialog.open({
  title: 'Delete User',
  message: `Are you sure you want to delete ${user.firstName}?`,
});

// Listen for response
this.confirmDialog.response$.pipe(take(1)).subscribe((confirmed) => {
  if (confirmed) {
    // User clicked confirm
  }
});
```

---

## Control Flow Syntax

Angular 17+ introduced new control flow syntax:

### @if / @else

```html
@if (users().length === 0) {
  <div>No users found</div>
}
@if (users().length > 0) {
  <div>Users list here</div>
}
```

### @for

```html
@for (user of users(); track $index) {
  <div>{{ user.firstName }}</div>
}
```

**Note:** `track $index` is required for performance optimization.

---

## Sorting Logic

Cycle through sort states on column click:

```typescript
onSort(field: string): void {
  if (this.sortField === field) {
    // Same column: cycle asc → desc → none
    if (this.sortOrder === 'asc') {
      this.sortOrder = 'desc';
    } else if (this.sortOrder === 'desc') {
      this.sortOrder = '';
      this.sortField = '';
    } else {
      this.sortOrder = 'asc';
    }
  } else {
    // New column: start with asc
    this.sortField = field;
    this.sortOrder = 'asc';
  }
  this.fetchUsers();
}
```

---

## Pagination Logic

The pagination component shows different page structures based on current position:

```typescript
private _changePaginationPagesStructure() {
  if (numPages <= 8) {
    // Show all: [1, 2, 3, 4, 5, 6, 7, 8]
    this._handleInitPages();
  } else if (currPage < 4) {
    // Start: [1, 2, 3, 4, 5, ..., 100]
    this._handleStartPages();
  } else if (currPage >= numPages - 5) {
    // End: [1, ..., 96, 97, 98, 99, 100]
    this._handleEndPages();
  } else {
    // Middle: [1, ..., 49, 50, 51, ..., 100]
    this._handleMiddlePages();
  }
}
```

---

## TypeScript Interfaces

Define data shapes for type safety:

```typescript
export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string;
  country: { id: number; name: string };
  role: { id: number; name: string };
}

export interface Country {
  id: number;
  name: string;
}

export interface Role {
  id: number;
  name: string;
}
```

---

## CSS Media Queries

Responsive breakpoints in `home.scss`:

```scss
// Tablet
@media (max-width: 768px) {
  .tableHeader { display: none; }
  .tableValuesItems { flex-direction: column; }
}

// Mobile
@media (max-width: 576px) {
  padding: 12px;
  .search-input { width: 100%; }
}
```

---

## Quick Reference

| Pattern              | Where Used                    | Purpose                        |
| -------------------- | ----------------------------- | ------------------------------ |
| Signals              | `home.ts`, `pagination.ts`    | Reactive state management      |
| Effects              | `pagination.ts`               | React to signal changes        |
| RxJS Subjects        | `home.ts`, services           | Event streams, pub/sub         |
| `inject()`           | All components/services       | Dependency injection           |
| `@for` / `@if`       | Templates                     | Control flow                   |
| Media queries        | SCSS files                    | Responsive design              |
