import { Component, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

import { ProductCard } from "@products/components/product-card/product-card";
import { Products } from '@products/services/products';
import { Pagination } from '@shared/components/pagination/pagination';
import { PaginationService } from '@shared/services/pagination';

@Component({
  selector: 'app-gender-page',
  imports: [ProductCard, Pagination],
  templateUrl: './gender-page.html'
})
export class GenderPage {

  route = inject(ActivatedRoute);
  productService = inject(Products);
  paginationService = inject(PaginationService);

  gender = toSignal(
    this.route.params.pipe(
      map(({ gender }) => gender)
    )
  );

  productsResource = rxResource({
    params: () => ({
      gender: this.gender(),
      page: this.paginationService.currentPage() - 1
    }),
    stream: ({ params }) => {
      return this.productService.getProducts({
        offset: params.page * 9,
        gender: params.gender
      });
    }
  });

}
