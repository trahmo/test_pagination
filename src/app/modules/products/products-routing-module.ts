import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Listproducts } from './listproducts/listproducts';

const routes: Routes = [
  {path:'',pathMatch:'full',component:Listproducts}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProductsRoutingModule { }
