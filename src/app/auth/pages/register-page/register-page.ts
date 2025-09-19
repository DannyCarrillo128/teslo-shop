import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Auth } from '@auth/services/auth';

@Component({
  selector: 'app-register-page',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './register-page.html'
})
export class RegisterPage {

  fb = inject(FormBuilder);
  hasError = signal<boolean>(false);
  isPosting = signal<boolean>(false);

  authService = inject(Auth);
  router = inject(Router);

  registerForm = this.fb.group({
    fullName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit() {
    if (this.registerForm.invalid) {
      this.hasError.set(true);

      setTimeout(() => {
        this.hasError.set(false);
      }, 2000);

      return;
    }

    const { fullName = '', email = '', password = '' } = this.registerForm.value;

    this.authService.register(fullName!, email!, password!).subscribe(
      (isAuthenticated) => {
        if (isAuthenticated) {
          this.router.navigateByUrl('/')
          return;
        }

        this.hasError.set(true);
        
        setTimeout(() => {
          this.hasError.set(false);
        }, 2000);
      }
    );
  }

}
