import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'cta-contact',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="text-center py-16">
      <h2 class="text-4xl font-bold mb-4">Let’s Work Together</h2>
      <p class="text-muted-color mb-6">
        I’m open for freelance work and collaborations.
      </p>

      <button pButton label="Contact Me"></button>
    </div>
  `
})
export class CtaContactComponent {}