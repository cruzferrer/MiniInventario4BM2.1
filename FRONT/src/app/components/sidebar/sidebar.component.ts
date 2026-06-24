import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, MatIconModule, MatTooltipModule],
  template: `
    <aside class="sidebar">
      <div class="sidebar-logo">
        <div class="logo-icon">
          <span class="material-icons">inventory_2</span>
        </div>
        <div class="logo-text">
          <span class="logo-title">MiniInventario</span>
          <span class="logo-sub">v2.0 · IPN</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <a class="nav-item" routerLink="/dashboard" routerLinkActive="active">
          <div class="nav-icon"><span class="material-icons">dashboard</span></div>
          <span class="nav-label">Dashboard</span>
          <div class="nav-indicator"></div>
        </a>
        <a class="nav-item" routerLink="/categorias" routerLinkActive="active">
          <div class="nav-icon"><span class="material-icons">category</span></div>
          <span class="nav-label">Categorías</span>
          <div class="nav-indicator"></div>
        </a>
        <a class="nav-item" routerLink="/productos" routerLinkActive="active">
          <div class="nav-icon"><span class="material-icons">shopping_bag</span></div>
          <span class="nav-label">Productos</span>
          <div class="nav-indicator"></div>
        </a>
      </nav>

      <div class="sidebar-footer">
        <div class="status-dot"></div>
        <span class="status-text">API Conectada</span>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 240px;
      min-width: 240px;
      height: 100vh;
      background: linear-gradient(180deg, #13132A 0%, #0D0D1A 100%);
      border-right: 1px solid rgba(108, 99, 255, 0.2);
      display: flex;
      flex-direction: column;
      padding: 24px 0;
      position: relative;
      z-index: 10;
    }
    .sidebar-logo {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 20px 28px;
      border-bottom: 1px solid rgba(108, 99, 255, 0.15);
      margin-bottom: 20px;
    }
    .logo-icon {
      width: 42px; height: 42px;
      background: linear-gradient(135deg, #6C63FF, #00D9FF);
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      .material-icons { color: white; font-size: 22px; }
    }
    .logo-title { font-size: 15px; font-weight: 700; color: #F0F0FF; display: block; }
    .logo-sub { font-size: 11px; color: #8888BB; }

    .sidebar-nav {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 0 12px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border-radius: 12px;
      text-decoration: none;
      color: #8888BB;
      font-size: 14px;
      font-weight: 500;
      position: relative;
      transition: all 0.25s ease;
      overflow: hidden;

      &:hover {
        background: rgba(108, 99, 255, 0.1);
        color: #F0F0FF;
        .nav-icon .material-icons { color: #6C63FF; }
      }
      &.active {
        background: rgba(108, 99, 255, 0.15);
        color: #F0F0FF;
        .nav-icon .material-icons { color: #6C63FF; }
        .nav-indicator { opacity: 1; }
      }
    }
    .nav-icon { display: flex; .material-icons { font-size: 20px; transition: color 0.25s ease; } }
    .nav-label { flex: 1; }
    .nav-indicator {
      width: 4px; height: 26px;
      background: linear-gradient(180deg, #6C63FF, #00D9FF);
      border-radius: 2px 0 0 2px;
      position: absolute; right: 0;
      opacity: 0;
      transition: opacity 0.25s ease;
    }

    .sidebar-footer {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 20px;
      border-top: 1px solid rgba(108, 99, 255, 0.15);
      margin-top: 12px;
    }
    .status-dot {
      width: 8px; height: 8px;
      background: #2ED573;
      border-radius: 50%;
      box-shadow: 0 0 8px rgba(46, 213, 115, 0.6);
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.2); opacity: 0.8; }
    }
    .status-text { font-size: 12px; color: #8888BB; }
  `]
})
export class SidebarComponent {}
