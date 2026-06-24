import { Component, OnInit, ViewChild } from '@angular/core';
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
import { CategoriaService } from '../../services/categoria.service';
import { Categoria } from '../../models/categoria.model';
import { CategoriaModalComponent } from './categoria-modal.component';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatDialogModule, MatButtonModule, MatIconModule,
    MatInputModule, MatFormFieldModule, MatSnackBarModule, MatTooltipModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header fade-in-up">
        <div>
          <h1><span class="gradient-text">Categorías</span></h1>
          <p>Gestiona las categorías del inventario ({{ dataSource.data.length }} registradas)</p>
        </div>
        <button class="btn-primary mat-button" (click)="openModal()">
          <span class="material-icons">add</span>
          Nueva Categoría
        </button>
      </div>

      <div class="glass-card table-card fade-in-up" style="animation-delay:0.1s">
        <div class="table-toolbar">
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Buscar categoría...</mat-label>
            <input matInput (keyup)="applyFilter($event)" #input>
            <span matPrefix class="material-icons search-icon">search</span>
          </mat-form-field>
          <span class="result-count" *ngIf="!loading">{{ dataSource.filteredData.length }} resultado(s)</span>
        </div>

        <div class="table-wrapper">
          <div class="loading-overlay" *ngIf="loading">
            <div class="spinner-ring"></div>
            <p>Cargando categorías...</p>
          </div>

          <table mat-table [dataSource]="dataSource" matSort class="inv-table">

            <ng-container matColumnDef="idCategoria">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>#</th>
              <td mat-cell *matCellDef="let c">
                <span class="id-badge"># {{ c.idCategoria }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="nombreCategoria">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Nombre</th>
              <td mat-cell *matCellDef="let c">
                <div class="name-cell">
                  <div class="avatar">{{ c.nombreCategoria.charAt(0).toUpperCase() }}</div>
                  <span>{{ c.nombreCategoria }}</span>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="descripcionCategoria">
              <th mat-header-cell *matHeaderCellDef>Descripción</th>
              <td mat-cell *matCellDef="let c">
                <span class="desc-text">{{ c.descripcionCategoria }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="createAt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Fecha</th>
              <td mat-cell *matCellDef="let c">
                <span class="badge badge-info">{{ c.createAt || '—' }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="acciones">
              <th mat-header-cell *matHeaderCellDef>Acciones</th>
              <td mat-cell *matCellDef="let c">
                <div class="actions">
                  <button mat-icon-button class="btn-edit" (click)="openModal(c)" matTooltip="Editar">
                    <span class="material-icons">edit</span>
                  </button>
                  <button mat-icon-button class="btn-del" (click)="confirmDelete(c)" matTooltip="Eliminar">
                    <span class="material-icons">delete</span>
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row"></tr>

            <tr class="mat-row" *matNoDataRow>
              <td class="mat-cell no-data" colspan="5">
                <span class="material-icons">search_off</span>
                <p>No se encontraron categorías</p>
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
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; flex-wrap: wrap; gap: 16px;
      h1 { font-size: 28px; font-weight: 700; }
      p  { color: #8888BB; font-size: 14px; margin-top: 4px; }
    }
    .btn-primary {
      display: flex; align-items: center; gap: 8px;
      background: linear-gradient(135deg, #6C63FF, #8B7CF8); color: white;
      border: none; border-radius: 12px; padding: 12px 20px; cursor: pointer;
      font-size: 14px; font-weight: 600; font-family: 'Inter', sans-serif;
      transition: all 0.25s ease;
      .material-icons { font-size: 18px; }
      &:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(108,99,255,0.4); }
    }
    .table-card { overflow: hidden; }
    .table-toolbar {
      display: flex; align-items: center; gap: 16px; padding: 20px 20px 0; flex-wrap: wrap;
    }
    .search-field { flex: 1; min-width: 200px; }
    .search-icon { color: #8888BB; font-size: 20px; margin-right: 4px; }
    .result-count { font-size: 13px; color: #8888BB; white-space: nowrap; }

    .table-wrapper { position: relative; min-height: 200px; overflow-x: auto; }
    .loading-overlay {
      position: absolute; inset: 0; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 16px;
      background: rgba(13,13,26,0.7); z-index: 2;
      p { color: #8888BB; font-size: 14px; }
    }
    .spinner-ring {
      width: 48px; height: 48px; border-radius: 50%;
      border: 3px solid rgba(108,99,255,0.2); border-top-color: #6C63FF;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .inv-table { width: 100%; background: transparent !important; }
    th.mat-mdc-header-cell { background: rgba(108,99,255,0.08) !important; color: #8888BB !important; font-size: 12px; font-weight: 600; letter-spacing: 0.5px; text-transform: uppercase; border-bottom: 1px solid rgba(108,99,255,0.15) !important; padding: 14px 16px !important; }
    td.mat-mdc-cell { border-bottom: 1px solid rgba(255,255,255,0.04) !important; padding: 12px 16px !important; color: #F0F0FF; }
    .table-row { transition: background 0.2s; &:hover { background: rgba(108,99,255,0.07) !important; } }

    .id-badge { font-size: 12px; color: #8888BB; font-weight: 600; background: rgba(255,255,255,0.05); padding: 3px 8px; border-radius: 6px; }
    .name-cell { display: flex; align-items: center; gap: 10px; }
    .avatar {
      width: 34px; height: 34px; border-radius: 10px;
      background: linear-gradient(135deg, rgba(108,99,255,0.3), rgba(0,217,255,0.2));
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 14px; color: #6C63FF;
    }
    .desc-text { font-size: 13px; color: #8888BB; max-width: 280px; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .actions { display: flex; gap: 4px; }
    .btn-edit { color: #6C63FF !important; &:hover { background: rgba(108,99,255,0.15) !important; } }
    .btn-del  { color: #FF4757 !important; &:hover { background: rgba(255,71,87,0.15) !important; } }
    .no-data { text-align: center !important; padding: 48px !important; .material-icons { font-size: 48px; color: #333355; } p { color: #555577; margin-top: 8px; } }
  `]
})
export class CategoriasComponent implements OnInit {
  displayedColumns = ['idCategoria', 'nombreCategoria', 'descripcionCategoria', 'createAt', 'acciones'];
  dataSource = new MatTableDataSource<Categoria>();
  loading = true;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private categoriaService: CategoriaService,
    private dialog: MatDialog,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void { this.load(); }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  load(): void {
    this.loading = true;
    this.categoriaService.getAll().subscribe({
      next: data => { this.dataSource.data = data; this.loading = false; },
      error: () => { this.showSnack('Error al cargar categorías', 'error'); this.loading = false; }
    });
  }

  applyFilter(event: Event): void {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    if (this.dataSource.paginator) this.dataSource.paginator.firstPage();
  }

  openModal(categoria?: Categoria): void {
    const ref = this.dialog.open(CategoriaModalComponent, {
      data: { categoria }, panelClass: 'dark-dialog', disableClose: false
    });
    ref.afterClosed().subscribe((result: Categoria) => {
      if (!result) return;
      const obs = categoria?.idCategoria
        ? this.categoriaService.update(categoria.idCategoria!, result)
        : this.categoriaService.create(result);
      obs.subscribe({
        next: () => { this.load(); this.showSnack(categoria?.idCategoria ? 'Categoría actualizada ✓' : 'Categoría creada ✓', 'success'); },
        error: () => this.showSnack('Error al guardar', 'error')
      });
    });
  }

  confirmDelete(c: Categoria): void {
    if (!confirm(`¿Eliminar la categoría "${c.nombreCategoria}"?\nEsto eliminará también sus productos.`)) return;
    this.categoriaService.delete(c.idCategoria!).subscribe({
      next: () => { this.load(); this.showSnack('Categoría eliminada', 'success'); },
      error: () => this.showSnack('Error al eliminar', 'error')
    });
  }

  showSnack(msg: string, type: string): void {
    this.snack.open(msg, '✕', { duration: 3500, panelClass: [type + '-snack'] });
  }
}
