import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationClosed = new Subject<void>();

  constructor(private snackBar: MatSnackBar) {}

  showNotification(message: string, action: string) {
    const snackBarRef = this.snackBar.open(message, action, {
      duration: 3000,
    });

    snackBarRef.afterDismissed().subscribe(() => {
      this.notificationClosed.next();
    });
  }

  onNotificationClosed() {
    return this.notificationClosed.asObservable();
  }
}
