import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Listcategories } from './listcategories/listcategories';

const routes: Routes = [
 {path:'',pathMatch:'full',component:Listcategories}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CategoriesRoutingModule { }
