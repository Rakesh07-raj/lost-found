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
import { Admin } from './components/admin/admin';
import { Profile } from './components/profile/profile';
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
      // Overview page
      { path: '', component: Overview },

      // Lists
      { path: 'lost', component: LostItemsList },
      { path: 'found', component: FoundItemsList },

      // ✅ LOST ITEM DETAIL PAGE
      { path: 'item/:id', component: LostItemDetail },

      // User activity
      { path: 'my-activity', component: MyActivity, canActivate: [authGuard] },
    ]
  },

  // 🔹 ADMIN - Updated to use new AdminComponent
  { 
    path: 'admin', 
    component: Admin, 
    // canActivate: [authGuard],
    // data: { role: 'admin' } 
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