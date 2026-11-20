import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { JwtHelperService } from '@auth0/angular-jwt';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { MainSidenavComponent } from '../component/main-sidenav-component/main-sidenav-component';
import { SidenavItem } from '../component/main-sidenav-component/model';
import { TitleAction } from '../component/title/title.component';
import { environment } from '../enviroments/environment';
import { Observable } from 'rxjs';
import { inject } from '@angular/core';
import { ScreenAccess } from './screen-access';
import { Response, ResponseList, ResponsePage } from '../models/responces';



@Injectable({
  providedIn: 'root'
})
export class Authentication {
constructor(private cookieService:CookieService, private http:HttpClient){}
private jwtHelper = new JwtHelperService();
/** Settings > Muonekano: menus and tabs a role does not see. */
readonly screen = inject(ScreenAccess);
private baseURL = environment.baseApiUrl
private profilePicURL = `${this.baseURL}/attachment`

 createHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    const token = this.cookieService.get('jwt_token');
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

setToken(token: string): void {
    this.cookieService.set('jwt_token', token, 7, '/');
    // A different user means different roles, so anything filtered against
    // the old token has to go.
    this.clearRoleCaches();
  }
 getToken(): string {
  const rawToken = this.cookieService.get('jwt_token');
  return rawToken?.replace(/^"(.*)"$/, '$1');
}


removeToken(): void {
  this.cookieService.delete('jwt_token');
  this.clearRoleCaches();
  this.screen.clear();
}

private clearRoleCaches(): void {
  this.filteredMenuCache = new WeakMap<SidenavItem[], { hidden: ReadonlySet<string>; items: SidenavItem[] }>();
  this.filteredTitleCache = new WeakMap<TitleAction[], { hidden: ReadonlySet<string>; items: TitleAction[] }>();
}

getUsername(): string {
  const token = this.getToken();
  if (!token) {
    console.log('No Token Found');
    return '';
  }
  const decodedToken = this.jwtHelper.decodeToken(token);
  const username = decodedToken.sub;
  console.log('Username:', username);
  return username;
}

/** The signed-in user's uid (token claim userUID). */
getUserUid(): string {
  const token = this.getToken();
  if (!token) return '';
  return this.jwtHelper.decodeToken(token)?.userUID ?? '';
}

getFullName(): string {
  const token = this.getToken();
  if (!token) {
    console.log('No Token Found');
    return '';
  }
  const decodedToken = this.jwtHelper.decodeToken(token);
  const fullName = decodedToken.fullName;
  console.log('Full Name:', fullName);
  return fullName;
}

getEmail(): string {
  const token = this.getToken();
  if (!token) {
    console.log('No Token Found');
    return '';
  }
  const decodedToken = this.jwtHelper.decodeToken(token);
  const email = decodedToken.email;
  console.log('Email:', email);
  return email;
}



getRoles(): string {
  const token = this.getToken();
  if (!token) {
    return '';
  }
  const decodedToken = this.jwtHelper.decodeToken(token);
  const roles = decodedToken.roles;
  //console.log('Decoded roles:', roles);
  if (Array.isArray(roles)) {
    return roles.join(', ');
  } else if (typeof roles === 'string') {
    return roles;
  } else if (roles && typeof roles === 'object') {
    return roles.name || roles.role || '';
  } else {
    return '';
  }
}

hasRole(role: string): boolean {
  const roles = this.getRoles();
  if (Array.isArray(roles)) {
    return roles.includes(role);
  }
  return roles.split(', ').includes(role);
}

/**
 * True while the account is still on the password that was texted to it.
 * The backend reads the same claim and refuses everything but the change
 * itself, so this only decides where to send them - it is not the lock.
 */
mustChangePassword(): boolean {
  const token = this.getToken();
  if (!token) {
    return false;
  }
  const decodedToken = this.jwtHelper.decodeToken(token);
  return decodedToken?.mustChangePassword === true;
}

getUserUID():string{
 const token = this.getToken();
  if (!token) {
    console.log('No Token Found');
    return '';
  }
  const decodedToken = this.jwtHelper.decodeToken(token);
  const userUID = decodedToken.userUID;
  console.log('User UID:', userUID);
  return userUID;
}

getBranchUID():string{
 const token = this.getToken();
  if (!token) {
    console.log('No Token Found');
    return '';
  }
  const decodedToken = this.jwtHelper.decodeToken(token);
  const branchUID = decodedToken.branchUID;
  console.log('User UID:', branchUID);
  return branchUID;
}

getPermissions():string{
  const token = this.getToken();
  if(!token){
    return '';
  }
  const decodedToken = this.jwtHelper.decodeToken(token);
  const permissions:string[] =  decodedToken.permissions;
  const permissionsAsString = permissions.join();
  console.log('Permissions', permissions);
  return permissionsAsString;
}

getTenantId(): string {
  const token = this.getToken();
  if (!token) {
    console.log('No Token Found');
    return '';
  }
  const decodedToken = this.jwtHelper.decodeToken(token);
  const tenantId = decodedToken.tenantId;
  console.log('Username:', tenantId);
  return tenantId;
}

getActions():string{
  const token = this.getToken();
  if(!token){
    return '';
  }
  const decodedToken = this.jwtHelper.decodeToken(token);
  const actions:string[] =  decodedToken.actions;
  const actionsAsString = actions.join();
  console.log('Actions', actions);
  return actionsAsString;
}

getPersonnelName():string{
  const token = this.getToken();
  if(!token){
    return '';
  }
  const decodedToken = this.jwtHelper.decodeToken(token);
  const personnelUID:string =  decodedToken.personnelUID;
  console.log('Personnel Uid', personnelUID);
  return personnelUID;
}



// Both of these are called straight from templates, so they run on every
// change detection pass. Returning a fresh array each time made every pass
// look like a changed @Input to the component being fed - which is what sent
// app-title2 into an endless ngOnChanges loop (NG0103). The result only
// depends on the caller's own (fixed) array and the roles in the token, so
// it is cached against that array.
// The cache also remembers which hidden-keys set (Settings > Muonekano) it
// was made against; reading the signal here makes the calling template
// follow it when it changes.
private filteredMenuCache = new WeakMap<SidenavItem[], { hidden: ReadonlySet<string>; items: SidenavItem[] }>();
private filteredTitleCache = new WeakMap<TitleAction[], { hidden: ReadonlySet<string>; items: TitleAction[] }>();

filteredMenuItems(menuItems:SidenavItem[]): SidenavItem[] {
  const hidden = this.screen.hidden();
  const cached = this.filteredMenuCache.get(menuItems);
  if (cached && cached.hidden === hidden) {
    return cached.items;
  }

  const filtered = menuItems
    .filter(item =>
      (!item.roles || item.roles.some(role => this.hasRole(role))) && !(item.screen && hidden.has(item.screen))
    )
    .map(item => ({
      ...item,
      children: item.children?.filter(child =>
        (!child.roles || child.roles.some(role => this.hasRole(role))) && !(child.screen && hidden.has(child.screen))
      )
    }))
    .filter(item =>
      !item.children || item.children.length > 0 || item.route
    );

  this.filteredMenuCache.set(menuItems, { hidden, items: filtered });
  return filtered;
}

filteredTitleActions(titles: TitleAction[]): TitleAction[] {
  const hidden = this.screen.hidden();
  const cached = this.filteredTitleCache.get(titles);
  if (cached && cached.hidden === hidden) {
    return cached.items;
  }

  const filtered = titles.filter(title =>
    (!title.roles || title.roles.some(role => this.hasRole(role))) && !(title.screen && hidden.has(title.screen))
  );

  this.filteredTitleCache.set(titles, { hidden, items: filtered });
  return filtered;
}

loadProfilePic(uid: string):Observable<Response<any>>{
 return this.http.get<Response<any>>(`${this.profilePicURL}/loadProfilePic/${uid}`)
}
private heartbeatInterval: any;

heartbeat(): Observable<any> {
  return this.http.post(
    `${this.baseURL}/setting/heartbeat`,
    {},
    {
      headers: this.createHeaders()
    }
  );
}

/**
 * "I'm here" every 30 s while signed in - what the Online Users list counts
 * (anyone seen in the last 2 minutes). The first beat goes at once, and it is
 * started on every page load with a token, not only at sign-in - a reload
 * used to leave the user looking offline.
 */
startHeartbeat(): void {
  this.stopHeartbeat();
  const beat = () => {
    if (!this.getToken()) {
      this.stopHeartbeat();
      return;
    }
    this.heartbeat().subscribe({ error: () => {} });
  };
  beat();
  this.heartbeatInterval = setInterval(beat, 30000);
}

stopHeartbeat(): void {
  if (this.heartbeatInterval) {
    clearInterval(this.heartbeatInterval);
    this.heartbeatInterval = null;
  }
}



}
