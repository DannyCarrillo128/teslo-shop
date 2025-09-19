import { Component, input } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';

import { FormUtils } from '@utils/form-utils';

@Component({
  selector: 'form-error-label',
  imports: [],
  templateUrl: './form-error-label.html'
})
export class FormErrorLabel {

  control = input.required<AbstractControl>();

  get errorMessage(): string | null {
    const errors: ValidationErrors = this.control().errors || {};

    /* if (this.control().touched && Object.keys(errors).length > 0) {
      return FormUtils.getTextErrors(errors);
    }

    return null; */

    return this.control().touched && Object.keys(errors).length > 0
      ? FormUtils.getTextErrors(errors)
      : null;
  }

}
