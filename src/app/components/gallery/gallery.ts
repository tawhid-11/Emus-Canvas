import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Artwork } from '../../app';

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './gallery.html',
  styleUrl: './gallery.css'
})
export class GalleryComponent {
  readonly artworks = input.required<Artwork[]>();
  readonly activeFilter = input<string>('All');
  readonly isLoggedIn = input<boolean>(false);

  readonly filterChanged = output<string>();
  readonly artworkSelected = output<Artwork>();
  readonly uploadTriggered = output<void>();

  onSetFilter(filter: string) {
    this.filterChanged.emit(filter);
  }

  onSelectArtwork(artwork: Artwork) {
    this.artworkSelected.emit(artwork);
  }

  onTriggerUpload() {
    this.uploadTriggered.emit();
  }
}
