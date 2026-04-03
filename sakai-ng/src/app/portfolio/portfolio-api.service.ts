import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminSession, ContactMessage, PortfolioData } from './portfolio.model';

@Injectable({ providedIn: 'root' })
export class PortfolioApiService {
    private readonly http = inject(HttpClient);
    private readonly backendOrigin = 'http://127.0.0.1:8000';
    private readonly apiBase = `${this.backendOrigin}/api`;

    getPortfolio(): Observable<PortfolioData> {
        return this.http.get<PortfolioData>(`${this.apiBase}/portfolio`);
    }

    sendContact(payload: { name: string; email: string; message: string }): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(`${this.apiBase}/contact`, payload);
    }

    login(payload: { username: string; password: string }): Observable<{ message: string; user: { id: number; username: string } }> {
        return this.http.post<{ message: string; user: { id: number; username: string } }>(`${this.apiBase}/admin/login`, payload, {
            withCredentials: true
        });
    }

    logout(): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(`${this.apiBase}/admin/logout`, {}, { withCredentials: true });
    }

    getSession(): Observable<AdminSession> {
        return this.http.get<AdminSession>(`${this.apiBase}/admin/session`, { withCredentials: true });
    }

    getAdminPortfolio(): Observable<PortfolioData> {
        return this.http.get<PortfolioData>(`${this.apiBase}/admin/portfolio`, { withCredentials: true });
    }

    savePortfolio(payload: PortfolioData): Observable<{ message: string }> {
        return this.http.put<{ message: string }>(`${this.apiBase}/admin/portfolio`, payload, { withCredentials: true });
    }

    getMessages(): Observable<ContactMessage[]> {
        return this.http.get<ContactMessage[]>(`${this.apiBase}/admin/messages`, { withCredentials: true });
    }

    deleteMessage(id: number): Observable<{ message: string }> {
        return this.http.delete<{ message: string }>(`${this.apiBase}/admin/messages/${id}`, { withCredentials: true });
    }

    uploadImage(file: File): Observable<{ message: string; path: string; url: string }> {
        const formData = new FormData();
        formData.append('file', file);

        return this.http.post<{ message: string; path: string; url: string }>(`${this.apiBase}/admin/upload`, formData, {
            withCredentials: true
        });
    }

    resolveMediaUrl(path: string): string {
        if (!path) {
            return path;
        }

        if (path.startsWith('http://') || path.startsWith('https://')) {
            return path;
        }

        if (path.startsWith('/uploads/')) {
            return `${this.backendOrigin}${path}`;
        }

        return path;
    }
}
