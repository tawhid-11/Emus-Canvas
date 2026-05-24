import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from './components/navbar/navbar';
import { HeroComponent } from './components/hero/hero';
import { AboutComponent } from './components/about/about';
import { GalleryComponent } from './components/gallery/gallery';
import { ArtworkDetailComponent } from './components/artwork-detail/artwork-detail';
import { UploadArtworkComponent, NewArtworkData } from './components/upload-artwork/upload-artwork';

export interface Artwork {
  id: string;
  title: string;
  description: string;
  category: string; // 'cardboard' | 'painting' | 'sketch' | 'mixed'
  mediums: string[]; // Materials used, e.g. ["Recycled Cardboard", "Acrylic Paint", "Gold Leaf"]
  dimensions: string; // e.g. "12x18 inches"
  completionDate: string; // e.g. "2026-04"
  image: string; // Base64 data URL
}

export interface Profile {
  name: string;
  passion: string;
  bio: string;
  avatar: string; // Base64 data URL
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NavbarComponent,
    HeroComponent,
    AboutComponent,
    GalleryComponent,
    ArtworkDetailComponent,
    UploadArtworkComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  // Theme & Layout Signals
  readonly isDarkMode = signal<boolean>(false);
  readonly activeFilter = signal<string>('All');
  readonly isUploadModalOpen = signal<boolean>(false);
  readonly selectedArtwork = signal<Artwork | null>(null);
  readonly artworkToEdit = signal<Artwork | null>(null);

  // Auth Signals
  readonly isLoggedIn = signal<boolean>(false);
  readonly isLoginModalOpen = signal<boolean>(false);
  readonly loginPassword = signal<string>('');
  readonly loginError = signal<string>('');

  // Data Signals
  readonly artworks = signal<Artwork[]>([]);
  readonly profile = signal<Profile>({
    name: 'Emu',
    passion: 'Cardboard Relief & Textured Acrylic Painting',
    bio: 'I am a passionate artist exploring the organic, raw aesthetic of recycled cardboard. By carving corrugated layers and merging them with vibrant acrylic colors and gold-leaf highlights, I breathe three-dimensional life into discarded canvases.',
    avatar: '' // Will default to a beautiful CSS gradient if empty
  });

  // Computed Stats
  readonly filteredArtworks = computed(() => {
    const list = this.artworks();
    const filter = this.activeFilter();
    if (filter === 'All') return list;
    return list.filter(art => art.category.toLowerCase() === filter.toLowerCase());
  });

  readonly totalArtworksCount = computed(() => this.artworks().length);
  
  readonly activeMediumsList = computed(() => {
    const allMediums = this.artworks().flatMap(art => art.mediums);
    const unique = Array.from(new Set(allMediums.map(m => m.trim())));
    return unique.slice(0, 8); // top 8 unique materials
    });

  ngOnInit() {
    // Initialize Authentication from sessionStorage
    const savedAuth = sessionStorage.getItem('emu-canvas-auth');
    if (savedAuth === 'true') {
      this.isLoggedIn.set(true);
    }

    // 1. Initialize Theme from localStorage
    const savedTheme = localStorage.getItem('emu-canvas-theme');
    if (savedTheme === 'dark' || (!savedTheme && typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      this.isDarkMode.set(true);
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      this.isDarkMode.set(false);
      document.documentElement.removeAttribute('data-theme');
    }

    // 2. Initialize Profile from localStorage
    const savedProfile = localStorage.getItem('emu-canvas-profile');
    if (savedProfile) {
      try {
        this.profile.set(JSON.parse(savedProfile));
      } catch (e) {
        console.error('Failed to parse saved profile:', e);
      }
    }

    // 3. Initialize Artworks from localStorage
    const savedArt = localStorage.getItem('emu-canvas-artworks');
    if (savedArt) {
      try {
        this.artworks.set(JSON.parse(savedArt));
      } catch (e) {
        console.error('Failed to parse saved artworks:', e);
      }
    }

    // 4. Pre-populate with beautiful, detailed default artwork drawings if empty
    if (this.artworks().length === 0) {
      this.loadDefaultMockArtworks();
    }
  }

  // Toggle Theme
  toggleTheme() {
    const current = this.isDarkMode();
    this.isDarkMode.set(!current);
    if (!current) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('emu-canvas-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('emu-canvas-theme', 'light');
    }
  }

  // Set Gallery Filter
  setFilter(filter: string) {
    this.activeFilter.set(filter);
  }

  // Lightbox Modal Controls
  selectArtwork(artwork: Artwork | null) {
    this.selectedArtwork.set(artwork);
  }

  // Upload Modal Controls
  openUploadModal() {
    this.isUploadModalOpen.set(true);
  }

  closeUploadModal() {
    this.isUploadModalOpen.set(false);
    this.artworkToEdit.set(null);
  }

  // Add a new artwork (emitted by UploadArtworkComponent)
  onAddArtwork(newArtData: NewArtworkData) {
    const newArt: Artwork = {
      id: 'art-' + Date.now(),
      ...newArtData
    };

    const updatedList = [newArt, ...this.artworks()];
    this.artworks.set(updatedList);
    localStorage.setItem('emu-canvas-artworks', JSON.stringify(updatedList));

    this.closeUploadModal();
  }

  // Edit an artwork
  editArtwork(art: Artwork) {
    this.artworkToEdit.set(art);
    this.isUploadModalOpen.set(true);
  }

  // Update an existing artwork (emitted by UploadArtworkComponent)
  onUpdateArtwork(updatedArt: Artwork) {
    const updatedList = this.artworks().map(art => art.id === updatedArt.id ? updatedArt : art);
    this.artworks.set(updatedList);
    localStorage.setItem('emu-canvas-artworks', JSON.stringify(updatedList));

    // If the edited artwork was active in the detail lightbox, update it there too
    if (this.selectedArtwork()?.id === updatedArt.id) {
      this.selectedArtwork.set(updatedArt);
    }

    this.closeUploadModal();
  }

  // Delete an artwork
  deleteArtwork(id: string) {
    if (confirm('Are you sure you want to delete this artwork from your portfolio?')) {
      const updatedList = this.artworks().filter(art => art.id !== id);
      this.artworks.set(updatedList);
      localStorage.setItem('emu-canvas-artworks', JSON.stringify(updatedList));
      this.selectedArtwork.set(null);
    }
  }

  // Save profile changes (emitted by AboutComponent)
  onProfileUpdated(updatedProfile: Profile) {
    this.profile.set(updatedProfile);
    localStorage.setItem('emu-canvas-profile', JSON.stringify(updatedProfile));
  }

  onAvatarUpdated(avatarBase64: string) {
    const current = this.profile();
    const updatedProfile: Profile = {
      ...current,
      avatar: avatarBase64
    };
    this.profile.set(updatedProfile);
    localStorage.setItem('emu-canvas-profile', JSON.stringify(updatedProfile));
  }

  // Reset/Delete all local uploads to start clean
  resetAllPortfolio() {
    if (confirm('Warning: This will clear all your custom uploaded artworks and reset to default gallery pieces! Do you want to proceed?')) {
      localStorage.removeItem('emu-canvas-artworks');
      this.loadDefaultMockArtworks();
    }
  }

  // Auth Operations
  openLoginModal() {
    this.loginPassword.set('');
    this.loginError.set('');
    this.isLoginModalOpen.set(true);
  }

  closeLoginModal() {
    this.isLoginModalOpen.set(false);
    this.loginPassword.set('');
    this.loginError.set('');
  }

  onLoginSubmit() {
    if (this.loginPassword() === 'emuart2026') {
      this.isLoggedIn.set(true);
      sessionStorage.setItem('emu-canvas-auth', 'true');
      this.closeLoginModal();
    } else {
      this.loginError.set('Incorrect password. Please try again.');
    }
  }

  logout() {
    if (confirm('Are you sure you want to logout?')) {
      this.isLoggedIn.set(false);
      sessionStorage.removeItem('emu-canvas-auth');
    }
  }

  // Generate 3 elegant initial default cardboards so the portfolio is gorgeous right away
  private loadDefaultMockArtworks() {
    const mock1: Artwork = {
      id: 'mock-1',
      title: 'Whispering Woods (Cardboard Relief)',
      description: 'A multi-layered three-dimensional cardboard relief sculpture representing a mysterious dense forest. Built by slicing recycled cardboard layers, peeling back the paper backing to expose the underlying corrugated wavy lines, and highlighting the organic contours with warm amber and copper metallic acrylic paint.',
      category: 'cardboard',
      mediums: ['Corrugated Cardboard', 'Amber Acrylic Paint', 'Metallic Copper Paste', 'Wood Varnish'],
      dimensions: '18 x 24 inches',
      completionDate: '2026-02',
      image: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="%23d2b48c"/><rect x="40" y="40" width="720" height="520" fill="%238b5a2b" opacity="0.35"/><g stroke="%235c3a21" stroke-width="8" fill="none" stroke-linecap="round"><path d="M150 560 C150 400, 200 300, 180 40" stroke-width="24"/><path d="M180 300 C250 250, 320 200, 350 120" stroke-width="12"/><path d="M450 560 C450 350, 380 200, 420 40" stroke-width="28"/><path d="M410 250 C350 200, 300 150, 280 80" stroke-width="10"/><path d="M620 560 C580 400, 600 250, 580 40" stroke-width="20"/><path d="M590 320 C650 280, 700 240, 720 180" stroke-width="8"/></g><g fill="%23e5a65d" opacity="0.8"><circle cx="200" cy="180" r="16"/><circle cx="430" cy="220" r="22"/><circle cx="590" cy="140" r="14"/><circle cx="330" cy="110" r="10"/></g><g stroke="%23ffd700" stroke-width="3" fill="none"><path d="M150 560 C150 400, 200 300, 180 40" stroke-dasharray="10, 15"/><path d="M450 560 C450 350, 380 200, 420 40" stroke-dasharray="15, 20"/><path d="M620 560 C580 400, 600 250, 580 40" stroke-dasharray="8, 12"/></g><rect x="0" y="0" width="800" height="600" fill="none" stroke="%233e2723" stroke-width="20"/></svg>'
    };

    const mock2: Artwork = {
      id: 'mock-2',
      title: 'Cosmic Symphony (Mixed Canvas)',
      description: 'A vibrant acrylic galaxy painted directly onto thick cardboard boxes. Rich midnight blue and violet acrylics blend into a raw, fibrous brown cardboard background. Textured gold dust and copper paint droplets form glistening clusters of stars, capturing the gorgeous contrast between humble industrial cardboard and infinite celestial beauty.',
      category: 'painting',
      mediums: ['Double-wall Cardboard', 'Heavy-body Acrylics', 'Gold Leaf Dust', 'Gesso'],
      dimensions: '16 x 20 inches',
      completionDate: '2026-03',
      image: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="%234e3629"/><radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="%239c27b0" stop-opacity="0.85"/><stop offset="50%" stop-color="%233f51b5" stop-opacity="0.6"/><stop offset="100%" stop-color="%23000000" stop-opacity="0.9"/></radialGradient><rect width="800" height="600" fill="url(%23g)"/><g fill="%23ffffff" opacity="0.9"><circle cx="150" cy="120" r="1.5"/><circle cx="280" cy="450" r="2"/><circle cx="650" cy="180" r="1"/><circle cx="500" cy="350" r="3"/><circle cx="320" cy="220" r="1.5"/><circle cx="710" cy="480" r="2.5"/></g><path d="M250 300 Q400 150 550 300 T700 450" stroke="%23ff9800" stroke-width="4" fill="none" opacity="0.75" stroke-dasharray="2, 8"/><g fill="%23ffd700"><circle cx="480" cy="260" r="12"/><path d="M480 230 L483 250 L503 253 L485 256 L488 276 L476 259 L456 261 L474 249 Z"/><circle cx="280" cy="200" r="8"/><circle cx="580" cy="380" r="6"/></g><rect x="0" y="0" width="800" height="600" fill="none" stroke="%232d1f18" stroke-width="20"/></svg>'
    };

    const mock3: Artwork = {
      id: 'mock-3',
      title: 'The Golden Owl',
      description: 'An intricate, highly-textured cardboard sculpture of a wise owl perched on an autumn branch. Feathers are individual pieces of cut cardboard glued meticulously in overlapping sequences to cast realistic shadow depths. Touched up with metallic bronze ink and soft white chalk details to make the majestic gaze pop.',
      category: 'mixed',
      mediums: ['Kraft Paper Board', 'Carved Flute Cardboard', 'Metallic Bronze Ink', 'Chalk Highlight', 'Glue Gun'],
      dimensions: '12 x 16 inches',
      completionDate: '2026-04',
      image: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="%23b59975"/><path d="M200 480 Q400 400 700 450" stroke="%234e3629" stroke-width="32" fill="none" stroke-linecap="round"/><g fill="%235c4033"><path d="M350 440 C320 280, 480 280, 450 440 Z"/><path d="M320 300 C320 180, 480 180, 480 300 Z"/></g><g fill="%23ffd700"><circle cx="370" cy="240" r="28" stroke="%233e2723" stroke-width="5"/><circle cx="430" cy="240" r="28" stroke="%233e2723" stroke-width="5"/></g><g fill="%23000000"><circle cx="370" cy="240" r="14"/><circle cx="430" cy="240" r="14"/></g><polygon points="400,265 390,290 410,290" fill="%23e65100"/><g fill="%23e5c158" opacity="0.6"><path d="M360 330 L440 330 L400 370 Z"/><path d="M350 360 L450 360 L400 400 Z"/><path d="M340 390 L460 390 L400 430 Z"/></g><rect x="0" y="0" width="800" height="600" fill="none" stroke="%233e2723" stroke-width="20"/></svg>'
    };

    const initialArt = [mock1, mock2, mock3];
    this.artworks.set(initialArt);
    localStorage.setItem('emu-canvas-artworks', JSON.stringify(initialArt));
  }
}
