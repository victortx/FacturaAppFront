import { Routes } from '@angular/router';
import {Login} from './pages/login/login';
import {authGuard} from './guards/auth-interceptor';
import {FacturaComponent} from './pages/factura-component/factura-component';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'facturas', component: FacturaComponent, canActivate: [authGuard] },
  { path: '', pathMatch: 'full' , redirectTo: 'login' },
  { path: '**', redirectTo: 'login' }
];
