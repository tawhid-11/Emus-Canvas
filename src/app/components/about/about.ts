import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Profile } from '../../app';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './about.html',
  styleUrl: './about.css'
})
export class AboutComponent {
  readonly profile = input.required<Profile>();
  readonly activeMediums = input<string[]>([]);
  readonly isLoggedIn = input<boolean>(false);
  
  readonly profileUpdated = output<Profile>();
  readonly avatarUpdated = output<string>();

  // Inline Modal State
  readonly isEditModalOpen = signal<boolean>(false);
  readonly editName = signal<string>('');
  readonly editPassion = signal<string>('');
  readonly editBio = signal<string>('');
  readonly editAvatarBase64 = signal<string>('');

  openEditModal() {
    const prof = this.profile();
    this.editName.set(prof.name);
    this.editPassion.set(prof.passion);
    this.editBio.set(prof.bio);
    this.editAvatarBase64.set(prof.avatar || '');
    this.isEditModalOpen.set(true);
  }

  closeEditModal() {
    this.isEditModalOpen.set(false);
  }

  handleAvatarUpload(event: Event) {
    const element = event.target as HTMLInputElement;
    const fileList: FileList | null = element.files;
    
    if (fileList && fileList.length > 0) {
      const file = fileList[0];
      
      if (file.size > 3.5 * 1024 * 1024) {
        alert('Profile image size is too large (max 3.5MB).');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result as string;
        this.avatarUpdated.emit(base64String);
        if (this.isEditModalOpen()) {
          this.editAvatarBase64.set(base64String);
        }
      };
      reader.readAsDataURL(file);
    }
  }

  saveProfile() {
    if (!this.editName().trim()) {
      alert('Name cannot be empty.');
      return;
    }

    const updatedProfile: Profile = {
      name: this.editName().trim(),
      passion: this.editPassion().trim() || 'Visual Artist',
      bio: this.editBio().trim() || 'No biography written yet.',
      avatar: this.editAvatarBase64() || this.profile().avatar
    };

    this.profileUpdated.emit(updatedProfile);
    this.closeEditModal();
  }
}
