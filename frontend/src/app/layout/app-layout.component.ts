import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent, NavItem } from '../components/shared/sidebar.component';
import { ChatbotComponent } from '../components/shared/chatbot/chatbot.component';
import { NavigationService } from '../services/navigation.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, ChatbotComponent],
  templateUrl: './app-layout.component.html',
  styleUrl: './app-layout.component.scss'
})
export class AppLayoutComponent implements OnInit {
  navItems: NavItem[] = [];

  constructor(private nav: NavigationService) { }

  ngOnInit(): void {
    this.navItems = this.nav.getNavItems();
  }
}
