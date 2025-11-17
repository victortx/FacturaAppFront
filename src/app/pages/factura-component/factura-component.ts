import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import {FacturaService} from '../../services/factura-service';
import {AuthService} from '../../services/auth-service';
import {Factura, FacturaDetalle, FacturaResumen} from '../../models/factura.model';



@Component({
  selector: 'app-factura-component',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModalModule
  ],
  templateUrl: './factura-component.html',
  styleUrl: './factura-component.css',
})
export class FacturaComponent implements OnInit {
  facturas: FacturaResumen[] = [];
  selectedInvoice: Factura | null = null;

  createForm: FormGroup;
  loading = false;
  errorMessage: string | null = null;

  editingInvoiceId: number | null = null;

  constructor(
    private facturaService: FacturaService,
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private modalService: NgbModal
  ) {
    this.createForm = this.fb.group({
      nit: ['', Validators.required],
      nombre: ['', Validators.required],
      fecha: ['', Validators.required],
      correlativo: ['', Validators.required],
      detalles: this.fb.array([
        this.createDetalleGroup()
      ])
    });
  }

  ngOnInit(): void {
    this.loadFacturas();
  }

  get detalles(): FormArray {
    return this.createForm.get('detalles') as FormArray;
  }

  loadFacturas(): void {
    this.facturaService.getInvoices().subscribe({
      next: data => this.facturas = data,
      error: _ => this.errorMessage = 'Error al cargar facturas'
    });
  }

  openCrearModal(modalContent: any): void {
    this.errorMessage = null;
    this.editingInvoiceId = null;
    this.createForm.reset({
      nit: '',
      nombre: '',
      fecha: '',
      correlativo: '',
      producto: '',
      cantidad: 1,
      lineaTotal: 0
    });
    this.detalles.clear();
    this.addDetalle();
    this.modalService.open(modalContent, { size: 'lg', centered: true });
  }

  crearFactura(modalRef: any): void {
    if (this.createForm.invalid) return;

    this.loading = true;
    this.errorMessage = null;


    const factura: Factura = {
      id: this.editingInvoiceId ?? undefined,
      nit: this.createForm.value.nit,
      nombre: this.createForm.value.nombre,
      fecha: this.createForm.value.fecha,
      correlativo: this.createForm.value.correlativo,
      detalles: this.createForm.value.detalles
    };


    const request$ = this.editingInvoiceId
      ? this.facturaService.updateInvoice(this.editingInvoiceId, factura)
      : this.facturaService.createInvoice(factura);


    request$.subscribe({
      next: _ => {
        this.loading = false;
        modalRef.close();
        this.loadFacturas();
      },
      error: _ => {
        this.loading = false;
        this.errorMessage = this.editingInvoiceId
          ? 'Error al actualizar factura'
          : 'Error al crear factura';
      }
    });
  }

  openDetalleModal(factura: FacturaResumen, modalContent: any): void {
    this.selectedInvoice = null;
    this.errorMessage = null;

    this.facturaService.getInvoice(factura.id).subscribe({
      next: data => {
        this.selectedInvoice = data;
        this.modalService.open(modalContent, { size: 'lg', centered: true });
      },
      error: _ => {
        this.errorMessage = 'Error al cargar detalle';
      }
    });
  }

  eliminarFactura(id: number = 0): void {
    if (!confirm('¿Eliminar esta factura?')) return;

    this.facturaService.deleteInvoice(id).subscribe({
      next: () => this.loadFacturas(),
      error: _ => this.errorMessage = 'Error al eliminar factura'
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  private createDetalleGroup(): FormGroup {
    return this.fb.group({
      id: [null],
      producto: ['', Validators.required],
      cantidad: [1, [Validators.required, Validators.min(1)]],
      lineaTotal: [0, [Validators.required, Validators.min(0.01)]]
    });
  }

  addDetalle(): void {
    this.detalles.push(this.createDetalleGroup());
  }

  removeDetalle(index: number): void {
    if (this.detalles.length > 1) {
      this.detalles.removeAt(index);
    }
  }

  openEditarModal(factura: FacturaResumen, modalContent: any): void {
    this.errorMessage = null;
    this.editingInvoiceId = factura.id!;

    this.facturaService.getInvoice(factura.id).subscribe({
      next: (data: Factura) => {
        this.selectedInvoice = data;

        this.createForm.patchValue({
          nit: data.nit,
          nombre: data.nombre,
          fecha: data.fecha,
          correlativo: data.correlativo
        });

        this.detalles.clear();

        data.detalles.forEach(det => {
          this.detalles.push(this.fb.group({
            id: [ (det as any).id || null ],
            producto: [det.producto, Validators.required],
            cantidad: [det.cantidad, [Validators.required, Validators.min(1)]],
            lineaTotal: [det.lineaTotal, [Validators.required, Validators.min(0.01)]]
          }));
        });

        this.modalService.open(modalContent, { size: 'lg', centered: true });
      },
      error: _ => {
        this.errorMessage = 'Error al cargar factura para edición';
      }
    });
  }

}
