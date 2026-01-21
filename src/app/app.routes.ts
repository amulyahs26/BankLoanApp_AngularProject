import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { CustomerListComponent } from './pages/customer-list/customer-list.component';
import { LoanApplicationListComponent } from './pages/loan-application-list/loan-application-list.component';
import { NewLoanFormComponent } from './pages/new-loan-form/new-loan-form.component';
import { BankerListComponent } from './pages/banker-list/banker-list.component';
import { HomeComponent } from './pages/home/home.component';
import { MyLoansComponent } from './pages/myloans/myloans.component';
import { MyAccountComponent } from './pages/my-account/my-account.component';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';
import { adminGuard } from './guards/admin.guard';
import { ManageBankersComponent } from './pages/manage-bankers/manage-bankers.component';

export const routes: Routes = [
    {
        path:'',
        component:LoginComponent
    },
    {
        path:'home',
        component:HomeComponent,
        canActivate: [authGuard, roleGuard('customer')]
    },
    {
        path:'login',
        component:LoginComponent
    },
    {
        path:'customerlist',
        component:CustomerListComponent,
        canActivate: [authGuard, roleGuard('banker')]
    },
    {
        path:'loanapplicationlist',
        component:LoanApplicationListComponent,
        canActivate: [authGuard, roleGuard('banker')]
    },
    {
        path:'newloanform',
        component:NewLoanFormComponent,
        canActivate: [authGuard, roleGuard('customer')]
    },
    {
        path:'bankerlist',
        component:BankerListComponent,
        canActivate: [authGuard, roleGuard('banker')]
    },
    {
        path:'myloans',
        component:MyLoansComponent,
        canActivate: [authGuard, roleGuard('customer')]
    },
    {
        path:'myaccount',
        component:MyAccountComponent,
        canActivate: [authGuard, roleGuard('customer')]
    },
    {
        path:'managebankers',
        component:ManageBankersComponent,
        canActivate: [authGuard, roleGuard('banker'), adminGuard]
    }
];
