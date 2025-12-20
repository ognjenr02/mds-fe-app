import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface ConfirmDialogData {
    title: string;
    message: string;
}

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
