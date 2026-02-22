import { Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { authGuard } from './guards/auth.guard';
import { redirectIfAuthGuard } from './guards/redirect-if-auth.guard';

import { SignIn } from './components/signIn/SignIn';
import { SignUp } from './components/signUp/signUp';
import { Home } from './components/home/home';
import { About } from './components/about/about';
import { Submit } from './components/submit/submit';
import { Profile } from './components/profile/profile';
import { Admin } from './components/admin/admin';
import { AdminLostItems } from './components/admin/admin-lost-items/admin-lost-items';
import { AdminFoundItems } from './components/admin/admin-found-items/admin-found-items';
import { AdminUsers } from './components/admin/admin-users/admin-users';
import { AdminDashboard } from './components/admin/admin-dashboard/admin-dashboard';
import { Overview } from './components/lost-found/overview/overview';
import { LostItemsList } from './components/lost-found/lost-items-list/lost-items-list';
import { FoundItemsList } from './components/lost-found/found-items-list/found-items-list';
import { MyActivity } from './components/lost-found/my-activity/my-activity';
import { LostItemDetail } from './components/lost-found/lost-item-detail/lost-item-detail';

export const routes: Routes = [
  // 🔹 AUTH ROUTES
  { path: 'signin', component: SignIn, canActivate: [redirectIfAuthGuard] },
  { path: 'signup', component: SignUp, canActivate: [redirectIfAuthGuard] },

  // 🔹 PUBLIC ROUTES
  { path: '', component: Home },
  { path: 'about', component: About },

  // 🔹 PROTECTED ROUTES
  { path: 'submit', component: Submit, canActivate: [authGuard] },

  // 🔹 LOST & FOUND MODULE
  {
    path: 'lost-found',
    children: [
      { path: '', component: Overview },
      { path: 'lost', component: LostItemsList },
      { path: 'found', component: FoundItemsList },
      { path: 'item/:id', component: LostItemDetail },
      { path: 'my-activity', component: MyActivity, canActivate: [authGuard] },
    ],
  },

  // 🔹 ADMIN ROUTES
  {
    path: 'admin',
    component: Admin,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        component: AdminDashboard,
      },
      {
        path: 'lost-items',
        component: AdminLostItems,
      },
      {
        path: 'found-items',
        component: AdminFoundItems,
      },
      {
        path: 'users',
        component: AdminUsers,
      },
    ],
  },

  // 🔹 USER PROFILE
  { path: 'profile', component: Profile, canActivate: [authGuard] },

  // 🔹 FALLBACK
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
