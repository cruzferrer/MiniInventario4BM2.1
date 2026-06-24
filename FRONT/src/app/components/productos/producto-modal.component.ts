import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CategoriaService } from '../../services/categoria.service';
import { Categoria } from '../../models/categoria.model';
import { Producto } from '../../models/producto.model';

@Component({
  selector: 'app-producto-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule],
  template: `
    <div class="modal-content">
      <div class="modal-header">
        <div class="modal-icon">
          <span class="material-icons">{{ isEdit ? 'edit' : 'add_shopping_cart' }}</span>
        </div>
        <div>
          <h2>{{ isEdit ? 'Editar Producto' : 'Nuevo Producto' }}</h2>
          <p>{{ isEdit ? 'Modifica los datos del producto' : 'Agrega un nuevo producto al inventario' }}</p>
        </div>
        <button mat-icon-button (click)="close()" class="close-btn">
          <span class="material-icons">close</span>
        </button>
      </div>

      <form (ngSubmit)="submit()" #form="ngForm" class="modal-form">
        <div class="row-2">
          <mat-form-field appearance="outline">
            <mat-label>Nombre del Producto</mat-label>
            <input matInput [(ngModel)]="model.nombreProducto" name="nombre" required maxlength="100" placeholder="Ej: Laptop Dell XPS">
            <mat-icon matPrefix>shopping_bag</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Categoría</mat-label>
            <mat-select [(ngModel)]="model.idCategoria" name="categoria" [compareWith]="compareCategoria">
              <mat-option [value]="null">— Sin categoría —</mat-option>
              <mat-option *ngFor="let c of categorias" [value]="c">{{ c.nombreCategoria }}</mat-option>
            </mat-select>
            <mat-icon matPrefix>category</mat-icon>
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Descripción</mat-label>
          <textarea matInput [(ngModel)]="model.descripcionProducto" name="descripcion" required rows="2" maxlength="100"></textarea>
          <mat-icon matPrefix>description</mat-icon>
        </mat-form-field>

        <div class="row-3">
          <mat-form-field appearance="outline">
            <mat-label>Precio ($)</mat-label>
            <input matInput type="number" [(ngModel)]="model.precioProducto" name="precio" required min="0" step="0.01">
            <mat-icon matPrefix>attach_money</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Existencias</mat-label>
            <input matInput type="number" [(ngModel)]="model.existencia" name="existencia" required min="0">
            <mat-icon matPrefix>inventory</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Fecha de Alta</mat-label>
            <input matInput type="date" [(ngModel)]="model.createAt" name="createAt">
            <mat-icon matPrefix>calendar_today</mat-icon>
          </mat-form-field>
        </div>

        <div class="modal-actions">
          <button mat-button type="button" (click)="close()" class="btn-cancel">Cancelar</button>
          <button mat-flat-button type="submit" [disabled]="form.invalid" class="btn-primary">
            <span class="material-icons">{{ isEdit ? 'save' : 'add' }}</span>
            {{ isEdit ? 'Guardar Cambios' : 'Crear Producto' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .modal-content { padding: 28px; min-width: 560px; }
    .modal-header {
      display: flex; align-items: flex-start; gap: 16px; margin-bottom: 28px;
      h2 { font-size: 20px; font-weight: 700; color: #F0F0FF; margin: 0; }
      p  { font-size: 13px; color: #8888BB; margin: 4px 0 0; }
    }
    .modal-icon {
      width: 48px; height: 48px; flex-shrink: 0;
      background: linear-gradient(135deg, rgba(0,217,255,0.2), rgba(108,99,255,0.1));
      border: 1px solid rgba(0,217,255,0.3); border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      .material-icons { color: #00D9FF; font-size: 24px; }
    }
    .close-btn { margin-left: auto; color: #8888BB; &:hover { color: #FF4757; } }
    .modal-form { display: flex; flex-direction: column; gap: 12px; }
    .full-width { width: 100%; }
    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
    .btn-cancel { color: #8888BB; border-radius: 10px; font-weight: 500; }
    .btn-primary {
      background: linear-gradient(135deg, #00D9FF, #6C63FF) !important;
      color: white !important; border-radius: 10px !important; font-weight: 600 !important;
      display: flex; align-items: center; gap: 6px;
      .material-icons { font-size: 18px; }
    }
    @media (max-width: 560px) {
      .modal-content { min-width: unset; }
      .row-2, .row-3 { grid-template-columns: 1fr; }
    }
  `]
})
export class ProductoModalComponent implements OnInit {
  model: Producto;
  isEdit: boolean;
  categorias: Categoria[] = [];

  constructor(
    public dialogRef: MatDialogRef<ProductoModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { producto?: Producto },
    private categoriaService: CategoriaService
  ) {
    this.isEdit = !!data?.producto?.idProducto;
    this.model = data?.producto
      ? { ...data.producto }
      : { nombreProducto: '', descripcionProducto: '', precioProducto: 0, existencia: 0, createAt: new Date().toISOString().split('T')[0], idCategoria: null };
  }

  ngOnInit(): void {
    this.categoriaService.getAll().subscribe({
      next: cs => this.categorias = cs,
      error: () => this.categorias = []
    });
  }

  compareCategoria(a: Categoria | null, b: Categoria | null): boolean {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return a.idCategoria === b.idCategoria;
  }

  submit(): void {
    // Explicitly cast number fields (NgModel can bind them as strings from HTML inputs)
    const payload: Producto = {
      ...this.model,
      precioProducto: Number(this.model.precioProducto) || 0,
      existencia: Number(this.model.existencia) || 0,
      createAt: this.model.createAt || null,
      idCategoria: this.model.idCategoria || null
    };
    this.dialogRef.close(payload);
  }

  close(): void { this.dialogRef.close(); }
}

