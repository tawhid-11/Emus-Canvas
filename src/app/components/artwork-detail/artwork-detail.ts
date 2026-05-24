import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Artwork } from '../../app';

@Component({
  selector: 'app-artwork-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './artwork-detail.html',
  styleUrl: './artwork-detail.css'
})
export class ArtworkDetailComponent {
  readonly artwork = input.required<Artwork>();
  readonly isLoggedIn = input<boolean>(false);
  
  readonly close = output<void>();
  readonly delete = output<string>();
  readonly edit = output<Artwork>();

  onClose() {
    this.close.emit();
  }

  onDelete() {
    this.delete.emit(this.artwork().id);
  }

  onEdit() {
    this.edit.emit(this.artwork());
  }
}
