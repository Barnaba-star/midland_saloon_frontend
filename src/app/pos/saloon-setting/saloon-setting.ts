import { ScreenCanDirective } from '../../Utils/services/screen-can.directive';
import { StatusKeyPipe } from '../status-key.pipe';
import { ServiceCatalogPick } from '../service-catalog-pick/service-catalog-pick';
import { BranchCatalogService, ServiceCatalogApi } from '../../settings/service-catalog/service-catalog-api';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { OtherSplit } from '../other-split/other-split';
import { ServicesQrSetting } from '../services-qr-setting/services-qr-setting';
import { QueueCardSetting } from '../queue-card-setting/queue-card-setting';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { TitleAction, Title2 } from "../../Utils/component/title2/title2";
import { Authentication } from '../../Utils/services/authentication';
import { MatIconModule } from "@angular/material/icon";
import { FormField } from '../../Utils/models/form-field';
import { CommissionDTO, SaloonServiceData, SaloonServiceDTO, UserTableData } from '../SaloonModel';
import { ServiceSaloonMethod } from '../service-saloon-method';
import { AlertService } from '../../Utils/services/alert';
import { RecordtableComponent } from "../../Utils/component/recordtable/recordtable";
import { PageableParam, TableColumn } from '../../Utils/models/responces';
import { MatTableDataSource } from '@angular/material/table';
import { TableComponent } from "../../Utils/component/table/table";
import { MatDialog } from '@angular/material/dialog';
import { DialogComponent } from '../../Utils/component/dialog/dialog';
import { ServiceDetailsDialogComponent } from '../../Utils/component/dialogs/service-details-dialog-component/service-details-dialog-component';
import { EditCommissionDialogComponent } from '../../Utils/component/dialogs/edit-commission-dialog-component/edit-commission-dialog-component';
import { error } from 'console';
import { DeleteConfirmationComponent } from '../../Utils/component/dialogs/delete-confirmation-component/delete-confirmation-component';
import { UserRoleDialogComponent } from '../../Utils/component/dialogs/user-role-dialog-component/user-role-dialog-component';
import { ActivationCodeDialogComponent } from '../../Utils/component/dialogs/activation-code-dialog-component/activation-code-dialog-component';
import { SelectStaffDialogComponent } from '../../Utils/component/dialogs/select-staff-dialog-component/select-staff-dialog-component';
import { UserService } from '../../settings/users-setting/user-service';
import { AssignUserRoleDTO, UserDTO } from '../../settings/users-setting/user-model';
import { CommonModule, DecimalPipe, UpperCasePipe } from '@angular/common';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { MatMenuModule } from "@angular/material/menu";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatButtonModule } from "@angular/material/button";
import { EmptyStateComponent } from '../../Utils/component/empty-state/empty-state';
import { ComfirmDialogComponent } from '../../Utils/component/comfirm-dialog/comfirm-dialog';

export interface SaloonServiceEntity {
  uid?: string;
  serviceName?: string;
  serviceCode?: string;
  status?: string;
  description?: string;
  commissionType?: string;
  commissionValue?: number;
  duration?: number;
  price?: number;
  updatedAt?: string | null;
  usageType?:string;
}

@Component({
  selector: 'app-saloon-setting',
  imports: [ScreenCanDirective, StatusKeyPipe, 
    OtherSplit, QueueCardSetting, ServicesQrSetting, EmptyStateComponent,Title2, MatIconModule, RecordtableComponent, DecimalPipe, UpperCasePipe, CommonModule, FormsModule, MatMenuModule, MatPaginator, MatButtonModule, TranslatePipe, MatTooltipModule],
  templateUrl: './saloon-setting.html',
  styleUrl: './saloon-setting.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SaloonSetting implements OnInit{
// Templates can't see the global `Math` object directly — expose it
// here so `Math.min(...)` in saloon-setting.html resolves.
protected readonly Math = Math;

changePage(arg0: number) {
throw new Error('Method not implemented.');
}
changePageSize($event: Event) {
throw new Error('Method not implemented.');
}

  saloonServiceInfo:Boolean=false;
  saloonServiceAddForm:Boolean=false;
  constructor(
    private visibility: Authentication, private service: ServiceSaloonMethod, private alertService: AlertService, private cdr: ChangeDetectorRef,
    private dialog:MatDialog, private saloonService:ServiceSaloonMethod, private userService: UserService,
    private translate: TranslateService,
    private catalogApi: ServiceCatalogApi
  ) { }
  ngOnInit(): void {
    // Services first, unless Settings > Muonekano hides it for this role.
    const visible = this.getTitled(this.titleActions).map(a => a.title);
    const first = visible.includes('SALON.SERVICE') ? 'SALON.SERVICE' : visible[0];
    if (first) this.onAction(first);
  }
  selectedSetting = '';
  titleActions: TitleAction[] = [
    {
      icon: 'person2',
      title: 'SALON.STAFF',
      screen: 'tab.posSetting.users',
      roles: ['ROOT', 'STAFF', 'DIRECTOR', 'CEO', 'MANAGER', 'CASHIER']
    },
    {
      icon: 'service',
      title: 'SALON.SERVICE',
      screen: 'tab.posSetting.service',
      roles: ['ROOT', 'STAFF', 'DIRECTOR', 'CEO', 'MANAGER', 'CASHIER']
    },

    {
      icon: 'commission',
      title: 'SALON.COMMISSION',
      screen: 'tab.posSetting.commission',
      roles: ['ROOT', 'STAFF', 'DIRECTOR', 'CEO', 'MANAGER', 'CASHIER']
    },
    {
      // Only the CEO decides what the Other commission pays for.
      icon: 'pay',
      title: 'SALON.OTHER_SPLIT',
      screen: 'tab.posSetting.otherSplit',
      roles: ['DIRECTOR', 'CEO']
    },
    {
      // The door QR queue and the customer card's reward rule - the CEO's call.
      icon: 'team',
      title: 'SALON.QUEUE_CARD',
      screen: 'tab.posSetting.queueCard',
      roles: ['ROOT', 'DIRECTOR', 'CEO']
    },
    {
      // The services QR to print: guests scan it and see services + prices.
      icon: 'service',
      title: 'SALON.SERVICES_QR',
      screen: 'tab.posSetting.servicesQr',
      roles: ['ROOT', 'DIRECTOR', 'CEO']
    }
  ];

  getTitled(title: TitleAction[]): TitleAction[] {
    return this.visibility.filteredTitleActions(title);
  }

  onAction(action: string) {
  this.selectedSetting = action;
 if (action === 'SALON.SERVICE') {
  this.saloonServiceInfo=false;
  this.saloonServiceAddForm=false;
  this.serviceDataSource.data=[];
  this.findSaloonServicePage();
  this.addCommission=false;

 }
  if (action === 'SALON.COMMISSION') {
  this.addCommission=false;
  this.findCommissionPage();

 }
 if(action === 'SALON.STAFF'){
  this.findUserPageByBranch();

 }
}
serviceFields:FormField[] = [
  {
    name: 'serviceName',
    type: 'text',
    label: 'POS_T.SERVICE.NAME',
    placeholder: 'POS_T.SERVICE.ENTER_NAME',
    required: true,
  },
  {
    name: 'price',
    type: 'number',
    label: 'COMMON.PRICE',
    placeholder: 'POS_T.SERVICE.ENTER_PRICE',
    required: true,
  },
  {
    name: 'duration',
    type: 'number',
    label: 'POS_T.SERVICE.DURATION_MINUTES',
    placeholder: 'POS_T.SERVICE.ENTER_DURATION',
    required: true,
  },
   {
    name: 'status',
    type: 'select',
    placeholder: 'POS_T.SERVICE.CHOOSE_STATUS',
    required: true,
    options: [
      { value: 'active', label: 'COMMON.ACTIVE' },
      { value: 'Not Active', label: 'COMMON.INACTIVE' }
    ]
  },
    {
    name: 'description',
    type: 'textarea',
    label: 'COMMON.DESCRIPTION',
    placeholder: 'POS_T.SERVICE.ENTER_DESCRIPTION',
    required: true,

  },

]

serviceFieldsEdit:FormField[] = [
  {
    name: 'serviceName',
    type: 'text',
    placeholder: 'POS_T.SERVICE.ENTER_NAME',
    required: true,
  },
  {
    name: 'price',
    type: 'number',
    placeholder: 'POS_T.SERVICE.ENTER_PRICE',
    required: true,
  },
  {
    name: 'duration',
    type: 'number',
    placeholder: 'POS_T.SERVICE.ENTER_DURATION',
    required: true,
  },
    {
    name: 'status',
    type: 'select',
    placeholder: 'POS_T.SERVICE.CHOOSE_STATUS',
    required: true,
    options: [
      { value: 'active', label: 'COMMON.ACTIVE' },
      { value: 'Not Active', label: 'COMMON.INACTIVE' }
    ]
  },
    {
    name: 'description',
    type: 'textarea',
    placeholder: 'POS_T.SERVICE.ENTER_DESCRIPTION',
    required: true,

  },

]

saloonServiceEntity: SaloonServiceEntity = {};
saloonServiceList: SaloonServiceEntity[] = [];
serviceColumns: {
  field: string;
  header: string;
  icon?: string;
  iconPosition?: 'left' | 'right';
  iconColor?: string;
  cellColors?: {
    [value: string]: {
      background: string;
      color: string;
    };
  };
}[] = [
  {
    field: 'serviceName',
    header: 'COMMON.SERVICE',
    icon: 'more',
    iconPosition: 'left',
    iconColor: '#2b2118'
  },
  {
    field: 'serviceCode',
    header: 'COMMON.CODE'
  },
  {
    field: 'price',
    header: 'COMMON.PRICE',
    icon: 'more',
    iconPosition: 'left',
    iconColor: '#28a745'
  },
  {
    field: 'duration',
    header: 'COMMON.DURATION',
    icon: 'more',
    iconPosition: 'left',
    iconColor: '#6c757d'
  },
  {
    field: 'status',
    header: 'COMMON.STATUS'
  }
];
/** System services this branch does not offer yet - ticked above its own list (owner, 2026-11-14). */
catalogMissing: BranchCatalogService[] = [];
catalogTick = new Set<string>();

loadCatalogMissing(){
  this.catalogApi.forBranch().subscribe({
    next: (r) => {
      this.catalogMissing = (r.data || []).filter((c) => !c.added);
      this.catalogTick = new Set([...this.catalogTick].filter((u) => this.catalogMissing.some((c) => c.uid === u)));
      this.cdr.markForCheck();
    },
    error: () => {},
  });
}

toggleCatalog(uid: string){
  const next = new Set(this.catalogTick);
  next.has(uid) ? next.delete(uid) : next.add(uid);
  this.catalogTick = next;
}

/** Endelea: the ticked system services straight at their prices. */
pricesForTicked(){
  this.openServiceCatalog([...this.catalogTick]);
}

/** The main office's services, from the Huduma page's own button (or with the ticked ones). */
openServiceCatalog(preselected: string[] = []){
  this.saloonServiceInfo=false;
  this.dialog.open(ServiceCatalogPick, { width: '760px', maxWidth: '96vw', autoFocus: false, data: { preselected } })
    .afterClosed().subscribe((r?: number | 'manual') => {
      if (r && r !== 'manual') {
        this.alertService.show('success', this.translate.instant('SERVICE_CATALOG.DONE', { n: r }));
        this.catalogTick = new Set();
        this.findSaloonServicePage();
      }
      this.cdr.markForCheck();
    });
}

/**
 * Ongeza Huduma (owner 2026-11-14): the system's services first - the ones
 * this branch has come ticked, so nothing is added twice; "Ongeza mwenyewe"
 * (or an empty list) opens the form for one that is not there.
 */
onAddService(){
  this.saloonServiceInfo=false;
  this.dialog.open(ServiceCatalogPick, { width: '760px', maxWidth: '96vw', autoFocus: false, data: { offerManual: true } })
    .afterClosed().subscribe((r?: number | 'manual') => {
      if (r === 'manual') this.onAddServiceManual();
      else if (r) {
        this.alertService.show('success', this.translate.instant('SERVICE_CATALOG.DONE', { n: r }));
        this.findSaloonServicePage();
      }
      this.cdr.markForCheck();
    });
}

/** The form for a service that is not in the system's list. */
onAddServiceManual(){
  this.saloonServiceInfo=false;
  const dialogRef = this.dialog.open(DialogComponent, {
    width: '720px',
    maxWidth: '95vw',
    autoFocus: false,
    data: {
      formTitle: 'SERVICE.ADD',
      fields: this.serviceFields,
    },
  });

  dialogRef.afterClosed().subscribe((data) => {
    if (data) {
      this.submitServiceForm(data);
    }
    this.cdr.markForCheck();
  });
}
submitServiceForm(data: any) {
    this.saloonServiceAddForm=false;
    this.saloonServiceInfo=false;
  const saloonServiceDTO:SaloonServiceDTO={
    serviceName: data.serviceName,
    price: data.price,
    duration: data.duration,
    status: data.status,
    description: data.description,
    // serviceCode: the system gives it (H001...); usage type left off (2026-11-14).
  }
  console.log('Service DTO:', saloonServiceDTO);
  this.service.saveSaloonEntity(saloonServiceDTO).subscribe({
    next: (response) => {
      if(response){
        this.alertService.show('success', 'POS_T.SERVICE.SAVED');
        this.findSaloonServicePage();
        console.log('Service saved successfully:', response.data);
        this.cdr.markForCheck();
      }
    },
    error: (error) => {
      console.error('Error saving service:', error);
    }
  })
  }


   onViewRecord(row: any) {
    this.dialog.open(ServiceDetailsDialogComponent, {
      width: '480px',
      maxWidth: '95vw',
      data: row,
    });
   }

   param:PageableParam = {
    page: 0,
    size: 5,
  }
  onPageChange(newPage: number) {
    this.param.page = newPage;
  }


serviceDataSource = new MatTableDataSource<SaloonServiceEntity>([]);
serviceEditUID:string='';
tableConfig = {
  displayedColumns: [
    { field: 'serviceName', header: 'POS_T.SERVICE.NAME' },
    { field: 'serviceCode', header: 'POS_T.SERVICE.CODE' },
    { field: 'price', header: 'COMMON.PRICE' },
    { field: 'duration', header: 'COMMON.DURATION' },
    { field: 'status', header: 'COMMON.STATUS' }
  ] as TableColumn[]
};

findSaloonServicePage() {
  this.saloonServiceAddForm = false;
  this.saloonServiceInfo = false;
  this.saloonServiceEntity = {};

  this.param = {
    page: this.page,
    size: this.size
  };

  this.service.findSaloonServicePage(this.param).subscribe({
    next: (response) => {
      if (response) {
        this.serviceDataSource.data = response.data || [];

        // Pagination information kutoka backend
        this.totalElements = response.totalElements || 0;
        this.totalPages = response.totalPages || 0;

        console.log('Page:', this.page);
        console.log('Size:', this.size);
        console.log('Total Elements:', this.totalElements);
        console.log('Total Pages:', this.totalPages);
        console.log('Services:', this.serviceDataSource.data);

        this.cdr.detectChanges();
      }
    },

    error: (error) => {
      console.error('Error fetching saloon service page:', error);
    }
  });
}

previousPage() {
  if (this.page > 0) {
    this.page--;
    this.findSaloonServicePage();
  }
}

nextPage() {
  if (this.page < this.totalPages - 1) {
    this.page++;
    this.findSaloonServicePage();
  }
}



   onEditRecord(row: any) {
    console.log('Edit record:', row);
    this.serviceEditUID = row.uid
        const dialogRef = this.dialog.open(DialogComponent, {
          width: '1200px',
          data: {
            formTitle: 'POS_T.SERVICE.UPDATE',
            fields: this.serviceFieldsEdit,
            formData: [row],
          },
        });

        dialogRef.afterClosed().subscribe((result) => {
          if (!result) return;
           console.log('Updated form data:', result);
              const saloonServiceDTO:SaloonServiceDTO={
              uid: this.serviceEditUID,
              serviceName: result.serviceName,
              price: result.price,
              duration: result.duration,
              status: result.status,
              description: result.description,
            }
            console.log('Service Edited Value is:', saloonServiceDTO);
              this.service.saveSaloonEntity(saloonServiceDTO).subscribe({
                  next: (response) => {
                    if(response){
                      this.alertService.show('success', 'POS_T.SERVICE.UPDATED');
                      this.findSaloonServicePage();
                      this.cdr.markForCheck();
                    }
                  },
                  error: (error) => {
                    console.error('Error saving service:', error);
                  }
                })
          });


   }
   onDeleteRecord(row:any){
    const dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      width: '420px',
      maxWidth: '95vw',
      disableClose: true,
      data: {
        itemName: row.serviceName || row.serviceCode || this.translate.instant('COMMON.SERVICE'),
      },
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.deleteService(row.uid);
      }
    });
   }

    private deleteService(serviceUID: string): void {
    this.service.deleteServiceSaloonByUID(serviceUID).subscribe({
      next:(res)=>{
        if(res){
          console.log('Service Deleted Successfully', res.data);
          this.alertService.show('success', 'POS_T.SERVICE.DELETED');
          this.findSaloonServicePage();
          this.cdr.markForCheck();
        }
      },
      error:(error)=>{
        console.error('Error Occurred', error)
        this.alertService.show('error', 'POS_T.SERVICE.DELETE_FAILED');
      }
    })
   }



   /****
    * ************************************************************************** COMMISSIONS METHODS*****************************************************************
    */

   addCommission:Boolean=false;
   configureCommission:Boolean=false;
   selectedService:Boolean=false;
   saloonServiceData:SaloonServiceData={};
addCommissionForm: FormField[] = [
  {
    name: 'serviceName',
    type: 'select',
    placeholder: 'COMMON.SERVICE',
    required: true,
    options: []
  }
];

findSaloonServiceList() {
  this.addCommission = true;
   this.selectedService=false;
   this.commissionDataSource=[];
  this.saloonService.findSaloonServiceList().subscribe({
    next: (res) => {
      console.log('Service Founds', res.data)
this.addCommissionForm[0].options = (res.data ?? []).map((service: any) => ({
  label: service.serviceName,
  value: service.uid
}));
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Error Occurred', error);
      this.alertService.show('error', 'POS_T.SERVICE.LOAD_FAILED');
    }
  });
}

    onAddCommission(){
      this.commissionDataSource=[];
    this.selectedService=false;
    const dialogRef = this.dialog.open(DialogComponent, {
      width: '1200px',
      data:{
        formTitle: 'SETTING_PAGE.CHOOSE_SERVICE',
        fields: this.addCommissionForm,
      }

    });
     dialogRef.afterClosed().subscribe((result) => {
          if (!result) return;
          console.log('Commission Selected', result)
          this.saloonService.findSaloonServiceByUID(result.serviceName).subscribe({
            next:(res)=>{
              if(res){
                console.log('Service By UID', res.data);
                this.saloonServiceData=res.data;
                this.selectedService=true;
                this.cdr.detectChanges();
              }
            },
             error: (error) => {
      console.error('Error Occurred', error);
      this.alertService.show('error', 'POS_T.SERVICE.LOAD_FAILED');
    }
          })
     })
   }


servicePrice = 0;
remainingAmount = 0;

commissionRows = [
  { name: 'POS_T.COMMISSION.STAFF', code: 'STF', amount: 0, percentage: 0 },
  { name: 'POS_T.COMMISSION.OWNER', code: 'OWN', amount: 0, percentage: 0 },
  { name: 'COMMISSION_BREAKDOWN.MAINTENANCE', code: 'MTN', amount: 0, percentage: 0 },
  { name: 'POS_T.COMMISSION.TRA', code: 'TRA', amount: 0, percentage: 0 },
  { name: 'COMMISSION_BREAKDOWN.EMERGENCY', code: 'EMG', amount: 0, percentage: 0 },
  { name: 'COMMISSION_BREAKDOWN.OTHERS', code: 'OTH', amount: 0, percentage: 0 },
  { name: 'COMMISSION_BREAKDOWN.RENT', code: 'RT', amount: 0, percentage: 0 },
  { name: 'COMMISSION_BREAKDOWN.LOAN', code: 'LN', amount: 0, percentage: 0 },
  { name: 'COMMISSION_BREAKDOWN.LUKU', code: 'LK', amount: 0, percentage: 0 },
  { name: 'COMMISSION_BREAKDOWN.WATER', code: 'WTR', amount: 0, percentage: 0 },
  { name: 'COMMISSION_BREAKDOWN.STOCK_PURCHASE', code: 'SP', amount: 0, percentage: 0 }
];

calculateCommission(row: any) {
  const price = Number(this.saloonServiceData.price) || 0;
  const amount = Number(row.amount) || 0;

  row.percentage = price > 0
    ? (amount / price) * 100
    : 0;

  this.remainingAmount = price -
    this.commissionRows.reduce(
      (total, item) => total + (Number(item.amount) || 0),
      0
    );
}

saveCommission() {

  const commission: CommissionDTO = {
    saloonServiceUID: this.saloonServiceData.uid,

    staffPercent:
      this.commissionRows.find(x => x.code === 'STF')?.percentage || 0,

    ownerPercent:
      this.commissionRows.find(x => x.code === 'OWN')?.percentage || 0,

    maintenancePercent:
      this.commissionRows.find(x => x.code === 'MTN')?.percentage || 0,

    traPercent:
      this.commissionRows.find(x => x.code === 'TRA')?.percentage || 0,

    emergencyPercent:
      this.commissionRows.find(x => x.code === 'EMG')?.percentage || 0,

    otherPercent:
      this.commissionRows.find(x => x.code === 'OTH')?.percentage || 0,
    loanPercent:
      this.commissionRows.find(x => x.code === 'LN')?.percentage || 0,
          rentPercent:
      this.commissionRows.find(x => x.code === 'RT')?.percentage || 0,
          waterPercent:
      this.commissionRows.find(x => x.code === 'WTR')?.percentage || 0,
          lukuPercent:
      this.commissionRows.find(x => x.code === 'LK')?.percentage || 0,
        stockPurchasePercent:
      this.commissionRows.find(x => x.code === 'SP')?.percentage || 0,

    totalPercent: this.commissionRows.reduce(
      (total, row) => total + (Number(row.percentage) || 0),
      0
    )
  };

  console.log('Commission DTO:', commission);
  this.saloonService.saveCommissions(commission).subscribe({
    next:(res)=>{
      if(res){
        console.log('Commission saved', res.data);
        this.alertService.show('success', 'POS_T.COMMISSION.SAVED')
         this.addCommission =false;
         this.selectedService=false;
         this.serviceDataSource.data=[]
         this.findCommissionPage();
         this.cdr.detectChanges();
      }
    },
     error: (error) => {
      console.error('Error Occurred', error);
      this.alertService.show('error', 'POS_T.SERVICE.LOAD_FAILED');
  }
})
}
page = 0;
size = 5;

totalElements = 0;
totalPages = 0;
commissionDataSource: any[] = [];

/** Kamisheni (owner 2026-11-14): every service, with its split or "Haina kamisheni" + Weka. */
commissionFilter: 'ALL' | 'WITH' | 'WITHOUT' = 'ALL';
withCount = 0;
withoutCount = 0;

findCommissionPage() {
  this.addCommission = false;
  this.selectedService = false;
  forkJoin({
    commissions: this.saloonService.findCommissionList().pipe(catchError(() => of({ data: [] } as any))),
    services: this.saloonService.findSaloonServiceList().pipe(catchError(() => of({ data: [] } as any))),
  }).subscribe(({ commissions, services }) => {
    const list: any[] = commissions?.data ?? [];
    const used = new Set<any>();
    const rows: any[] = [];
    for (const svc of (services?.data ?? []) as any[]) {
      const c = list.find((x) => !used.has(x) && (x.saloonServiceUID ? x.saloonServiceUID === svc.uid : x.serviceName === svc.serviceName));
      if (c) {
        used.add(c);
        rows.push({ ...c, saloonServiceUID: svc.uid, serviceName: svc.serviceName, price: svc.price });
      } else {
        rows.push({ uid: 'svc-' + svc.uid, saloonServiceUID: svc.uid, serviceName: svc.serviceName, price: svc.price, noCommission: true });
      }
    }
    // A split whose service is no longer listed still shows, so it can be deleted.
    for (const c of list) if (!used.has(c)) rows.push(c);
    // Services still waiting for a split come first.
    rows.sort((a, b) => Number(!a.noCommission) - Number(!b.noCommission) || String(a.serviceName ?? '').localeCompare(String(b.serviceName ?? '')));
    this.commissionDataSource = rows;
    this.withoutCount = rows.filter((r) => r.noCommission).length;
    this.withCount = rows.length - this.withoutCount;
    this.totalElements = rows.length;
    this.cdr.detectChanges();
  });
}

shownCommissionRows(): any[] {
  if (this.commissionFilter === 'WITH') return this.commissionDataSource.filter((r) => !r.noCommission);
  if (this.commissionFilter === 'WITHOUT') return this.commissionDataSource.filter((r) => r.noCommission);
  return this.commissionDataSource;
}

/** Weka kamisheni for a service that has none: open the split form on that service. */
setCommissionFor(row: any) {
  this.saloonService.findSaloonServiceByUID(row.saloonServiceUID).subscribe({
    next: (res) => {
      if (!res?.data) return;
      this.saloonServiceData = res.data;
      this.commissionRows.forEach((r) => { r.amount = 0; r.percentage = 0; });
      this.remainingAmount = Number(res.data.price) || 0;
      this.addCommission = true;
      this.selectedService = true;
      this.cdr.detectChanges();
      try { document.querySelector('.commission-table-area')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch {}
    },
    error: () => this.alertService.show('error', 'POS_T.SERVICE.LOAD_FAILED'),
  });
}

onCommissionPageChange(event: PageEvent) {
  this.page = event.pageIndex;
  this.size = event.pageSize;

  this.findCommissionPage();
}


editCommission(commission: any) {
  const dialogRef = this.dialog.open(EditCommissionDialogComponent, {
    width: '480px',
    maxHeight: '85vh',
    data: { commission },
  });

  dialogRef.afterClosed().subscribe((result) => {
    if (!result) return;

    const commissionDTO: CommissionDTO = {
      uid: commission.uid,
      saloonServiceUID: commission.saloonServiceUID,
      ...result,
    };

    this.saloonService.saveCommissions(commissionDTO).subscribe({
      next: (res) => {
        if (res) {
          this.alertService.show('success', 'POS_T.COMMISSION.UPDATED');
          const index = this.commissionDataSource.findIndex(item => item.uid === commission.uid);
          if (index !== -1) {
            // Merge instead of replacing outright: the update response only
            // carries the CommissionDTO fields, not the joined display
            // fields (e.g. serviceName, price) the list endpoint returns -
            // a full replace was wiping those out of the row after saving.
            this.commissionDataSource[index] = { ...this.commissionDataSource[index], ...res.data };
            this.commissionDataSource = [...this.commissionDataSource];
            this.cdr.detectChanges();
          }
        }
      },
      error: (error) => {
        console.error('Error updating commission:', error);
        this.alertService.show('error', error?.error?.message || 'POS_T.COMMISSION.UPDATE_FAILED');
      }
    });
  });
}

deleteCommission(commission: any) {
  console.log('Delete commission:', commission);

  this.saloonService.deleteCommission(commission.uid).subscribe({
    next: (res) => {
      console.log('Commission deleted successfully:', res);

      this.commissionDataSource = this.commissionDataSource.filter(
        (item) => item.uid !== commission.uid
      );

      this.findCommissionPage();
      this.cdr.detectChanges();

      this.alertService.show(
        'success',
        'POS_T.COMMISSION.DELETED'
      );
    },

    error: (err) => {
      console.error('Error deleting commission:', err);

      this.alertService.show(
        'error',
        err?.error?.message || 'POS_T.COMMISSION.DELETE_FAILED'
      );
    }
  });
}



userDataSource: UserTableData[] = [];findUserPageByBranch() {

  const params: PageableParam = {
    page: this.page,
    size: this.size
  };

  this.saloonService.findUserPageByBranch(params).subscribe({

    next: (res) => {

      if (res.data) {

        this.userDataSource = res.data.map((user: any): UserTableData => ({

          uid: user.uid,

          username: user.username || '--',

          firstName: user.firstName,

          lastName: user.lastName,

          fullName: [
            user.firstName,
            user.middleName,
            user.lastName
          ]
            .filter(Boolean)
            .join(' ') || '--',

          roleName: user.roles?.[0]?.name || '--',

          branchName: user.branch?.branchName || '--',

          isBlocked: user.isBlocked === true

        }));

        this.totalElements = res.totalElements;
        this.totalPages = res.totalPages;

        this.page = res.currentPage;
        this.size = res.size;

        this.cdr.detectChanges();

        console.log('User Table Data:', this.userDataSource);
      }

    },

    error: (err) => {
      console.error('Error fetching users:', err);
    }

  });
}

addUser(): void {

  // The roles have to be in hand before the dialog opens: the role is
  // chosen while registering, not in a second step afterwards, and only
  // the ones this viewer is allowed to grant are offered.
  this.userService.findRoleByBranch().subscribe({

    next: (roleRes) => {
      const assignableRoleNames = this.getAssignableRoleNames();
      const roles = (roleRes.data || []).filter((role: any) =>
        assignableRoleNames.includes(role.name)
      );
      this.openAddUserDialog(roles);
    },

    error: () => {
      // Without the list the dialog would ask for a role it cannot offer,
      // so let it through without one and fall back to Assign role.
      this.openAddUserDialog([]);
    },
  });
}

private openAddUserDialog(roles: any[]): void {

  const dialogRef = this.dialog.open(SelectStaffDialogComponent, {
    width: '560px',
    maxWidth: '95vw',
    data: { roles },
  });

  dialogRef.afterClosed().subscribe((staff) => {

    if (!staff) {
      return;
    }

    const userDTO: UserDTO = {
      firstName: staff.firstName,
      middleName: staff.middleName,
      lastName: staff.lastName,
      gender: staff.gender,
      dob: staff.dateOfBirth,
      phone: staff.phoneNumber,
      email: staff.email,
      address: staff.address,
      role: staff.role,
      branch: this.visibility.getBranchUID(),
    };

    this.userService.saveUser(userDTO).subscribe({

      next: (res) => {
        if (res.data) {
          this.alertService.show('success', 'POS_T.USER.ADDED');
          this.showActivationCode(res.data, staff.phoneNumber);
          this.findUserPageByBranch();
          this.cdr.markForCheck();
        }
      },

      error: (err) => {
        this.alertService.show('error', err?.error?.message || 'POS_T.USER.ADD_FAILED');
      }
    });
  });
}

roles: any[] = [];
userRoles: any[] = [];
selectedRoleUIDs: string[] = [];

// What roles the currently logged-in user is allowed to grant, based on
// their own role. ROOT can assign anything; everyone else can only hand
// out roles below their own rank.

/**
 * Shows the one-time code to whoever just registered someone, so the person
 * standing at the counter can sign in straight away instead of waiting on a
 * text. It is the only moment the code is readable - it is stored hashed.
 */
private showActivationCode(data: any, phone?: string): void {

  if (!data?.activationCode) {
    return;
  }

  this.dialog.open(ActivationCodeDialogComponent, {
    width: '420px',
    maxWidth: '95vw',
    disableClose: true,
    data: {
      username: data.user?.username ?? '',
      activationCode: data.activationCode,
      validHours: data.validHours ?? 72,
      phone,
    },
  });
}

private getAssignableRoleNames(): string[] {

  if (this.visibility.hasRole('ROOT')) {
    return ['ROOT', 'STAFF', 'DIRECTOR', 'CEO', 'MANAGER', 'CASHIER'];
  }
  if (this.visibility.hasRole('DIRECTOR')) {
    return ['STAFF', 'MANAGER', 'CEO', 'CASHIER'];
  }
  if (this.visibility.hasRole('CEO')) {
    return ['CASHIER', 'MANAGER'];
  }
  if (this.visibility.hasRole('STAFF')) {
    return ['CEO', 'CASHIER', 'MANAGER'];
  }

  return [];
}

/** Which row is mid-request, so its button cannot be pressed twice. */
blockingUid: string | null = null;

/**
 * Revokes a branch user's access, or gives it back.
 *
 * Deliberately not a delete. Their uid is what branches.created_by, the
 * commission payouts and the subscription payments all point at - removing
 * the row would orphan every one of those and quietly change what people
 * are owed. This stops the login and leaves the history standing, which is
 * what "they no longer work here" actually means.
 */
onToggleAccess(user: UserTableData): void {

  if (this.blockingUid) {
    return;
  }

  const revoking = !user.isBlocked;

  this.dialog.open(ComfirmDialogComponent, {
    width: '440px',
    maxWidth: '95vw',
    data: {
      title: this.translate.instant(
        revoking ? 'SETTING_PAGE.REVOKE_TITLE' : 'SETTING_PAGE.RESTORE_TITLE'),
      message: this.translate.instant(
        revoking ? 'SETTING_PAGE.REVOKE_MESSAGE' : 'SETTING_PAGE.RESTORE_MESSAGE',
        { name: user.fullName }),
      confirmLabel: this.translate.instant(
        revoking ? 'SETTING_PAGE.BTN_REVOKE_USER' : 'SETTING_PAGE.BTN_RESTORE_USER'),
    },
  }).afterClosed().subscribe(confirmed => {

    if (!confirmed) {
      return;
    }

    this.blockingUid = user.uid;

    this.saloonService.setUserBlocked(user.uid, revoking).subscribe({

      next: (res) => {
        this.blockingUid = null;
        const outcome = res?.data;

        if (outcome === 'BLOCKED' || outcome === 'RESTORED') {
          // Changed in place: refetching the page would only make it blink.
          user.isBlocked = revoking;
          this.alertService.show('success', this.translate.instant(
            revoking ? 'SETTING_PAGE.REVOKED' : 'SETTING_PAGE.RESTORED'));
        } else {
          this.alertService.show('warning', this.accessMessage(outcome));
        }
        this.cdr.markForCheck();
      },

      error: () => {
        this.blockingUid = null;
        this.alertService.show('error', this.translate.instant('SETTING_PAGE.ACCESS_FAILED'));
        this.cdr.markForCheck();
      },
    });
  });
}

private accessMessage(code: string | undefined): string {
  const known: Record<string, string> = {
    NOT_YOURSELF: 'SETTING_PAGE.NOT_YOURSELF',
    NOT_ROOT: 'SETTING_PAGE.NOT_ROOT',
    NOT_FOUND: 'SETTING_PAGE.USER_NOT_FOUND',
    MISSING_DATA: 'SETTING_PAGE.ACCESS_FAILED',
  };
  return this.translate.instant(known[code ?? ''] ?? 'SETTING_PAGE.ACCESS_FAILED');
}

/**
 * Opens the role dialog. Its old name promised a view, and the button said
 * so - but nothing here views anything. It loads the roles this branch may
 * grant and asks which of them this person holds.
 */
onAssignRole(user: UserTableData): void {

  this.userService.findUserByUID(user.uid).subscribe({

    next: (userRes) => {

      this.userRoles = Array.isArray(userRes.data)
        ? userRes.data
        : [userRes.data];

      const currentRoleUIDs = this.userRoles
        .map((userRole: any) => userRole?.roleUID)
        .filter(Boolean);

      this.userService.findRoleByBranch().subscribe({

        next: (roleRes) => {

          const assignableRoleNames = this.getAssignableRoleNames();
          const allRoles = roleRes.data || [];

          // Only offer roles the viewer is allowed to grant - but never
          // hide a role the user already has, otherwise saving would
          // silently strip a role the viewer isn't even allowed to touch.
          this.roles = allRoles.filter((role: any) =>
            assignableRoleNames.includes(role.name) ||
            currentRoleUIDs.includes(role.uid)
          );

          this.selectedRoleUIDs = this.roles
            .filter((role: any) => currentRoleUIDs.includes(role.uid))
            .map((role: any) => role.uid);

          this.openRoleDialog(user);

          this.cdr.markForCheck();
        },

        error: (err) => {
          console.error('Error fetching roles:', err);
        }
      });

      this.cdr.markForCheck();
    },

    error: (err) => {
      console.error('Error fetching user roles:', err);
    }
  });
}

openRoleDialog(user: UserTableData): void {

  const dialogRef = this.dialog.open(UserRoleDialogComponent, {
    width: '500px',
    maxWidth: '95vw',
    autoFocus: false,

    data: {
      user: user,
      roles: this.roles,
      selectedRoleUIDs: [...this.selectedRoleUIDs]
    }
  });

  dialogRef.afterClosed().subscribe(result => {

    if (result) {

      const assignUserRoleDTO: AssignUserRoleDTO = {
        userUID: result.userUID,
        roleUIDS: result.roleUIDs
      };

      this.userService.assignOrUnAssignUserRole(assignUserRoleDTO).subscribe({

        next: (res) => {
          if (res.data) {
            this.alertService.show('success', 'POS_T.USER.ROLE_ASSIGNED');
            this.findUserPageByBranch();
            this.cdr.markForCheck();
          }
        },

        error: (err) => {
          this.alertService.show('error', err?.error?.message || 'POS_T.USER.ROLE_FAILED');
        }
      });
    }
  });
}

}
