import { Component, input } from '@angular/core';

@Component({
  selector: 'app-hero',
  standalone: true,
  templateUrl: './hero.html',
  styleUrl: './hero.css'
})
export class HeroComponent {
  readonly totalCount = input<number>(0);
  readonly mediumsCount = input<number>(0);
}
