import { UserProfileComponent } from './../../pages/user-profile/user-profile';
import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../Core/service/auth';
import { isPlatformBrowser } from '@angular/common';
import { UserProfileService } from '../../../Core/service/user-profile-service';

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './nav-bar.html',
  styleUrls: ['./nav-bar.css']
})
export class NavBar implements OnInit {
  isLogin: boolean = false;
  userData: any;
  baseUrl = 'https://localhost:7034/';
  constructor(
    private authService: AuthService, 
    private userProfileService: UserProfileService,
    private router: Router, 
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    this.isLogin = this.authService.isLoggedIn();
   
    if (isPlatformBrowser(this.platformId)) {
      window.addEventListener('storage', () => {
        this.isLogin = this.authService.isLoggedIn();
      });
    }
  }

  logOut() {
    this.authService.Logout();
    this.isLogin = false;
    this.router.navigate(['/login']);
  }
}
