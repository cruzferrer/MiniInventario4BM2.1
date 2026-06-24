import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CategoriaService } from '../../services/categoria.service';
import { ProductoService } from '../../services/producto.service';
import { Categoria } from '../../models/categoria.model';
import { Producto } from '../../models/producto.model';
import { forkJoin } from 'rxjs';

interface StatCard {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  bg: string;
  subtitle: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="dashboard-page">
      <div class="page-header fade-in-up">
        <h1><span class="gradient-text">Dashboard</span></h1>
        <p>Resumen general del sistema de inventario</p>
      </div>

      <div class="stats-grid" *ngIf="!loading; else loadingTpl">
        <div class="stat-card fade-in-up glass-card" *ngFor="let s of stats; let i = index"
             [style.animation-delay]="(i * 0.1) + 's'">
          <div class="stat-icon" [style.background]="s.bg">
            <span class="material-icons" [style.color]="s.color">{{ s.icon }}</span>
          </div>
          <div class="stat-info">
            <span class="stat-title">{{ s.title }}</span>
            <span class="stat-value" [style.color]="s.color">{{ s.value }}</span>
            <span class="stat-sub">{{ s.subtitle }}</span>
          </div>
        </div>
      </div>

      <ng-template #loadingTpl>
        <div class="stats-grid">
          <div class="stat-card glass-card loading-shimmer" *ngFor="let i of [1,2,3,4]" style="height:110px;"></div>
        </div>
      </ng-template>

      <div class="content-grid" *ngIf="!loading">
        <!-- Recent Categories -->
        <div class="glass-card section-card fade-in-up" style="animation-delay:0.4s">
          <div class="section-header">
            <h2><span class="material-icons">category</span> Categorías Recientes</h2>
            <a routerLink="/categorias" class="see-all">Ver todas →</a>
          </div>
          <div class="list-items">
            <div class="list-item" *ngFor="let c of categorias.slice(0,5)">
              <div class="item-avatar">{{ c.nombreCategoria.charAt(0).toUpperCase() }}</div>
              <div class="item-info">
                <span class="item-name">{{ c.nombreCategoria }}</span>
                <span class="item-desc">{{ c.descripcionCategoria }}</span>
              </div>
            </div>
            <div class="empty-state" *ngIf="categorias.length === 0">
              <span class="material-icons">inbox</span>
              <p>No hay categorías aún</p>
            </div>
          </div>
        </div>

        <!-- Low Stock Products -->
        <div class="glass-card section-card fade-in-up" style="animation-delay:0.5s">
          <div class="section-header">
            <h2><span class="material-icons">warning_amber</span> Stock Bajo</h2>
            <a routerLink="/productos" class="see-all">Ver todos →</a>
          </div>
          <div class="list-items">
            <div class="list-item" *ngFor="let p of lowStock.slice(0,5)">
              <div class="item-avatar danger">{{ p.existencia }}</div>
              <div class="item-info">
                <span class="item-name">{{ p.nombreProducto }}</span>
                <span class="item-desc">\${{ p.precioProducto | number:'1.2-2' }}</span>
              </div>
              <span class="badge badge-danger">Bajo</span>
            </div>
            <div class="empty-state" *ngIf="lowStock.length === 0">
              <span class="material-icons">check_circle</span>
              <p style="color:#2ED573">Todo el stock está bien</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-page { padding: 32px; overflow-y: auto; height: 100%; }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }
    .stat-card {
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 22px;
      transition: transform 0.25s ease, box-shadow 0.25s ease;
      &:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(108,99,255,0.15); }
    }
    .stat-icon {
      width: 54px; height: 54px; border-radius: 14px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      .material-icons { font-size: 26px; }
    }
    .stat-info { display: flex; flex-direction: column; gap: 2px; }
    .stat-title { font-size: 12px; color: #8888BB; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; }
    .stat-value { font-size: 30px; font-weight: 700; line-height: 1.1; }
    .stat-sub { font-size: 12px; color: #555577; }

    .content-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 20px;
    }
    .section-card { padding: 24px; }
    .section-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 20px;
      h2 {
        display: flex; align-items: center; gap: 8px;
        font-size: 16px; font-weight: 600;
        .material-icons { font-size: 20px; color: #6C63FF; }
      }
    }
    .see-all { font-size: 13px; color: #6C63FF; text-decoration: none; font-weight: 500; &:hover { color: #00D9FF; } }

    .list-items { display: flex; flex-direction: column; gap: 10px; }
    .list-item {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 12px; border-radius: 10px;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(108,99,255,0.08);
      transition: background 0.2s;
      &:hover { background: rgba(108,99,255,0.08); }
    }
    .item-avatar {
      width: 38px; height: 38px; border-radius: 10px;
      background: linear-gradient(135deg, #6C63FF33, #6C63FF22);
      border: 1px solid rgba(108,99,255,0.3);
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 14px; color: #6C63FF; flex-shrink: 0;
      &.danger { background: rgba(255,71,87,0.1); border-color: rgba(255,71,87,0.3); color: #FF4757; }
    }
    .item-info { display: flex; flex-direction: column; flex: 1; min-width: 0; }
    .item-name { font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .item-desc { font-size: 12px; color: #8888BB; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .empty-state {
      text-align: center; padding: 24px;
      .material-icons { font-size: 40px; color: #555577; }
      p { font-size: 14px; color: #555577; margin-top: 8px; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  loading = true;
  categorias: Categoria[] = [];
  productos: Producto[] = [];
  lowStock: Producto[] = [];
  stats: StatCard[] = [];

  constructor(
    private categoriaService: CategoriaService,
    private productoService: ProductoService
  ) {}

  ngOnInit(): void {
    forkJoin({
      categorias: this.categoriaService.getAll(),
      productos: this.productoService.getAll()
    }).subscribe({
      next: ({ categorias, productos }) => {
        this.categorias = categorias;
        this.productos = productos;
        this.lowStock = productos.filter(p => p.existencia <= 5);
        const totalValue = productos.reduce((s, p) => s + (p.precioProducto * p.existencia), 0);
        this.stats = [
          { title: 'Total Categorías', value: categorias.length, icon: 'category', color: '#6C63FF', bg: 'rgba(108,99,255,0.15)', subtitle: 'Categorías registradas' },
          { title: 'Total Productos',  value: productos.length,  icon: 'shopping_bag', color: '#00D9FF', bg: 'rgba(0,217,255,0.15)', subtitle: 'Productos en sistema' },
          { title: 'Stock Bajo',       value: this.lowStock.length, icon: 'warning_amber', color: '#FFA502', bg: 'rgba(255,165,2,0.15)', subtitle: '5 o menos unidades' },
          { title: 'Valor Total',      value: '$' + totalValue.toLocaleString('es-MX', {minimumFractionDigits:2}), icon: 'payments', color: '#2ED573', bg: 'rgba(46,213,115,0.15)', subtitle: 'Valor del inventario' },
        ];
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }
}
