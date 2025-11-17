export interface FacturaDetalle {
  id?: number;
  producto: string;
  cantidad: number;
  lineaTotal: number;
}

export interface Factura {
  id?: number;
  nombre: string;
  nit?: string;
  fecha?: string;
  correlativo: string;
  detalles: FacturaDetalle[];
  total?: number;
}

export interface FacturaResumen {
  id?: number;
  nit?: string;
  nombre: string;
  fecha?: string;
  correlativo: string;
  total: number;
}
