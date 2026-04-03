import { CommonModule, DOCUMENT } from '@angular/common';
import { Component, DestroyRef, computed, effect, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs/operators';
import { PortfolioApiService } from '../../portfolio/portfolio-api.service';
import { PortfolioData, createDefaultPortfolio } from '../../portfolio/portfolio.model';

type NavSection = 'hero' | 'about' | 'services' | 'testimonials' | 'skills' | 'languages' | 'projects' | 'contact';

@Component({
    selector: 'app-landing',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
    templateUrl: './landing.html',
    styleUrl: './landing.scss'
})
export class Landing implements OnInit, OnDestroy {
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    private readonly document = inject(DOCUMENT);
    private readonly destroyRef = inject(DestroyRef);
    private readonly api = inject(PortfolioApiService);

    protected readonly loading = signal(true);
    protected readonly isDarkMode = signal(true);
    protected readonly submitted = signal(false);
    protected readonly submitting = signal(false);
    protected readonly submitMessage = signal('');
    protected readonly typingText = signal("Hi, I'm Ricky...");
    protected readonly currentYear = new Date().getFullYear();
    protected readonly portfolio = signal<PortfolioData>(createDefaultPortfolio());
    protected readonly footerText = computed(() => this.portfolio().footer.text.replace('{{year}}', String(this.currentYear)));

    protected readonly navItems: { label: string; route: string; section: NavSection }[] = [
        { label: 'Home', route: '/portfolio', section: 'hero' },
        { label: 'About', route: '/portfolio/about', section: 'about' },
        { label: 'Skills', route: '/portfolio/skills', section: 'skills' },
        { label: 'Projects', route: '/portfolio/work', section: 'projects' },
        { label: 'Contact', route: '/portfolio/contact', section: 'contact' }
    ];

    protected readonly particles = Array.from({ length: 18 }, (_, index) => ({
        id: index,
        size: 4 + ((index * 7) % 10),
        left: `${(index * 13) % 100}%`,
        top: `${(index * 17) % 100}%`,
        duration: `${10 + (index % 7) * 2}s`,
        delay: `${(index % 5) * 0.8}s`
    }));

    protected contact = {
        name: '',
        email: '',
        message: ''
    };

    private typingWordIndex = 0;
    private typingCharIndex = 0;
    private isDeleting = false;
    private typingTimer: ReturnType<typeof setTimeout> | null = null;
    private loadingTimer: ReturnType<typeof setTimeout> | null = null;

    constructor() {
        effect(() => {
            this.document.body.classList.toggle('portfolio-light-theme', !this.isDarkMode());
        });
    }

    ngOnInit(): void {
        this.loadingTimer = setTimeout(() => this.loading.set(false), 800);
        this.loadPortfolio();
        this.startTypingLoop();

        this.router.events
            .pipe(
                filter((event): event is NavigationEnd => event instanceof NavigationEnd),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(() => this.syncSectionFromRoute());

        queueMicrotask(() => this.syncSectionFromRoute());
    }

    ngOnDestroy(): void {
        if (this.typingTimer) {
            clearTimeout(this.typingTimer);
        }

        if (this.loadingTimer) {
            clearTimeout(this.loadingTimer);
        }

        this.document.body.classList.remove('portfolio-light-theme');
    }

    protected navigateTo(section: NavSection, route: string, event?: Event): void {
        event?.preventDefault();

        if (this.router.url.split('?')[0] === route) {
            this.scrollToSection(section);
            return;
        }

        void this.router.navigateByUrl(route);
    }

    protected toggleTheme(): void {
        this.isDarkMode.update((value) => !value);
    }

    protected submitContact(): void {
        const payload = {
            name: this.contact.name.trim(),
            email: this.contact.email.trim(),
            message: this.contact.message.trim()
        };

        if (!payload.name || !payload.email || !payload.message) {
            this.submitMessage.set('Please complete your name, email, and message.');
            this.submitted.set(true);
            return;
        }

        this.submitting.set(true);
        this.submitMessage.set('');

        this.api
            .sendContact(payload)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.submitting.set(false);
                    this.submitted.set(true);
                    this.submitMessage.set(this.portfolio().contact.formSuccessMessage);
                    this.contact = { name: '', email: '', message: '' };
                    setTimeout(() => this.submitted.set(false), 3200);
                },
                error: (error) => {
                    this.submitting.set(false);
                    this.submitted.set(true);
                    this.submitMessage.set(error?.error?.message ?? 'Unable to send your message right now.');
                }
            });
    }

    protected resolveMedia(path: string): string {
        return this.api.resolveMediaUrl(path);
    }

    private loadPortfolio(): void {
        this.api
            .getPortfolio()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (portfolio) => {
                    this.portfolio.set(portfolio);
                    this.resetTypingLoop();
                }
            });
    }

    private resetTypingLoop(): void {
        this.typingWordIndex = 0;
        this.typingCharIndex = 0;
        this.isDeleting = false;
        this.typingText.set(this.typingWords()[0] ?? '');
    }

    private typingWords(): string[] {
        const words = this.portfolio().hero.typingWords.filter(Boolean);
        return words.length ? words : ["Hi, I'm Ricky...", 'Web Designer...', 'App Developer...'];
    }

    private syncSectionFromRoute(): void {
        const routeSection = (this.route.snapshot.data['section'] as NavSection | undefined) ?? this.sectionFromUrl();
        setTimeout(() => this.scrollToSection(routeSection, false), 80);
    }

    private sectionFromUrl(): NavSection {
        const path = this.router.url.split('?')[0];

        if (path.endsWith('/about')) {
            return 'about';
        }

        if (path.endsWith('/services')) {
            return 'services';
        }

        if (path.endsWith('/testimonials')) {
            return 'testimonials';
        }

        if (path.endsWith('/skills')) {
            return 'skills';
        }

        if (path.endsWith('/languages')) {
            return 'languages';
        }

        if (path.endsWith('/work')) {
            return 'projects';
        }

        if (path.endsWith('/projects')) {
            return 'projects';
        }

        if (path.endsWith('/contact')) {
            return 'contact';
        }

        return 'hero';
    }

    private scrollToSection(section: NavSection, smooth = true): void {
        const sectionMap: Record<NavSection, string> = {
            hero: 'hero',
            about: 'about',
            services: 'services',
            testimonials: 'testimonials',
            skills: 'skills',
            languages: 'languages',
            projects: 'projects',
            contact: 'contact'
        };

        const target = this.document.getElementById(sectionMap[section]);
        if (!target) {
            return;
        }

        target.scrollIntoView({
            behavior: smooth ? 'smooth' : 'auto',
            block: 'start'
        });
    }

    private startTypingLoop(): void {
        const words = this.typingWords();
        const currentWord = words[this.typingWordIndex] ?? words[0] ?? '';

        if (this.isDeleting) {
            this.typingCharIndex -= 1;
        } else {
            this.typingCharIndex += 1;
        }

        this.typingText.set(currentWord.slice(0, Math.max(0, this.typingCharIndex)));

        let nextDelay = this.isDeleting ? 45 : 95;

        if (!this.isDeleting && this.typingCharIndex >= currentWord.length) {
            nextDelay = 1300;
            this.isDeleting = true;
        } else if (this.isDeleting && this.typingCharIndex <= 0) {
            this.isDeleting = false;
            this.typingWordIndex = (this.typingWordIndex + 1) % words.length;
            nextDelay = 250;
        }

        this.typingTimer = setTimeout(() => this.startTypingLoop(), nextDelay);
    }
}
