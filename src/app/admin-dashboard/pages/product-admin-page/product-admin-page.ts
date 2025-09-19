import { Component, effect, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';

import { ProductDetails } from '@admin-dashboard/components/product-details/product-details';
import { Products } from '@products/services/products';

@Component({
  selector: 'app-product-admin-page',
  imports: [ProductDetails],
  templateUrl: './product-admin-page.html'
})
export class ProductAdminPage {

  activatedRoute = inject(ActivatedRoute);
  router = inject(Router);

  productsService = inject(Products);

  /* productId = toSignal(this.activatedRoute.paramMap.pipe(
    map((params) => params.get('id'))
  )); */

  productId = toSignal(this.activatedRoute.params.pipe(
    map((params) => params['id'])
  ));

  productResource = rxResource({
    params: () => ({ id: this.productId() }),
    stream: ({ params }) => {
      return this.productsService.getProductById(params.id)
    }
  });

  redirectEffect = effect(() => {
    if (this.productResource.error()) {
      this.router.navigate(['/admin/products']);
    }
  });

}
