import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { catchError, map, Observable, of, tap } from 'rxjs';

import { User } from '@auth/interfaces/user';
import { AuthResponse } from '@auth/interfaces/auth-response';
import { environment } from 'src/environments/environment';

type AuthStatus = 'checking' | 'authenticated' | 'not-authenticated';

const BASE_URL = environment.baseUrl;

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private _authStatus = signal<AuthStatus>('checking');
  private _user = signal<User | null>(null);
  private _token = signal<string | null>(localStorage.getItem('token'));

  private http = inject(HttpClient);

  checkStatusResource = rxResource({
    stream: () => this.checkStatus()
  });

  authStatus = computed<AuthStatus>(() => {
    if (this._authStatus() === 'checking')
      return 'checking';

    if (this._user())
      return 'authenticated';

    return 'not-authenticated';
  });

  user = computed<User | null>(() => this._user());
  token = computed<string | null>(() => this._token());
  isAdmin = computed(() => this._user()?.roles.includes('admin') ?? false);

  login(email: string, password: string): Observable<boolean> {
    return this.http.post<AuthResponse>(`${ BASE_URL }/auth/login`, {
      email,
      password
    }).pipe(
      map((resp) => this.handleSuccessfulAuth(resp)),
      catchError((error: any) => this.handleAuthError(error))
    );
  }

  register(fullName: string, email: string, password: string) {
    return this.http.post<AuthResponse>(`${ BASE_URL }/auth/register`, {
      fullName,
      email,
      password
    }).pipe(
      map((resp) => this.handleSuccessfulAuth(resp)),
      catchError((error: any) => this.handleAuthError(error))
    );
  }

  checkStatus(): Observable<boolean> {
    const token = localStorage.getItem('token');

    if (!token) {
      this.logout();
      return of(false);
    }

    return this.http.get<AuthResponse>(`${ BASE_URL }/auth/check-status`).pipe(
      map((resp) => this.handleSuccessfulAuth(resp)),
      catchError((error: any) => this.handleAuthError(error))
    );
  }

  logout() {
    this._user.set(null);
    this._token.set(null);
    this._authStatus.set('not-authenticated');

    localStorage.removeItem('token');
  }

  private handleSuccessfulAuth(resp: AuthResponse): boolean {
    this._user.set(resp.user);
    this._authStatus.set('authenticated');
    this._token.set(resp.token);
    
    localStorage.setItem('token', resp.token);

    return true;
  }

  private handleAuthError(error: any): Observable<boolean> {
    this.logout();

    return of(false);
  }
  
}
