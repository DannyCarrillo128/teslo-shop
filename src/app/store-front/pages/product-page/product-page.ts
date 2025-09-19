import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';

import { Products } from '@products/services/products';
import { ProductCarousel } from "@products/components/product-carousel/product-carousel";

@Component({
  selector: 'app-product-page',
  imports: [ProductCarousel],
  templateUrl: './product-page.html'
})
export class ProductPage {

  activatedRoute = inject(ActivatedRoute);
  productsService = inject(Products);
  
  productSlug = this.activatedRoute.snapshot.params['idSlug'];
  // productSlug = inject(ActivatedRoute).snapshot.params['idSlug'];

  productResource = rxResource({
    params: () => ({ idSlug: this.productSlug }),
    stream: ({ params }) => this.productsService.getProductByIdSlug(params.idSlug)
  });

}
