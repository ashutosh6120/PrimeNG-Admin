import { Injectable, computed, signal } from '@angular/core';
import { Observable, delay, map, of, tap } from 'rxjs';
import { User } from '../interfaces/user.interface';
import { MOCK_CREDENTIALS, MOCK_USER } from '../constants/mock-user.constant';

const STORAGE_KEY = 'user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _currentUser = signal<User | null>(this.loadUser());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this._currentUser() !== null);

  login(username: string, password: string): Observable<User> {
    return of(null).pipe(
      delay(800),
      map(() => {
        if (username !== MOCK_CREDENTIALS.username || password !== MOCK_CREDENTIALS.password) {
          throw new Error('Invalid username or password');
        }
        return MOCK_USER;
      }),
      tap((user) => {
        this._currentUser.set(user);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      }),
    );
  }

  logout(): void {
    this._currentUser.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  private loadUser(): User | null {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  }
}