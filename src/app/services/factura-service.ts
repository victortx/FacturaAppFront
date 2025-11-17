import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {Factura, FacturaResumen} from '../models/factura.model';
import {Observable} from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FacturaService {

  constructor(private http: HttpClient) {}

  getInvoices() {
    return this.http.get<FacturaResumen[]>(`${environment.apiUrl}/api/facturas`);
  }

  getInvoice(id: number = 0) {
    return this.http.get<Factura>(`${environment.apiUrl}/api/facturas/${id}`);
  }

  createInvoice(data: Factura) {
    return this.http.post<Factura>(`${environment.apiUrl}/api/facturas`, data);
  }

  updateInvoice(id: number, factura: Factura): Observable<Factura> {
    return this.http.post<Factura>(`${environment.apiUrl}/api/facturas/${id}`, factura);
  }

  deleteInvoice(id: number) {
    return this.http.delete<void>(`${environment.apiUrl}/api/facturas/${id}`);
  }

  deleteDetalle(detalleId: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/detalles/${detalleId}`);
  }

}
