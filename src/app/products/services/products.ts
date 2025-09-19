import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';

import { User } from '@auth/interfaces/user';
import { Gender, Product, ProductsResponse } from '@products/interfaces/product';
import { environment } from 'src/environments/environment';

const BASE_URL = environment.baseUrl;

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

const emptyProduct: Product = {
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Unisex,
  tags: [],
  images: [],
  user: {} as User
};

@Injectable({
  providedIn: 'root'
})
export class Products {

  private http = inject(HttpClient);

  private productsCache = new Map<string, ProductsResponse>();
  private productCache =  new Map<string, Product>();

  getProducts(options: Options): Observable<ProductsResponse> {
    const { limit = 9, offset = 0, gender = '' } = options;

    const key = `${ limit }-${ offset }-${ gender }`;

    if (this.productsCache.has(key)) {
      return of(this.productsCache.get(key)!);
    }

    return this.http.get<ProductsResponse>(`${ BASE_URL }/products`, {
      params: { limit, offset, gender }
    }).pipe(
      tap((resp) => this.productsCache.set(key, resp))
    );
  }

  getProductByIdSlug(idSlug: string): Observable<Product> {
    if (this.productCache.has(idSlug)) {
      return of(this.productCache.get(idSlug)!);
    }

    return this.http.get<Product>(`${ BASE_URL }/products/${ idSlug }`).pipe(
      tap((product) => this.productCache.set(idSlug, product))
    );
  }

  getProductById(id: string): Observable<Product> {
    if (id === 'new') {
      return of(emptyProduct);
    }

    if (this.productCache.has(id)) {
      return of(this.productCache.get(id)!);
    }

    return this.http.get<Product>(`${ BASE_URL }/products/${ id }`).pipe(
      tap((product) => this.productCache.set(id, product))
    );
  }

  updateProduct(id: string, productLike: Partial<Product>, imagesFileList?: FileList): Observable<Product> {
    const currentImages = productLike.images ?? [];
    
    // switchMap() generates a new Observable from another.
    return this.uploadProductImages(imagesFileList).pipe(
      map((imagesNames) => ({
        ...productLike,
        images: [...currentImages, ...imagesNames]
      })),
      switchMap((updatedProduct) => this.http.patch<Product>(`${ BASE_URL }/products/${ id }`, updatedProduct)),
      tap((product) => this.updateProductCache(product, true))
    );
  }

  createProduct(productLike: Partial<Product>, imagesFileList?: FileList): Observable<Product> {
    const currentImages = productLike.images ?? [];

    return this.uploadProductImages(imagesFileList).pipe(
      map((imagesNames) => ({
        ...productLike,
        images: [...currentImages, ...imagesNames]
      })),
      switchMap((updatedProduct) => this.http.post<Product>(`${ BASE_URL }/products`, updatedProduct)),
      tap((product) => this.updateProductCache(product, false))
    );
  }

  updateProductCache(product: Product, updateCachePages: boolean) {
    this.productCache.set(product.id, product);

    if (updateCachePages) {
      this.productsCache.forEach((page) => {
        page.products = page.products.map((currentProduct) => {
          return currentProduct.id === product.id ? product : currentProduct;
        });
      });
    }
  }

  uploadProductImages(images?: FileList) {
    if (!images) return of([]);

    const uploadObservables = Array.from(images).map(
      (imageFile) => this.uploadProductImage(imageFile)
    );

    // forkJoin() works in a similar way to Promise.all(), but with Observables.
    return forkJoin(uploadObservables).pipe(
      tap((imageNames) => console.log(imageNames))
    );
  }

  uploadProductImage(image: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', image);
    
    return this.http.post<{ fileName: string }>(`${ BASE_URL }/files/product`, formData).pipe(
      map((resp) => resp.fileName)
    );
  }
  
}
