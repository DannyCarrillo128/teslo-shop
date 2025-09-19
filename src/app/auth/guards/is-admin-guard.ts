import { inject } from '@angular/core';
import { CanMatchFn, Route, UrlSegment } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { Auth } from '@auth/services/auth';

export const isAdminGuard: CanMatchFn = async (route: Route, segments: UrlSegment[]) => {
  const authService = inject(Auth);

  await firstValueFrom(authService.checkStatus());

  return authService.isAdmin();
};
