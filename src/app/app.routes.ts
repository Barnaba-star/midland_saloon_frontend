import { Routes } from '@angular/router';
import { posFullAccessGuard } from './pos/pos-role.guard';
import { settingsGuard, settingsManageGuard, settingsRootOnlyGuard, settingsScreenGuard } from './settings/settings-role.guard';
import { adminGuard, adminManageGuard, adminRootOnlyGuard, adminScreenLanding } from './admin/admin-role.guard';
import { canSee, canSeeArea, screenReady } from './Utils/services/screen-guard';
import { settingsScreenLanding } from './settings/settings-role.guard';

export const routes: Routes = [

  {
    path: 'settings',
    canActivate: [screenReady, settingsGuard, canSeeArea('menu.settings')],
    loadComponent: () => import('./settings/settings').then(m => m.Settings),
    children: [
      {
        // Jicho - the huduma this branch's camera computer reports (owner, 2026-12-31).
        path: 'jicho',
        canActivate: [settingsGuard],
        loadComponent: () => import('./pos/jicho/jicho').then(m => m.Jicho)
      },

      {
        path: 'users',
        canActivate: [settingsManageGuard, canSee('tab.settings.users', settingsScreenLanding)],
        loadComponent: () =>import('./settings/users-setting/users-setting').then(m => m.UsersSetting)
      },
      {
        // Main office's service catalog (owner, 2026-11-14).
        path: 'serviceCatalog',
        canActivate: [canSee('tab.settings.serviceCatalog', settingsScreenLanding)],
        loadComponent: () => import('./settings/service-catalog/service-catalog').then(m => m.ServiceCatalog)
      },
       {
        path: 'node',
        canActivate: [canSee('tab.settings.branch', settingsScreenLanding)],
        loadComponent: () =>import('./settings/node-setting/node-setting').then(m => m.NodeSetting)
      },
      {
        path: 'role',
        canActivate: [settingsManageGuard, canSee('tab.settings.role', settingsScreenLanding)],
        loadComponent: () =>import('./settings/role-setting/role-setting').then(m => m.RoleSetting)
      },
      {
        path: 'commission',
        canActivate: [canSee('tab.settings.commission', settingsScreenLanding)],
        loadComponent: () => import('./settings/commission-setting/commission-setting').then(m => m.CommissionSetting)
      },
      {
        path: 'permissions',
        canActivate: [settingsRootOnlyGuard, canSee('tab.settings.permissions', settingsScreenLanding)],
        loadComponent: () => import('./settings/permission-setting/permission-setting').then(m => m.PermissionSetting)
      },
       {
        path: 'configuration',
        canActivate: [settingsRootOnlyGuard, canSee('tab.settings.config', settingsScreenLanding)],
        loadComponent: () => import('./settings/configuration/configuration').then(m => m.Configuration)
      },
       {
        path: 'storage',
        canActivate: [settingsRootOnlyGuard, canSee('tab.settings.storage', settingsScreenLanding)],
        loadComponent: () => import('./settings/storage-setting/storage-setting').then(m => m.StorageSetting)
      },
      {
        // Muonekano: which menus, tabs and buttons each role sees (ROOT + MANAGE_SCREEN_ACCESS).
        path: 'screen',
        canActivate: [settingsScreenGuard, canSee('tab.settings.screen', settingsScreenLanding)],
        loadComponent: () => import('./settings/screen-access-setting/screen-access-setting').then(m => m.ScreenAccessSetting)
      },
    ]
  },
  {
    // The third area. Settings is how the system is configured; this is the
    // running of it - what branches are telling us, and what we publish back.
    path: 'admin',
    canActivate: [screenReady, adminGuard, canSeeArea('menu.admin')],
    loadComponent: () => import('./admin/admin').then(m => m.Admin),
    children: [
      {
        path: 'messages',
        canActivate: [canSee('tab.admin.messages', adminScreenLanding)],
        loadComponent: () => import('./admin/message-admin/message-admin').then(m => m.MessageAdmin)
      },
      {
        path: 'guidance',
        canActivate: [canSee('tab.admin.guidance', adminScreenLanding)],
        loadComponent: () => import('./admin/guidance-admin/guidance-admin').then(m => m.GuidanceAdmin)
      },
      {
        // Moved here from Settings: watching the platform, not configuring it.
        path: 'errors',
        canActivate: [canSee('tab.admin.errors', adminScreenLanding)],
        loadComponent: () => import('./settings/error-setting/error-setting').then(m => m.ErrorSetting)
      },
      {
        path: 'audit',
        canActivate: [canSee('tab.admin.audit', adminScreenLanding)],
        loadComponent: () => import('./settings/audit-setting/audit-setting').then(m => m.AuditSetting)
      },
      {
        path: 'expiring',
        canActivate: [canSee('tab.admin.expiring', adminScreenLanding)],
        loadComponent: () => import('./settings/expiring-setting/expiring-setting').then(m => m.ExpiringSetting)
      },
      {
        // Regions are platform-wide - still ROOT only.
        path: 'regions',
        canActivate: [adminRootOnlyGuard, canSee('tab.admin.regions', adminScreenLanding)],
        loadComponent: () => import('./settings/region-setting/region-setting').then(m => m.RegionSetting)
      },
      {
        // Money in (subscriptions) - ROOT and DIRECTOR only, not the ADMIN role.
        path: 'payments',
        canActivate: [adminManageGuard, canSee('tab.admin.payments', adminScreenLanding)],
        loadComponent: () => import('./settings/payment-setting/payment-setting').then(m => m.PaymentSetting)
      },
      {
        // Who gets paid what this month, in the shape it goes to a bank.
        // Same gate as Payments: it is the same money, listed by person.
        path: 'payroll',
        canActivate: [adminManageGuard, canSee('tab.admin.payroll', adminScreenLanding)],
        loadComponent: () => import('./settings/payroll-setting/payroll-setting').then(m => m.PayrollSetting)
      },
    ]
  },
{
  path: '',
  loadComponent: () => import('./landing/landing').then(m => m.Landing)
},
{
  // Download the Android app.
  path: 'app',
  loadComponent: () => import('./download/download').then(m => m.Download)
},
{
  path: 'login',
  loadComponent: () => import('./login/login').then(m => m.Login)
},
// A walk-in's own phone: no login, no guard (door QR, their ticket, their card).
{
  // A stylist's own commission card (their QR, owner 2026-11-14).
  path: 'kamisheni/:token',
  loadComponent: () => import('./public/staff-commission/staff-commission').then(m => m.StaffCommission)
},
{
  // The services QR: what this branch offers, prices, stylists.
  path: 'huduma/:token',
  loadComponent: () => import('./public/services-menu/services-menu').then(m => m.ServicesMenu)
},
{
  path: 'foleni/:token',
  loadComponent: () => import('./public/queue-join/queue-join').then(m => m.QueueJoin)
},
{
  path: 'tiketi/:token',
  loadComponent: () => import('./public/queue-ticket/queue-ticket').then(m => m.QueueTicket)
},
{
  path: 'kadi/:token',
  loadComponent: () => import('./public/customer-card/customer-card').then(m => m.CustomerCard)
},
// The salon TV on the wall, and one stylist's work - also no login.
{
  path: 'tv/:token',
  loadComponent: () => import('./public/salon-tv/salon-tv').then(m => m.SalonTv)
},
{
  // The QR on a paid bill's receipt: the bill and the office (owner, 2026-12-12).
  path: 'risiti/:billUid',
  loadComponent: () => import('./public/receipt-page/receipt-page').then(m => m.ReceiptPage)
},
{
  path: 'mhudumu/:doorToken/:staffUid',
  loadComponent: () => import('./public/stylist-page/stylist-page').then(m => m.StylistPage)
},
{
  path: 'dashboard',
  canActivate: [screenReady],
  loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard)
},

   {
    path: 'pos',
    canActivate: [screenReady, canSeeArea('menu.pos')],
    loadComponent: () => import('./pos/pos').then(m => m.Pos),
    children: [

      {
        path: 'saloonSetting',
        canActivate: [posFullAccessGuard, canSee('pos.setting', () => '/pos')],
        loadComponent: () =>import('./pos/saloon-setting/saloon-setting').then(m => m.SaloonSetting)
      },
      {
        path: 'saloonStaff',
        canActivate: [canSee('pos.staff', () => '/pos')],
        loadComponent:()=>import('./pos/saloon-staff/saloon-staff').then(m=>m.SaloonStaff)
      },
       {
        path: 'saloonService',
        canActivate: [canSee('pos.service', () => '/pos')],
        loadComponent:()=>import('./pos/saloon-service/saloon-service').then(m=>m.SaloonService)
      },
      {
        // The door queue (Foleni): walk-ins who joined by the door QR.
        path: 'saloonQueue',
        loadComponent:()=>import('./pos/saloon-queue/saloon-queue').then(m=>m.SaloonQueue)
      },
      {
        // Mashindano: the stylists' weekly board.
        path: 'saloonBoard',
        canActivate: [canSee('pos.board', () => '/pos')],
        loadComponent:()=>import('./pos/saloon-board/saloon-board').then(m=>m.SaloonBoard)
      },
       {
        path: 'saloonSales',
        canActivate: [canSee('pos.sales', () => '/pos')],
        loadComponent:()=>import('./pos/saloon-sales/saloon-sales').then(m=>m.SaloonSales)
      },
        {
        path: 'saloonReports',
        canActivate: [canSee('pos.reports', () => '/pos')],
        loadComponent:()=>import('./pos/saloon-reports/saloon-reports').then(m=>m.SaloonReports)
      },
      {
        // Jicho (owner, 2026-12-24): the camera computer - pairing code, chairs, cases. Notifications open here.
        path: 'jicho',
        canActivate: [canSee('pos.reports', () => '/pos')],
        loadComponent: () => import('./pos/jicho/jicho').then(m => m.Jicho)
      },
       {
        path: 'saloonStore',
        canActivate: [canSee('pos.store', () => '/pos')],
        loadComponent:()=>import('./pos/saloon-store/saloon-store').then(m=>m.SaloonStore)
      },
      {
        // No guard: raising a question and reading the guidance are open to
        // every POS role.
        path: 'saloonSupport',
        canActivate: [canSee('pos.support', () => '/pos')],
        loadComponent:()=>import('./pos/saloon-support/saloon-support').then(m=>m.SaloonSupport)
      },
      {
        path: 'saloonHelp',
        canActivate: [canSee('pos.help', () => '/pos')],
        loadComponent:()=>import('./pos/saloon-help/saloon-help').then(m=>m.SaloonHelp)
      },

    ]
  },

];
