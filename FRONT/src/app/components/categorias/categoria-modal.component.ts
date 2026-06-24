import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Categoria } from '../../models/categoria.model';

@Component({
  selector: 'app-categoria-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <div class="modal-content">
      <div class="modal-header">
        <div class="modal-icon">
          <span class="material-icons">{{ isEdit ? 'edit' : 'add_circle' }}</span>
        </div>
        <div>
          <h2>{{ isEdit ? 'Editar Categoría' : 'Nueva Categoría' }}</h2>
          <p>{{ isEdit ? 'Modifica los datos de la categoría' : 'Agrega una nueva categoría al inventario' }}</p>
        </div>
        <button mat-icon-button (click)="close()" class="close-btn">
          <span class="material-icons">close</span>
        </button>
      </div>

      <form (ngSubmit)="submit()" #form="ngForm" class="modal-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nombre de Categoría</mat-label>
          <input matInput [(ngModel)]="model.nombreCategoria" name="nombre" required minlength="4" maxlength="50" placeholder="Ej: Electrónicos">
          <mat-icon matPrefix>label</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Descripción</mat-label>
          <textarea matInput [(ngModel)]="model.descripcionCategoria" name="descripcion" required rows="3" maxlength="100" placeholder="Describe brevemente esta categoría..."></textarea>
          <mat-icon matPrefix>description</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Fecha de Creación</mat-label>
          <input matInput type="date" [(ngModel)]="model.createAt" name="createAt">
          <mat-icon matPrefix>calendar_today</mat-icon>
        </mat-form-field>

        <div class="modal-actions">
          <button mat-button type="button" (click)="close()" class="btn-cancel">Cancelar</button>
          <button mat-flat-button type="submit" [disabled]="form.invalid" class="btn-primary">
            <span class="material-icons">{{ isEdit ? 'save' : 'add' }}</span>
            {{ isEdit ? 'Guardar Cambios' : 'Crear Categoría' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .modal-content { padding: 28px; min-width: 480px; }
    .modal-header {
      display: flex; align-items: flex-start; gap: 16px; margin-bottom: 28px;
      h2 { font-size: 20px; font-weight: 700; color: #F0F0FF; margin: 0; }
      p  { font-size: 13px; color: #8888BB; margin: 4px 0 0; }
    }
    .modal-icon {
      width: 48px; height: 48px; flex-shrink: 0;
      background: linear-gradient(135deg, rgba(108,99,255,0.2), rgba(0,217,255,0.1));
      border: 1px solid rgba(108,99,255,0.3);
      border-radius: 14px; display: flex; align-items: center; justify-content: center;
      .material-icons { color: #6C63FF; font-size: 24px; }
    }
    .close-btn { margin-left: auto; color: #8888BB; &:hover { color: #FF4757; } }
    .modal-form { display: flex; flex-direction: column; gap: 16px; }
    .full-width { width: 100%; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
    .btn-cancel { color: #8888BB; border-radius: 10px; font-weight: 500; }
    .btn-primary {
      background: linear-gradient(135deg, #6C63FF, #8B7CF8) !important;
      color: white !important; border-radius: 10px !important; font-weight: 600 !important;
      display: flex; align-items: center; gap: 6px;
      .material-icons { font-size: 18px; }
    }
  `]
})
export class CategoriaModalComponent {
  model: Categoria;
  isEdit: boolean;

  constructor(
    public dialogRef: MatDialogRef<CategoriaModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { categoria?: Categoria }
  ) {
    this.isEdit = !!data?.categoria?.idCategoria;
    this.model = data?.categoria
      ? { ...data.categoria }
      : { nombreCategoria: '', descripcionCategoria: '', createAt: new Date().toISOString().split('T')[0] };
  }

  submit(): void { this.dialogRef.close(this.model); }
  close(): void  { this.dialogRef.close(); }
}
