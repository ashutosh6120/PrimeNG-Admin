import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    return true;
  }
  return router.createUrlTree(['/dashboard']);

  // Why return createUrlTree instead of calling router.navigate() and returning false?
  // Returning a UrlTree tells the router to cancel this navigation and go there instead, in a single clean step. 
  // Calling navigate() from inside a guard starts a second navigation while the first is still running, which can cause odd bugs. 
  // The UrlTree way is the recommended one.
};
