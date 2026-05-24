import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent {
  readonly isDarkMode = input<boolean>(false);
  readonly isLoggedIn = input<boolean>(false);
  
  readonly toggleTheme = output<void>();
  readonly openUpload = output<void>();
  readonly resetPortfolio = output<void>();
  readonly loginTrigger = output<void>();
  readonly logoutTrigger = output<void>();

  onToggleTheme() {
    this.toggleTheme.emit();
  }

  onOpenUpload() {
    this.openUpload.emit();
  }

  onResetPortfolio(event: Event) {
    event.preventDefault();
    this.resetPortfolio.emit();
  }

  onLogin() {
    this.loginTrigger.emit();
  }

  onLogout() {
    this.logoutTrigger.emit();
  }
}
