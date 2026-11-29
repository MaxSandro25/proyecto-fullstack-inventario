import { Component, Input } from '@angular/core';

/** Logotipo propio de NEXUS: una "N" construida con nodos conectados. */
@Component({
  selector: 'app-logo',
  template: `
    <svg [attr.width]="size" [attr.height]="size" viewBox="0 0 40 40" fill="none" role="img" aria-label="NEXUS">
      <rect width="40" height="40" rx="11" fill="#2563eb"/>
      <path d="M12 29V11l16 18V11" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="12" cy="29" r="2.8" fill="#fff"/>
      <circle cx="12" cy="11" r="2.8" fill="#fff"/>
      <circle cx="28" cy="29" r="2.8" fill="#fff"/>
      <circle cx="28" cy="11" r="2.8" fill="#bfdbfe"/>
    </svg>
  `,
  styles: [':host{display:inline-flex;line-height:0}']
})
export class LogoComponent {
  @Input() size = 36;
}
