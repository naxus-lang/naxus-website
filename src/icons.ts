import { Component, Input } from '@angular/core';

const icons: Record<string, string> = {
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  right: 'm9 6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  external: 'M5 19 19 5M6 5h13v13',
  close: 'M6 6l12 12M6 18 18 6',
  terminal: 'm4 5 7 7-7 7m9 0h7',
  check: 'm4 12 5 5L20 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  copy: 'M8 8h12v13H8zM16 5V3H4v13h1',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-5 5-5 15 0 20 5-5 5-15 0-20',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  moon: 'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
  code: 'm7 6-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
  layers: 'm12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5',
  server: 'M3 3h18v7H3zM3 14h18v7H3zM7 6.5h1M7 17.5h1',
  boxes: 'M2 3h8v7H2zm12 11h8v7h-8zM7 10v8h7M12 6h6v8',
  bolt: 'M13 2 4 14h7l-1 8 10-13h-8z',
  test: 'M8 2h8M10 2v7L4 19q-1 3 2 3h12q3 0 2-3L14 9V2M8 13h8',
  github:
    'M12 .8a11.5 11.5 0 0 0-3.64 22.4c.58.11.79-.25.79-.56v-2.2c-3.21.7-3.89-1.35-3.89-1.35-.52-1.33-1.27-1.68-1.27-1.68-1.04-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.69 1.25 3.35.95.1-.74.4-1.25.73-1.54-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.51-1.46.12-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.64 1.59.24 2.76.12 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.7.42.36.79 1.06.79 2.14v3.19c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .8Z',
};
@Component({
  selector: 'nx-icon',
  template: `<svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    [attr.fill]="name === 'github' ? 'currentColor' : 'none'"
    stroke-linecap="round"
    stroke-linejoin="round"
    [attr.stroke]="name === 'github' ? 'none' : 'currentColor'"
    stroke-width="1.75"
  >
    <path [attr.d]="icons[name]" />
  </svg>`,
})
export class Icon {
  @Input({ required: true }) name!: string;
  readonly icons = icons;
}
