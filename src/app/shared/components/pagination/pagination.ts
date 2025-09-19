import { Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pagination',
  imports: [RouterLink],
  templateUrl: './pagination.html'
})
export class Pagination {

  pages = input<number>(0);
  currentPage = input<number>(1);

  activePage = linkedSignal(this.currentPage);

  getPagesList = computed(() => {
    // "_" indicates that an argument is being intentionally ignored. In this case,
    // the generated array does not have real values, just positions, that is why
    // the first parameter is not used.
    // Using "_" is not required, but it is a common convention.
    return Array.from({ length: this.pages() }, (_, i) => i + 1);
  });

}
