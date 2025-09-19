import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { ProductTable } from '@products/components/product-table/product-table';
import { Products } from '@products/services/products';
import { PaginationService } from '@shared/services/pagination';
import { Pagination } from '@shared/components/pagination/pagination';

@Component({
  selector: 'app-products-admin-page',
  imports: [ProductTable, Pagination, RouterLink],
  templateUrl: './products-admin-page.html'
})
export class ProductsAdminPage {

  productsService = inject(Products);
  paginationService = inject(PaginationService);

  productsPerPage = signal<number>(10);

  productsResource = rxResource({
    params: () => ({
      page: this.paginationService.currentPage() - 1,
      limit: this.productsPerPage()
    }),
    stream: ({ params }) => {
      return this.productsService.getProducts({
        offset: params.page * params.limit,
        limit: params.limit
      });
    }
  });

}
