import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, inject } from "@angular/core";
import { Router, RouterOutlet, ActivatedRoute, NavigationEnd  } from '@angular/router';
import { SidenavItem } from '../Utils/component/main-sidenav-component/model';
import { MainSidenavComponent } from "../Utils/component/main-sidenav-component/main-sidenav-component";
import { filter } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { Authentication } from '../Utils/services/authentication';
import { MainSidenav2 } from "../Utils/component/main-sidenav2/main-sidenav2";
import { TranslatePipe } from '@ngx-translate/core';
import { SETTINGS_MANAGE_ROLES, SETTINGS_ROLES, SETTINGS_ROOT_ONLY_ROLES, canManageScreens, settingsScreenLanding } from './settings-role.guard';

@Component({
  selector: 'app-settings',
  imports: [RouterOutlet,  CommonModule, MainSidenav2, TranslatePipe],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings implements OnInit{
constructor(private router: Router, private route: ActivatedRoute, private visibility:Authentication,
  private cdr: ChangeDetectorRef) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.checkIfHome();
        this.cdr.markForCheck();
      });
}
  ngOnInit(): void {
    // STAFF can't open Role, so land everyone on their own first section.
    this.router.navigate([
        settingsScreenLanding(this.visibility, this.visibility.screen)
      ]);
  }

isHome = true;
// ROOT sees every section; DIRECTOR sees Role, Branch and Users; STAFF
// only sees Branch.
private readonly settingsRoles = SETTINGS_ROLES;
private readonly manageRoles = SETTINGS_MANAGE_ROLES;
private readonly rootOnlyRoles = SETTINGS_ROOT_ONLY_ROLES;
menuItems: SidenavItem[] = [
      { label: 'SETTINGS_MENU.JICHO', icon: 'more', route: '/settings/jicho', roles: this.settingsRoles },
      {
        label: 'SETTINGS_MENU.ROLE',
        icon: 'role',
        route: '/settings/role',
        screen: 'tab.settings.role',
        roles: this.manageRoles
      },
      {
        label: 'SETTINGS_MENU.BRANCH',
        icon: 'office',
        route: '/settings/node',
        screen: 'tab.settings.branch',
        roles: this.settingsRoles
      },
      {
        label: 'SETTINGS_MENU.USERS',
        icon: 'user',
        route: '/settings/users',
        screen: 'tab.settings.users',
        roles: this.manageRoles
      },
      {
        // Main office's service catalog (owner, 2026-11-14, as BaronixTZ's drinks).
        label: 'SETTINGS_MENU.SERVICE_CATALOG',
        icon: 'service',
        route: '/settings/serviceCatalog',
        screen: 'tab.settings.serviceCatalog',
        roles: this.settingsRoles
      },
      {
        label: 'SETTINGS_MENU.COMMISSION',
        icon: 'commission',
        route: '/settings/commission',
        screen: 'tab.settings.commission',
        // STAFF see it too, but the backend narrows it to their own earnings
        roles: this.settingsRoles
      },
      {
        label: 'SETTINGS_MENU.PERMISSIONS',
        icon: 'permission',
        route: '/settings/permissions',
        screen: 'tab.settings.permissions',
        roles: this.rootOnlyRoles
      },


   {
        label: 'SETTINGS_MENU.CONFIG',
        icon: 'setting',
        route: '/settings/configuration',
        screen: 'tab.settings.config',
        roles: this.rootOnlyRoles
      },
       {
        label: 'SETTINGS_MENU.STORAGE',
        icon: 'save',
        route: '/settings/storage',
        screen: 'tab.settings.storage',
        roles: this.rootOnlyRoles
      },
      ...(canManageScreens(inject(Authentication)) ? [{
        // Muonekano: which menus, tabs and buttons each role sees.
        label: 'SETTINGS_MENU.SCREEN',
        icon: 'permission',
        route: '/settings/screen',
        screen: 'tab.settings.screen',
      }] : [])
];

getItems(menu: SidenavItem[]){
return this.visibility.filteredMenuItems(menu);
}



 goToNode() {
    this.router.navigate(['node']);
}

  private checkIfHome() {
    this.isHome = this.route.firstChild === null;
  }

}
