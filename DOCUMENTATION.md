# MDS Frontend Users - Documentation

A simple Angular 21 app for managing users. This document explains how to use each feature.

---

## What We Have

- **User Table** — Displays all users with name, email, country, and role
- **Search** — Find users by typing in the search box
- **Filters** — Filter users by country or role using dropdowns
- **Sorting** — Sort the table by clicking column headers
- **Pagination** — Navigate through pages and change how many users are shown
- **Delete** — Remove a user with a confirmation dialog
- **Responsive Design** — Works on desktop, tablet, and mobile

---

## How to Use

### Search

Type in the search box at the top. The table updates automatically after you stop typing (300ms delay).

```html
<input (ngModelChange)="onSearchChange($event)" placeholder="Search users..." />
```

### Filter by Country or Role

Use the dropdown menus next to the search box:

- Select a **country** to show only users from that country
- Select a **role** to show only users with that role
- Click the **X** to clear the filter

### Sort the Table

Click on any column header to sort:

- **First click** → Sort ascending (A-Z) ▲
- **Second click** → Sort descending (Z-A) ▼
- **Third click** → Remove sorting

Sortable columns: Name, Email, Country, Role

### Delete a User

1. Click the **trash icon** on the right side of a user row
2. A confirmation dialog appears asking "Are you sure?"
3. Click **Confirm** to delete or **Cancel** to keep the user

---

## Pagination Component

The pagination component is reusable and located in `src/shared/components/pagination/`.

### How to Use It

```html
<app-pagination
  [totalItems]="totalUsers()"
  [itemsPerPage]="itemsPerPage"
  [currentPage]="page"
  [existingPagination]="true"
  (pageChanged)="onPageChanged($event)"
  (itemsPerPageChanged)="onItemsPerPageChanged($event)"
>
</app-pagination>
```

### Inputs

| Input              | Type    | Description                          |
| ------------------ | ------- | ------------------------------------ |
| `totalItems`       | number  | Total number of items                |
| `itemsPerPage`     | number  | Items shown per page (5, 10, 20, 50, 100) |
| `currentPage`      | number  | Current page index (0-based)         |
| `existingPagination` | boolean | Show pagination when data is ready |

### Outputs

| Output              | Type   | Description                     |
| ------------------- | ------ | ------------------------------- |
| `pageChanged`       | number | Emits when page changes         |
| `itemsPerPageChanged` | number | Emits when items per page changes |

### Features

- **Page size selector** — Choose how many items to show (5, 10, 20, 50, 100)
- **Smart page numbers** — Shows ellipsis (...) for large page counts
- **Previous/Next buttons** — Navigate with < and > buttons

---

## Responsive Design

The app adapts to different screen sizes using CSS media queries.

### Breakpoints

| Screen Size | Width        | Layout Changes                          |
| ----------- | ------------ | --------------------------------------- |
| Desktop     | > 768px      | Table with columns, side-by-side filters |
| Tablet      | ≤ 768px      | Stacked filters, card-style rows        |
| Mobile      | ≤ 576px      | Full-width inputs, compact cards        |

### How It Works

On smaller screens:
- **Filters stack vertically** — Search and dropdowns take full width
- **Table becomes cards** — Each user shows as a card with labels
- **Headers hide** — Column headers are replaced with inline labels

Example from `home.scss`:

```scss
@media (max-width: 768px) {
  .tableHeader {
    display: none;  // Hide column headers
  }

  .tableValuesItems {
    flex-direction: column;  // Stack user info vertically
    
    > span.flex-1:nth-of-type(1)::before {
      content: 'Name: ';  // Add inline labels
    }
  }
}
```

---

## File Structure

```
src/
├── app/
│   └── home/
│       ├── home.ts          # Main component logic
│       ├── home.html        # Template with table and filters
│       ├── home.scss        # Styles + responsive breakpoints
│       └── users.service.ts # API calls
│
└── shared/components/
    ├── pagination/          # Reusable pagination
    └── confirm-dialog/      # Reusable confirmation modal
```

---

## Quick Reference

| Action           | How                                      |
| ---------------- | ---------------------------------------- |
| Search users     | Type in search box                       |
| Filter by country| Select from country dropdown             |
| Filter by role   | Select from role dropdown                |
| Sort table       | Click column header                      |
| Change page      | Click page number or < / >              |
| Change page size | Use "Show X" dropdown                    |
| Delete user      | Click trash icon → Confirm               |

