import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-consent-checkboxes',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="legal-consent">
      <label class="consent-row">
        <input type="checkbox" [checked]="termsAccepted()" (change)="termsAcceptedChange.emit($any($event.target).checked)">
        <span>Acepto los <a routerLink="/terminos" target="_blank">Términos y Condiciones</a></span>
      </label>
      <label class="consent-row">
        <input type="checkbox" [checked]="privacyAccepted()" (change)="privacyAcceptedChange.emit($any($event.target).checked)">
        <span>Acepto la <a routerLink="/privacidad" target="_blank">Política de Privacidad</a></span>
      </label>
    </div>
  `,
  styles: [`
    .legal-consent{display:flex;flex-direction:column;gap:8px;margin:12px 0;font-size:.9rem}
    .consent-row{display:flex;gap:8px;align-items:flex-start;color:var(--cafe-oscuro,#3b2a1d)}
    .consent-row input{margin-top:3px;accent-color:var(--terracota,#d0702b)}
    .consent-row a{color:var(--terracota,#d0702b);font-weight:600;text-decoration:underline}
  `]
})
export class ConsentCheckboxes {
  termsAccepted = input(false);
  privacyAccepted = input(false);
  termsAcceptedChange = output<boolean>();
  privacyAcceptedChange = output<boolean>();
}
