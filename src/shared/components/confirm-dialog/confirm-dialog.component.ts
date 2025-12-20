import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { ConfirmDialogData, ConfirmDialogService } from './confirm-dialog.service';

@Component({
    selector: 'app-confirm-dialog',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './confirm-dialog.component.html',
    styleUrl: './confirm-dialog.component.scss',
})
export class ConfirmDialogComponent implements OnInit, OnDestroy {
    /** Injects */
    private confirmDialogService = inject(ConfirmDialogService);
    private destroy$ = new Subject<void>();

    /** Props */
    visible = false;
    data: ConfirmDialogData = { title: '', message: '' };

    ngOnInit(): void {
        this.confirmDialogService.dialogData$
            .pipe(takeUntil(this.destroy$))
            .subscribe((data) => {
                this.data = data;
                this.visible = true;
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    onConfirm(): void {
        this.visible = false;
        this.confirmDialogService.respond(true);
    }

    onCancel(): void {
        this.visible = false;
        this.confirmDialogService.respond(false);
    }
}
