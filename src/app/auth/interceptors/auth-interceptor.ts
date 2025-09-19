import { HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';

import { Auth } from '@auth/services/auth';

export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  const token = inject(Auth).token();

  const newReq = req.clone({
    headers: req.headers.append('Authorization', `Bearer ${ token }`)
  });

  return next(newReq);
}
