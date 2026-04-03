import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { PortfolioApiService } from './portfolio-api.service';

export const adminAuthGuard: CanActivateFn = () => {
    const api = inject(PortfolioApiService);
    const router = inject(Router);

    return api.getSession().pipe(
        map((session) => (session.authenticated ? true : router.createUrlTree(['/admin/login']))),
        catchError(() => of(router.createUrlTree(['/admin/login'])))
    );
};
