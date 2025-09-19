import { Pipe, PipeTransform } from '@angular/core';

import { environment } from 'src/environments/environment';

const BASE_URL = environment.baseUrl;

@Pipe({
  name: 'productImage'
})
export class ProductImagePipe implements PipeTransform {

  transform(value: string | string[] | null): string {
    if (value === null) {
      return './assets/images/no-image.jpg';
    }

    const imageBaseUrl: string = `${ BASE_URL }/files/product`;
    
    if (typeof value === 'string') {
      if (value.startsWith('blob:')) {
        return value;
      }

      return `${ imageBaseUrl }/${ value }`;
    }

    const image = value[0];

    if (!image) {
      return './assets/images/no-image.jpg';
    }
    
    return `${ imageBaseUrl }/${ image }`;
    
  }

}
