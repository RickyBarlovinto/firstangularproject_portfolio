import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PortfolioApiService } from '../../portfolio/portfolio-api.service';
import { ContactMessage, LanguageItem, PortfolioData, ProjectItem, clonePortfolio, createDefaultPortfolio } from '../../portfolio/portfolio.model';

@Component({
    selector: 'app-admin-panel',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './admin-panel.html',
    styleUrl: './admin-panel.scss'
})
export class AdminPanel {
    private readonly api = inject(PortfolioApiService);
    private readonly router = inject(Router);
    private readonly destroyRef = inject(DestroyRef);
    private readonly cdr = inject(ChangeDetectorRef);

    protected portfolio: PortfolioData = createDefaultPortfolio();
    protected messages: ContactMessage[] = [];
    protected loading = true;
    protected saving = false;
    protected saveMessage = '';
    protected errorMessage = '';
    protected uploadMessage = '';
    protected uploadingTarget = '';
    protected heroTypingWordsText = '';
    protected aboutJourneyText = '';
    protected sectionOpen: Record<string, boolean> = {
        hero: true,
        stats: false,
        social: false,
        about: false,
        experiences: false,
        hobbies: false,
        services: false,
        skills: false,
        languages: false,
        testimonials: false,
        projects: false,
        contact: false,
        messages: false
    };

    constructor() {
        forkJoin({
            portfolio: this.api.getAdminPortfolio(),
            messages: this.api.getMessages()
        })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: ({ portfolio, messages }) => {
                    this.portfolio = clonePortfolio(portfolio);
                    this.messages = messages;
                    this.hydrateTextFields();
                    this.loading = false;
                    this.cdr.markForCheck();
                },
                error: () => {
                    this.loading = false;
                    this.errorMessage = 'Unable to load the admin data. Please sign in again.';
                    this.cdr.markForCheck();
                }
            });
    }

    protected toggleSection(key: string): void {
        this.sectionOpen[key] = !this.sectionOpen[key];
    }

    protected savePortfolio(): void {
        this.saving = true;
        this.errorMessage = '';
        this.saveMessage = '';
        this.syncTextFieldsIntoPortfolio();

        this.api
            .savePortfolio(this.portfolio)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (response) => {
                    this.saving = false;
                    this.saveMessage = response.message;
                    this.cdr.markForCheck();
                },
                error: (error) => {
                    this.saving = false;
                    this.errorMessage = error?.error?.message ?? 'Unable to save the portfolio right now.';
                    this.cdr.markForCheck();
                }
            });
    }

    protected logout(): void {
        this.api
            .logout()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                void this.router.navigateByUrl('/admin/login');
            });
    }

    protected addStat(): void {
        this.portfolio.stats = [...this.portfolio.stats, { id: this.nextId(this.portfolio.stats), value: '', label: '' }];
    }

    protected removeStat(id: number): void {
        this.portfolio.stats = this.removeById(this.portfolio.stats, id);
    }

    protected addSocialLink(): void {
        this.portfolio.socialLinks = [
            ...this.portfolio.socialLinks,
            { id: this.nextId(this.portfolio.socialLinks), icon: 'pi pi-link', label: '', href: '' }
        ];
    }

    protected removeSocialLink(id: number): void {
        this.portfolio.socialLinks = this.removeById(this.portfolio.socialLinks, id);
    }

    protected addExperience(): void {
        this.portfolio.experiences = [...this.portfolio.experiences, { id: this.nextId(this.portfolio.experiences), title: '', detail: '' }];
    }

    protected removeExperience(id: number): void {
        this.portfolio.experiences = this.removeById(this.portfolio.experiences, id);
    }

    protected addHobby(): void {
        this.portfolio.hobbies = [...this.portfolio.hobbies, { id: this.nextId(this.portfolio.hobbies), title: '', icon: 'pi pi-star' }];
    }

    protected removeHobby(id: number): void {
        this.portfolio.hobbies = this.removeById(this.portfolio.hobbies, id);
    }

    protected addService(): void {
        this.portfolio.services.items = [...this.portfolio.services.items, { id: this.nextId(this.portfolio.services.items), title: '', description: '' }];
    }

    protected removeService(id: number): void {
        this.portfolio.services.items = this.removeById(this.portfolio.services.items, id);
    }

    protected addSkill(): void {
        this.portfolio.skills.items = [...this.portfolio.skills.items, { id: this.nextId(this.portfolio.skills.items), title: '', level: 80, description: '' }];
    }

    protected removeSkill(id: number): void {
        this.portfolio.skills.items = this.removeById(this.portfolio.skills.items, id);
    }

    protected addLanguage(): void {
        this.portfolio.languages.items = [...this.portfolio.languages.items, { id: this.nextId(this.portfolio.languages.items), title: '', logo: '', description: '' }];
    }

    protected removeLanguage(id: number): void {
        this.portfolio.languages.items = this.removeById(this.portfolio.languages.items, id);
    }

    protected addTestimonial(): void {
        this.portfolio.testimonials.items = [...this.portfolio.testimonials.items, { id: this.nextId(this.portfolio.testimonials.items), name: '', role: '', quote: '' }];
    }

    protected removeTestimonial(id: number): void {
        this.portfolio.testimonials.items = this.removeById(this.portfolio.testimonials.items, id);
    }

    protected addProject(): void {
        this.portfolio.projects.items = [...this.portfolio.projects.items, { id: this.nextId(this.portfolio.projects.items), title: '', category: '', summary: '', tech: [], image: '', github: '' }];
    }

    protected removeProject(id: number): void {
        this.portfolio.projects.items = this.removeById(this.portfolio.projects.items, id);
    }

    protected projectTechText(project: ProjectItem): string {
        return project.tech.join(', ');
    }

    protected updateProjectTech(project: ProjectItem, value: string): void {
        project.tech = value.split(',').map((item) => item.trim()).filter(Boolean);
    }

    protected addContactMethod(): void {
        this.portfolio.contact.methods = [...this.portfolio.contact.methods, { id: this.nextId(this.portfolio.contact.methods), label: '', value: '', href: '' }];
    }

    protected removeContactMethod(id: number): void {
        this.portfolio.contact.methods = this.removeById(this.portfolio.contact.methods, id);
    }

    protected deleteMessage(id: number): void {
        this.api
            .deleteMessage(id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.messages = this.messages.filter((message) => message.id !== id);
                this.cdr.markForCheck();
            });
    }

    protected uploadHeroImage(event: Event): void {
        this.uploadSingleImage(event, 'hero image', (path) => {
            this.portfolio.hero.profileImage = path;
        });
    }

    protected uploadGithubHighlightImage(event: Event): void {
        this.uploadSingleImage(event, 'github highlight image', (path) => {
            this.portfolio.projects.githubHighlight.image = path;
        });
    }

    protected uploadLanguageLogo(event: Event, language: LanguageItem): void {
        this.uploadSingleImage(event, `logo for ${language.title || 'language'}`, (path) => {
            language.logo = path;
        });
    }

    protected uploadProjectImage(event: Event, project: ProjectItem): void {
        this.uploadSingleImage(event, `project image for ${project.title || 'project'}`, (path) => {
            project.image = path;
        });
    }

    protected resolveMedia(path: string): string {
        return this.api.resolveMediaUrl(path);
    }

    protected footerPreview(): string {
        return this.portfolio.footer.text.replace('{{year}}', String(new Date().getFullYear()));
    }

    private hydrateTextFields(): void {
        this.heroTypingWordsText = this.portfolio.hero.typingWords.join('\n');
        this.aboutJourneyText = this.portfolio.about.journey.join('\n');
    }

    private syncTextFieldsIntoPortfolio(): void {
        this.portfolio.hero.typingWords = this.heroTypingWordsText.split('\n').map((item) => item.trim()).filter(Boolean);
        this.portfolio.about.journey = this.aboutJourneyText.split('\n').map((item) => item.trim()).filter(Boolean);
    }

    private uploadSingleImage(event: Event, targetLabel: string, onSuccess: (path: string) => void): void {
        const input = event.target as HTMLInputElement | null;
        const file = input?.files?.[0];
        if (!file) {
            return;
        }

        this.uploadingTarget = targetLabel;
        this.uploadMessage = '';

        this.api
            .uploadImage(file)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (response) => {
                    this.uploadingTarget = '';
                    this.uploadMessage = `${targetLabel} uploaded successfully.`;
                    onSuccess(response.path);
                    if (input) {
                        input.value = '';
                    }
                    this.cdr.markForCheck();
                },
                error: (error) => {
                    this.uploadingTarget = '';
                    this.errorMessage = error?.error?.message ?? 'Image upload failed.';
                    this.cdr.markForCheck();
                }
            });
    }

    private nextId<T extends { id: number }>(items: T[]): number {
        return items.length ? Math.max(...items.map((item) => item.id)) + 1 : 1;
    }

    private removeById<T extends { id: number }>(items: T[], id: number): T[] {
        return items.filter((item) => item.id !== id);
    }
}
