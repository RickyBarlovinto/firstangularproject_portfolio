import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PortfolioApiService } from '../../portfolio/portfolio-api.service';

@Component({
    selector: 'app-admin-login',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './admin-login.html',
    styleUrl: './admin-login.scss'
})
export class AdminLogin {
    private readonly api = inject(PortfolioApiService);
    private readonly router = inject(Router);
    private readonly destroyRef = inject(DestroyRef);

    protected readonly loading = signal(false);
    protected readonly errorMessage = signal('');
    protected username = 'admin';
    protected password = '';

    constructor() {
        this.api
            .getSession()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((session) => {
                if (session.authenticated) {
                    void this.router.navigateByUrl('/admin');
                }
            });
    }

    protected submit(): void {
        if (!this.username.trim() || !this.password.trim()) {
            this.errorMessage.set('Enter your username and password first.');
            return;
        }

        this.loading.set(true);
        this.errorMessage.set('');

        this.api
            .login({ username: this.username.trim(), password: this.password })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.loading.set(false);
                    void this.router.navigateByUrl('/admin');
                },
                error: (error) => {
                    this.loading.set(false);
                    this.errorMessage.set(error?.error?.message ?? 'Unable to sign in right now.');
                }
            });
    }
}
