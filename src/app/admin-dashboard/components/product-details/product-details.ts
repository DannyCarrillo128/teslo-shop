import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { ProductCarousel } from '@products/components/product-carousel/product-carousel';
import { Product } from '@products/interfaces/product';
import { Products } from '@products/services/products';
import { FormErrorLabel } from "@shared/components/form-error-label/form-error-label";
import { FormUtils } from '@utils/form-utils';

@Component({
  selector: 'product-details',
  imports: [ProductCarousel, ReactiveFormsModule, FormErrorLabel],
  templateUrl: './product-details.html'
})
export class ProductDetails implements OnInit {

  product = input.required<Product>();

  fb = inject(FormBuilder);
  router = inject(Router);

  productsService = inject(Products);

  saved = signal<boolean>(false);
  imagesFileList: FileList | undefined = undefined;
  tempImages = signal<string[]>([]);
  carouselImages = computed(() => [...this.product().images, ...this.tempImages()]);

  productForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', [Validators.required]],
    slug: ['', [Validators.required, Validators.pattern(FormUtils.slugPattern)]],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    sizes: [['']],
    images: [['']],
    tags: [''],
    gender: ['unisex', [Validators.required, Validators.pattern(/men|women|kid|unisex/)]]
  });

  sizes: string[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  ngOnInit(): void {
    this.setFormValue(this.product());
  }

  setFormValue(formLike: Partial<Product>) {
    this.productForm.reset(this.product() as any);
    // this.productForm.patchValue(formLike as any);
    this.productForm.patchValue({ tags: formLike.tags?.join(',') });
  }

  onSizeClick(size: string) {
    const currentSizes = this.productForm.value.sizes ?? [];

    if (currentSizes.includes(size)) {
      currentSizes.splice(currentSizes.indexOf(size), 1);
    } else {
      currentSizes.push(size);
    }

    this.productForm.patchValue({ sizes: currentSizes });
  }

  /* async onSubmit() {
    this.productForm.markAllAsTouched();

    if (this.productForm.invalid) return;
    
    const productLike: Partial<Product> = {
      ...(this.productForm.value as any),
      tags: this.productForm.value.tags?.toLowerCase().split(',').map(tag => tag.trim()) ?? []
    };

    if (this.product().id === 'new') {
      this.productsService.createProduct(productLike).subscribe(
        (product) => {
          console.log('Product created.');
          this.router.navigate(['/admin/products', product.id]);
        },
        () => {},
        () => {
          this.saved.set(true);

          setTimeout(() => {
            this.saved.set(false);
          }, 3000);
        }
      );
    } else {
      this.productsService.updateProduct(this.product().id, productLike).subscribe(
        (product) => {
          console.log('Product updated.');
        },
        () => {},
        () => {
          this.saved.set(true);

          setTimeout(() => {
            this.saved.set(false);
          }, 3000);
        }
      );
    }

  } */

  async onSubmit() {
    this.productForm.markAllAsTouched();

    if (this.productForm.invalid) return;
    
    const productLike: Partial<Product> = {
      ...(this.productForm.value as any),
      tags: this.productForm.value.tags?.toLowerCase().split(',').map(tag => tag.trim()) ?? []
    };

    if (this.product().id === 'new') {
      const product = await firstValueFrom(
        this.productsService.createProduct(productLike, this.imagesFileList)
      );
      this.router.navigate(['/admin/products', product.id]);
    } else {
      await firstValueFrom(
        this.productsService.updateProduct(this.product().id, productLike, this.imagesFileList)
      );
    }

    this.saved.set(true);
    setTimeout(() => {
      this.saved.set(false);
    }, 3000);
  }

  onFilesChange(event: Event) {
    const fileList = (event.target as HTMLInputElement).files;
    this.imagesFileList = fileList ?? undefined;

    const imagesUrls = Array.from(fileList ?? []).map(
      (file) => URL.createObjectURL(file)
    );

    this.tempImages.set(imagesUrls);
  }

}
