import { CartComponent } from './Features/pages/cart/cart';
import { Routes } from '@angular/router';   
import { ForgetPassword } from './Features/authComponents/forget-password/forget-password';
import { ResetPassword } from './Features/authComponents/reset-password/reset-password';
import { AuthLayout } from './Features/layout/auth-layout/auth-layout';
import { ConfirmEmail } from './Features/authComponents/confirm-email/confirm-email';
import { Login } from './Features/authComponents/login/login';
import { Register } from './Features/authComponents/register/register';
import { ResendConfirmationEmail } from './Features/authComponents/resend-confirm-email/resend-confirm-email'; 
import { MainLayout } from './Features/layout/main-layout/main-layout'; 
import { checkTokenGuard } from './Core/guard/checkToken/check-token-guard'; 
import { authGuard } from './Core/guard/authGuard/auth-guard';
import { ProductComponent } from './Features/pages/product/product';
import { ProductDetails } from './Features/pages/product-details/product-details'; 
import { AdminGuard } from './Core/guard/AdminGuard/auth-guard'; 
import { UserProfileComponent } from './Features/pages/user-profile/user-profile';
import { AdminDashboard } from './Features/pages/admin-dashboard/admin-dashboard';

export const routes: Routes = [ 
    { path: '', redirectTo: '/product', pathMatch: 'full' },
 
    { 
        path: 'auth', 
        component: AuthLayout,
        children: [
            { path: 'login', component: Login, canActivate: [checkTokenGuard], title: 'Login' },
            { path: 'register', component: Register, canActivate: [checkTokenGuard], title: 'Register' },
            { path: 'confirm-email', component: ConfirmEmail, canActivate: [checkTokenGuard], title: 'Confirm Email' },
            { path: 'resend-confirm', component: ResendConfirmationEmail, canActivate: [checkTokenGuard], title: 'Resend Confirmation' },
            { path: 'forget', component: ForgetPassword, canActivate: [checkTokenGuard], title: 'Forget Password' },
            { path: 'reset', component: ResetPassword, canActivate: [checkTokenGuard], title: 'Reset Password' }, 
            { path: '', redirectTo: 'login', pathMatch: 'full' }
        ]
    },

    {
        path: 'admin-dashboard',
        component: AdminDashboard,
        canActivate: [authGuard, AdminGuard],
        title: 'Admin Dashboard'
    },

    {
        path: '', 
        component: MainLayout,
        children: [
            { path: 'product', component: ProductComponent, title: 'Products' }, 
            { path: 'productDetails/:id', component: ProductDetails, title: 'Product Details' },
            { path: 'cart', component: CartComponent, canActivate: [authGuard], title: 'Cart' },
            { path: 'user-profile', component: UserProfileComponent, canActivate: [authGuard], title: 'User Profile' },
            
            { path: 'home', redirectTo: 'product', pathMatch: 'full' }
        ]
    },
 
    { path: 'login', redirectTo: '/auth/login', pathMatch: 'full' },
     
    { path: '**', redirectTo: '/product', pathMatch: 'full' }
];