import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { ProductoService } from '../../services/producto.service';
import { Producto } from '../../models/producto.model';
import { ProductoModalComponent } from './producto-modal.component';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatDialogModule, MatButtonModule, MatIconModule,
    MatInputModule, MatFormFieldModule, MatSnackBarModule,
    MatTooltipModule, MatChipsModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header fade-in-up">
        <div>
          <h1><span class="gradient-text">Productos</span></h1>
          <p>Administra el catálogo de productos ({{ dataSource.data.length }} registrados)</p>
        </div>
        <button class="btn-primary-cyan" (click)="openModal()">
          <span class="material-icons">add</span>
          Nuevo Producto
        </button>
      </div>

      <!-- Summary Chips -->
      <div class="chips-row fade-in-up" style="animation-delay:0.05s" *ngIf="!loading">
        <div class="chip chip-total">
          <span class="material-icons">inventory_2</span>
          {{ dataSource.data.length }} productos
        </div>
        <div class="chip chip-warning" *ngIf="lowStockCount > 0">
          <span class="material-icons">warning_amber</span>
          {{ lowStockCount }} stock bajo
        </div>
        <div class="chip chip-success" *ngIf="lowStockCount === 0">
          <span class="material-icons">check_circle</span>
          Stock saludable
        </div>
        <div class="chip chip-value">
          <span class="material-icons">payments</span>
          Valor: {{ totalValue | currency:'MXN':'symbol':'1.2-2' }}
        </div>
      </div>

      <div class="glass-card table-card fade-in-up" style="animation-delay:0.1s">
        <div class="table-toolbar">
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Buscar producto...</mat-label>
            <input matInput (keyup)="applyFilter($event)" #input>
            <span matPrefix class="material-icons search-icon">search</span>
          </mat-form-field>
          <span class="result-count" *ngIf="!loading">{{ dataSource.filteredData.length }} resultado(s)</span>
        </div>

        <div class="table-wrapper">
          <div class="loading-overlay" *ngIf="loading">
            <div class="spinner-ring"></div>
            <p>Cargando productos...</p>
          </div>

          <table mat-table [dataSource]="dataSource" matSort class="inv-table">

            <ng-container matColumnDef="idProducto">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>#</th>
              <td mat-cell *matCellDef="let p">
                <span class="id-badge"># {{ p.idProducto }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="nombreProducto">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Producto</th>
              <td mat-cell *matCellDef="let p">
                <div class="name-cell">
                  <div class="avatar cyan">{{ p.nombreProducto.charAt(0).toUpperCase() }}</div>
                  <div class="name-info">
                    <span class="name">{{ p.nombreProducto }}</span>
                    <span class="sub-desc">{{ p.descripcionProducto }}</span>
                  </div>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="categoria">
              <th mat-header-cell *matHeaderCellDef>Categoría</th>
              <td mat-cell *matCellDef="let p">
                <span class="badge badge-info" *ngIf="p.idCategoria">{{ p.idCategoria.nombreCategoria }}</span>
                <span class="badge badge-muted" *ngIf="!p.idCategoria">Sin categoría</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="precioProducto">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Precio</th>
              <td mat-cell *matCellDef="let p">
                <span class="price">{{ p.precioProducto | currency:'MXN':'symbol':'1.2-2' }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="existencia">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Stock</th>
              <td mat-cell *matCellDef="let p">
                <div class="stock-cell">
                  <span class="stock-num" [class.low]="p.existencia <= 5">{{ p.existencia }}</span>
                  <span class="badge badge-success" *ngIf="p.existencia > 5">OK</span>
                  <span class="badge badge-warning" *ngIf="p.existencia > 0 && p.existencia <= 5">Bajo</span>
                  <span class="badge badge-danger" *ngIf="p.existencia === 0">Agotado</span>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="createAt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Fecha Alta</th>
              <td mat-cell *matCellDef="let p">
                <span style="color:#8888BB;font-size:13px">{{ p.createAt || '—' }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="acciones">
              <th mat-header-cell *matHeaderCellDef>Acciones</th>
              <td mat-cell *matCellDef="let p">
                <div class="actions">
                  <button mat-icon-button class="btn-edit" (click)="openModal(p)" matTooltip="Editar">
                    <span class="material-icons">edit</span>
                  </button>
                  <button mat-icon-button class="btn-del" (click)="confirmDelete(p)" matTooltip="Eliminar">
                    <span class="material-icons">delete</span>
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row"></tr>
            <tr class="mat-row" *matNoDataRow>
              <td class="mat-cell no-data" colspan="7">
                <span class="material-icons">search_off</span>
                <p>No se encontraron productos</p>
              </td>
            </tr>
          </table>
        </div>

        <mat-paginator [pageSizeOptions]="[5, 10, 25]" [pageSize]="10" showFirstLastButtons></mat-paginator>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 32px; overflow-y: auto; height: 100%; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; flex-wrap: wrap; gap: 16px;
      h1 { font-size: 28px; font-weight: 700; }
      p  { color: #8888BB; font-size: 14px; margin-top: 4px; }
    }
    .btn-primary-cyan {
      display: flex; align-items: center; gap: 8px;
      background: linear-gradient(135deg, #00D9FF, #6C63FF); color: white;
      border: none; border-radius: 12px; padding: 12px 20px; cursor: pointer;
      font-size: 14px; font-weight: 600; font-family: 'Inter', sans-serif;
      transition: all 0.25s ease;
      .material-icons { font-size: 18px; }
      &:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(0,217,255,0.3); }
    }

    .chips-row { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }
    .chip {
      display: flex; align-items: center; gap: 6px;
      padding: 8px 14px; border-radius: 20px;
      font-size: 13px; font-weight: 500;
      .material-icons { font-size: 16px; }
      &.chip-total  { background: rgba(108,99,255,0.12); color: #6C63FF; border: 1px solid rgba(108,99,255,0.25); }
      &.chip-warning{ background: rgba(255,165,2,0.12);  color: #FFA502; border: 1px solid rgba(255,165,2,0.25); }
      &.chip-success{ background: rgba(46,213,115,0.12); color: #2ED573; border: 1px solid rgba(46,213,115,0.25); }
      &.chip-value  { background: rgba(0,217,255,0.12);  color: #00D9FF; border: 1px solid rgba(0,217,255,0.25); }
    }

    .table-card { overflow: hidden; }
    .table-toolbar { display: flex; align-items: center; gap: 16px; padding: 20px 20px 0; flex-wrap: wrap; }
    .search-field { flex: 1; min-width: 200px; }
    .search-icon { color: #8888BB; font-size: 20px; margin-right: 4px; }
    .result-count { font-size: 13px; color: #8888BB; white-space: nowrap; }

    .table-wrapper { position: relative; min-height: 200px; overflow-x: auto; }
    .loading-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; background: rgba(13,13,26,0.7); z-index: 2; p { color: #8888BB; font-size: 14px; } }
    .spinner-ring { width: 48px; height: 48px; border-radius: 50%; border: 3px solid rgba(0,217,255,0.2); border-top-color: #00D9FF; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    .inv-table { width: 100%; background: transparent !important; }
    th.mat-mdc-header-cell { background: rgba(0,217,255,0.06) !important; color: #8888BB !important; font-size: 12px; font-weight: 600; letter-spacing: 0.5px; text-transform: uppercase; border-bottom: 1px solid rgba(0,217,255,0.1) !important; padding: 14px 16px !important; }
    td.mat-mdc-cell { border-bottom: 1px solid rgba(255,255,255,0.04) !important; padding: 10px 16px !important; color: #F0F0FF; }
    .table-row { transition: background 0.2s; &:hover { background: rgba(0,217,255,0.05) !important; } }

    .id-badge { font-size: 12px; color: #8888BB; font-weight: 600; background: rgba(255,255,255,0.05); padding: 3px 8px; border-radius: 6px; }
    .name-cell { display: flex; align-items: center; gap: 10px; }
    .avatar {
      width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
      background: linear-gradient(135deg, rgba(108,99,255,0.3), rgba(0,217,255,0.2));
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 14px; color: #6C63FF;
      &.cyan { background: linear-gradient(135deg, rgba(0,217,255,0.2), rgba(108,99,255,0.2)); color: #00D9FF; }
    }
    .name-info { display: flex; flex-direction: column; min-width: 0; }
    .name { font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sub-desc { font-size: 11px; color: #8888BB; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px; }

    .price { font-weight: 600; color: #2ED573; font-size: 14px; }
    .stock-cell { display: flex; align-items: center; gap: 8px; }
    .stock-num { font-weight: 600; font-size: 16px; &.low { color: #FF4757; } }

    .badge-muted { background: rgba(255,255,255,0.06); color: #8888BB; border: 1px solid rgba(255,255,255,0.1); padding: 4px 10px; border-radius: 20px; font-size: 11px; }
    .actions { display: flex; gap: 4px; }
    .btn-edit { color: #6C63FF !important; &:hover { background: rgba(108,99,255,0.15) !important; } }
    .btn-del  { color: #FF4757 !important; &:hover { background: rgba(255,71,87,0.15) !important; } }
    .no-data { text-align: center !important; padding: 48px !important; .material-icons { font-size: 48px; color: #333355; } p { color: #555577; margin-top: 8px; } }
  `]
})
export class ProductosComponent implements OnInit, AfterViewInit {
  displayedColumns = ['idProducto', 'nombreProducto', 'categoria', 'precioProducto', 'existencia', 'createAt', 'acciones'];
  dataSource = new MatTableDataSource<Producto>();
  loading = true;
  lowStockCount = 0;
  totalValue = 0;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private productoService: ProductoService,
    private dialog: MatDialog,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void { this.load(); }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.dataSource.filterPredicate = (data, filter) =>
      data.nombreProducto.toLowerCase().includes(filter) ||
      data.descripcionProducto.toLowerCase().includes(filter) ||
      (data.idCategoria?.nombreCategoria ?? '').toLowerCase().includes(filter);
  }

  load(): void {
    this.loading = true;
    this.productoService.getAll().subscribe({
      next: data => {
        this.dataSource.data = data;
        this.lowStockCount = data.filter(p => p.existencia <= 5).length;
        this.totalValue = data.reduce((s, p) => s + (p.precioProducto * p.existencia), 0);
        this.loading = false;
      },
      error: () => { this.showSnack('Error al cargar productos', 'error'); this.loading = false; }
    });
  }

  applyFilter(event: Event): void {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    if (this.dataSource.paginator) this.dataSource.paginator.firstPage();
  }

  openModal(producto?: Producto): void {
    const ref = this.dialog.open(ProductoModalComponent, {
      data: { producto }, panelClass: 'dark-dialog', disableClose: false
    });
    ref.afterClosed().subscribe((result: Producto) => {
      if (!result) return;
      const obs = producto?.idProducto
        ? this.productoService.update(producto.idProducto!, result)
        : this.productoService.create(result);
      obs.subscribe({
        next: () => { this.load(); this.showSnack(producto?.idProducto ? 'Producto actualizado ✓' : 'Producto creado ✓', 'success'); },
        error: () => this.showSnack('Error al guardar', 'error')
      });
    });
  }

  confirmDelete(p: Producto): void {
    if (!confirm(`¿Eliminar el producto "${p.nombreProducto}"?`)) return;
    this.productoService.delete(p.idProducto!).subscribe({
      next: () => { this.load(); this.showSnack('Producto eliminado', 'success'); },
      error: () => this.showSnack('Error al eliminar', 'error')
    });
  }

  showSnack(msg: string, type: string): void {
    this.snack.open(msg, '✕', { duration: 3500, panelClass: [type + '-snack'] });
  }
}
