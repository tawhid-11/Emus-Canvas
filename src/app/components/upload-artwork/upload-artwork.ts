import { Component, signal, output, input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Artwork } from '../../app';

export interface NewArtworkData {
  title: string;
  description: string;
  category: string;
  mediums: string[];
  dimensions: string;
  completionDate: string;
  image: string;
}

@Component({
  selector: 'app-upload-artwork',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './upload-artwork.html',
  styleUrl: './upload-artwork.css'
})
export class UploadArtworkComponent implements OnInit {
  readonly artworkToEdit = input<Artwork | null>(null);

  readonly close = output<void>();
  readonly addArtwork = output<NewArtworkData>();
  readonly updateArtwork = output<Artwork>();

  // Form Field Signals
  readonly newTitle = signal<string>('');
  readonly newDescription = signal<string>('');
  readonly newCategory = signal<string>('cardboard');
  readonly newMediumsString = signal<string>('');
  readonly newDimensions = signal<string>('');
  readonly newCompletionDate = signal<string>('');
  readonly newImageBase64 = signal<string>('');
  readonly uploadError = signal<string>('');

  ngOnInit() {
    const art = this.artworkToEdit();
    if (art) {
      this.newTitle.set(art.title);
      this.newDescription.set(art.description);
      this.newCategory.set(art.category);
      this.newMediumsString.set(art.mediums.join(', '));
      this.newDimensions.set(art.dimensions);
      this.newCompletionDate.set(art.completionDate);
      this.newImageBase64.set(art.image);
    }
  }

  onClose() {
    this.close.emit();
  }

  handleImageUpload(event: Event) {
    const element = event.target as HTMLInputElement;
    const fileList: FileList | null = element.files;
    
    if (fileList && fileList.length > 0) {
      const file = fileList[0];
      
      if (file.size > 3.5 * 1024 * 1024) {
        this.uploadError.set('Image size is too large (max 3.5MB). Please use a compressed file.');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result as string;
        this.newImageBase64.set(base64String);
        this.uploadError.set('');
      };
      reader.onerror = () => {
        this.uploadError.set('Error reading image file.');
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    if (!this.newTitle().trim()) {
      this.uploadError.set('Please enter an artwork title.');
      return;
    }
    if (!this.newImageBase64()) {
      this.uploadError.set('Please select/upload an artwork image.');
      return;
    }

    const mediumsArr = this.newMediumsString()
      ? this.newMediumsString().split(',').map(m => m.trim()).filter(m => m.length > 0)
      : ['Cardboard', 'Mixed Media'];

    const art = this.artworkToEdit();
    if (art) {
      const updatedArt: Artwork = {
        id: art.id,
        title: this.newTitle().trim(),
        description: this.newDescription().trim() || 'No description provided.',
        category: this.newCategory(),
        mediums: mediumsArr,
        dimensions: this.newDimensions().trim() || 'Custom Size',
        completionDate: this.newCompletionDate() || new Date().toISOString().substring(0, 7),
        image: this.newImageBase64()
      };
      this.updateArtwork.emit(updatedArt);
    } else {
      const newArtData: NewArtworkData = {
        title: this.newTitle().trim(),
        description: this.newDescription().trim() || 'No description provided.',
        category: this.newCategory(),
        mediums: mediumsArr,
        dimensions: this.newDimensions().trim() || 'Custom Size',
        completionDate: this.newCompletionDate() || new Date().toISOString().substring(0, 7),
        image: this.newImageBase64()
      };
      this.addArtwork.emit(newArtData);
    }
  }
}
