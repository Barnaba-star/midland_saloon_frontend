import { LangDatePipe } from '../../Utils/pipes/lang-date.pipe';
import { StatusKeyPipe } from '../status-key.pipe';
import { localDate } from '../../Utils/services/local-date';
import { Insights } from '../insights/insights';
import { PotsLedger } from '../pots-ledger/pots-ledger';
import { CashUp } from '../cash-up/cash-up';
import { StockTake } from '../stock-take/stock-take';
import { StoreUsage } from '../store-usage/store-usage';
import { Jicho } from '../jicho/jicho';
import { DoorCheck } from '../door-check/door-check';
import { PotNamePipe } from '../../Utils/pipes/pot-name.pipe';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, OnInit, TemplateRef, ViewChild, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Authentication } from '../../Utils/services/authentication';
import { POS_FULL_ACCESS_ROLES } from '../pos-role.guard';
import { TitleAction } from '../../Utils/component/title/title.component';
import { Title2 } from "../../Utils/component/title2/title2";
import { MatIcon } from "@angular/material/icon";
import { PageableParam } from '../../Utils/models/responces';
import { ServiceSaloonMethod } from '../service-saloon-method';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import { PayStockAndPurchaseDTO, SpendDTO, StaffCommissionDTO } from '../SaloonModel';
import { AlertService } from '../../Utils/services/alert';
import { MatFormField, MatLabel } from "@angular/material/select";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SpendDialogComponent } from '../../Utils/component/spend-dialog-component/spend-dialog-component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { error } from 'console';
import { IncomeExpenseDetailsDialogComponent } from '../../Utils/component/income-expense-details-dialog-component/income-expense-details-dialog-component';
import { StockPurchaseDetailsDialogComponent } from '../../Utils/component/dialogs/stock-purchase-details-dialog-component/stock-purchase-details-dialog-component';
import { EmptyStateComponent } from '../../Utils/component/empty-state/empty-state';





@Component({
  selector: 'app-saloon-reports',
  standalone: true,
  imports: [LangDatePipe, StatusKeyPipe, 
    Insights, PotsLedger, CashUp, StockTake, StoreUsage, DoorCheck, Jicho, PotNamePipe, EmptyStateComponent,Title2, MatIcon, CommonModule, FormsModule, CdkConnectedOverlay, CdkOverlayOrigin, MatFormField, MatLabel, FormsModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    TranslatePipe],
  templateUrl: './saloon-reports.html',
  styleUrl: './saloon-reports.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SaloonReports implements OnInit{
[x: string]: any;

  constructor(
    private visibility: Authentication, private saloonService:ServiceSaloonMethod, private cdr:ChangeDetectorRef, private alert:AlertService, private dialog:MatDialog
  ) { }
  ngOnInit(): void {
    // Open on the first tab this role can actually see: CEO and above land
    // on Service as before, MANAGER/CASHIER (who can't see Service) land on
    // Staff.
    const visible = this.getTitled(this.titleActions).map(action => action.title);
    // ?tab=... (e.g. from closing a shift: the handover, then the store count) wins when this role sees it.
    const asked = this.route.snapshot.queryParamMap.get('tab');
    const defaultTab = (asked && visible.includes(asked) ? asked : null)
      ?? ['REPORTS.SERVICE', 'REPORTS.STAFF'].find(tab => visible.includes(tab)) ?? visible[0];
    if (defaultTab) {
      this.onAction(defaultTab);
    }
    // Asked again while already here (the handover's "count the store" step).
    this.route.queryParamMap.subscribe((q) => {
      const tab = q.get('tab');
      if (tab && tab !== this.selectedReport && visible.includes(tab)) {
        this.onAction(tab);
        this.cdr.markForCheck();
      }
    });
  }
  private route = inject(ActivatedRoute);
  selectedReport = '';
  // Who sees which tab inside Report ("Matumizi" for MANAGER/CASHIER):
  //   CEO     -> every tab
  //   MANAGER -> Staff report + Store + Stock & Purchase
  //   CASHIER -> Staff report + Store
  // Frontend visibility only - the backend @PreAuthorize checks are the
  // real security boundary.
  private readonly fullAccessRoles = POS_FULL_ACCESS_ROLES;
  titleActions: TitleAction[] = [
         {
      icon: 'stock',
      title: 'REPORTS.STOCK',
      screen: 'tab.reports.stock',
      roles: [...this.fullAccessRoles, 'MANAGER']
    },
       {
      icon: 'payment2',
      title: 'REPORTS.INCOME',
      screen: 'tab.reports.income',
      roles: this.fullAccessRoles
    },
    {
      // What the Other commission collected for each of the CEO's items, and paying out of them.
      icon: 'pay',
      title: 'REPORTS.OTHER',
      screen: 'tab.reports.other',
      roles: this.fullAccessRoles
    },
      {
      icon: 'store',
      title: 'REPORTS.STORE',
      screen: 'tab.reports.store',
      roles: [...this.fullAccessRoles, 'MANAGER', 'CASHIER']
    },
    {
      icon: 'person2',
      title: 'REPORTS.STAFF',
      screen: 'tab.reports.staff',
      roles: [...this.fullAccessRoles, 'MANAGER', 'CASHIER']
    },
    {
      icon: 'service',
      title: 'REPORTS.SERVICE',
      screen: 'tab.reports.service',
      roles: this.fullAccessRoles
    },
    {
      // Closing a shift: what the cashier took against what they counted.
      icon: 'pay',
      title: 'REPORTS.CASHUP',
      screen: 'tab.reports.cashup',
      roles: [...this.fullAccessRoles, 'MANAGER', 'CASHIER']
    },
    {
      // Counting the store's unopened items at one go, and what went missing.
      icon: 'stock',
      title: 'REPORTS.VARIANCE',
      screen: 'tab.reports.variance',
      // A cashier counts the store at their shift's handover.
      roles: [...this.fullAccessRoles, 'MANAGER', 'CASHIER']
    },
    {
      // What each service brings in, what sells most, and when.
      icon: 'report',
      title: 'REPORTS.PROFIT',
      screen: 'tab.reports.profit',
      roles: [...this.fullAccessRoles, 'MANAGER']
    },
    {
      // Mlango dhidi ya Bili: people in at the door against bills (owner, 2026-11-18).
      // Never the cashier - it checks the till's own bills.
      icon: 'report',
      title: 'REPORTS.DOOR',
      screen: 'tab.reports.door',
      roles: [...this.fullAccessRoles, 'MANAGER']
    },
    {
      // Jicho: the cameras see chairs used without a bill (owner, 2026-12-24). Never the cashier.
      icon: 'report',
      title: 'REPORTS.JICHO',
      screen: 'tab.reports.jicho',
      roles: [...this.fullAccessRoles, 'MANAGER']
    },
    {
      // Every pot's balance since the start.
      icon: 'payment2',
      title: 'REPORTS.LEDGER',
      screen: 'tab.reports.ledger',
      roles: this.fullAccessRoles
    },

  ];

  getTitled(title: TitleAction[]): TitleAction[] {
    return this.visibility.filteredTitleActions(title);
  }



 onAction(action: string): void {
  console.log('ACTION RECEIVED:', action);

  this.selectedReport = action;

  switch (action) {

    case 'REPORTS.SERVICE':
      console.log('Open Service');

      this.filter = 'DAY';
      this.findSaloonRevenueReport();
      this.findSaloonRevenueByService();

      break;

    case 'REPORTS.STAFF':
      console.log('Open Staff');
      this.filterCommissions('TODAY');

      break;

    case 'REPORTS.STORE':
      console.log('Open Store');
      this.findServiceAndStoreReportPage();

      break;

        case 'REPORTS.INCOME':
      this.selectIncomeExpenseFilter('THIS_WEEK');

      break;

        case 'REPORTS.OTHER':

          this.selectIncomeExpenseFilter('THIS_WEEK');

          break;
      case 'REPORTS.STOCK':
      this.getStockAndPurchaseByFilter('THIS_WEEK');

      break;

    default:
      console.log('UNKNOWN ACTION:', action);
      break;
  }
}



  pageableParam: PageableParam = {
    page: 0,
    size: 100,
    date: new Date(),
    filter: this.getSelectedFilter()
  };
  currentPage: number = 0;
pageSize: number = 5;

totalElements: number = 0;
totalPages: number = 0;

// Rebuilt whenever totalPages changes. The template used to call
// [].constructor(totalPages), which allocated a fresh array on every
// change detection pass and so could never be tracked.
pageNumbers: number[] = [];

isLoading: boolean = false;


  saloonReports: any[] = [];
 filteredReports: any[] = [];
 allSaloonReports: any[] = [];
 reportForToday:Boolean=false;


  displayedColumns: string[] = [
    'sn',
    'customer',
    'service',
    'price',
    'breakdown',
    'payment',
    'status',
    'bookingDate'
  ];

  searchText: string = '';
  filter: string = ''
  getSelectedFilter(): string {
  return this.filter || 'TODAY';
}
daySaloonReport(){
  this.filter='DAY';
   this.findSaloonRevenueReport();
   this.findSaloonRevenueByService();
}
yestadaySaloonReport(){
  this.filter='YESTERDAY';
   this.findSaloonRevenueReport();
   this.findSaloonRevenueByService();
}
weekSaloonReport(){
  this.filter='WEEK';
   this.findSaloonRevenueReport();
      this.findSaloonRevenueByService();
}

lastWeekSaloonReport(){
  this.filter='LAST_WEEK';
   this.findSaloonRevenueReport();
      this.findSaloonRevenueByService();
}
monthSaloonReport(){
  this.filter='MONTH';
   this.findSaloonRevenueReport();
      this.findSaloonRevenueByService();
}
lastMonthSaloonReport(){
  this.filter='LAST_MONTH';
   this.findSaloonRevenueReport();
      this.findSaloonRevenueByService();
}
yearSaloonReport(){
  this.filter='THIS_YEAR';
   this.findSaloonRevenueReport();
      this.findSaloonRevenueByService();
}
lastYearSaloonReport(){
  this.filter='LAST_YEAR';
   this.findSaloonRevenueReport();
      this.findSaloonRevenueByService();
}


selectedDate: Date | null = null;

onDateSelected(): void {
  if (!this.selectedDate) return;

  this.filter = [
    this.selectedDate.getFullYear(),
    String(this.selectedDate.getMonth() + 1).padStart(2, '0'),
    String(this.selectedDate.getDate()).padStart(2, '0')
  ].join('-');

  this.findSaloonRevenueReport();
  this.findSaloonRevenueByService();
}



getReport(date: string): void {
  console.log('Getting report for:', date);
}

getCurrentYear(): number {
  return new Date().getFullYear();
}
getCurrentMonth(): string {
const date = new Date();

  date.setMonth(date.getMonth());

  return date.toLocaleString('en-US', {
    month: 'short',
    year: 'numeric'
  }).toUpperCase() ;
}

getCurrentWeek(): number {
  const currentDate = new Date();
  const startOfYear = new Date(currentDate.getFullYear(), 0, 1);
  const pastDaysOfYear = (currentDate.valueOf() - startOfYear.valueOf()) / 86400000;
  return Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);
}
getLastMonthReportLabel(): string {
  const date = new Date();

  date.setMonth(date.getMonth() - 1);

  return date.toLocaleString('en-US', {
    month: 'short',
    year: 'numeric'
  }).toUpperCase() ;
}


findSaloonReportsPage(): void {
  this.reportForToday=false;
  this.isLoading = true;
  this.pageableParam = {
    page: this.currentPage,
    size: this.pageSize,
    filter: this.getSelectedFilter()
  };

  this.saloonService.findCurrentSaloonReportsPage(this.pageableParam).subscribe({

    next: (response: any) => {

      console.log('Saloon reports:', response);
      this.saloonReports = response.data || [];

      this.filteredReports = [...this.saloonReports];

      this.totalElements =
        response.totalElements ??
        response.total ??
        response.totalCount ??
        0;

      this.totalPages =
        response.totalPages ??
        Math.ceil(this.totalElements / this.pageSize);
      this.pageNumbers = Array.from({ length: this.totalPages }, (_, i) => i);

      this.isLoading = false;

      this.cdr.detectChanges();
    },

    error: (error) => {

      console.error(
        'Failed to fetch saloon reports',
        error
      );

      this.saloonReports = [];
      this.filteredReports = [];
      this.totalElements = 0;
      this.totalPages = 0;
      this.pageNumbers = [];
      this.isLoading = false;

      this.cdr.markForCheck();
    }

  });
}


  searchReports(): void {
    const search = this.searchText
      .trim()
      .toLowerCase();
    if (!search) {
      this.filteredReports = [...this.saloonReports];
      return;
    }

    this.filteredReports = this.saloonReports.filter(report => {
      const customerName = `
        ${report.firstName || ''}
        ${report.middleName || ''}
        ${report.lastName || ''}
      `.toLowerCase();
      const serviceName =
        `${report.serviceName || ''}`.toLowerCase();
      const serviceCode =
        `${report.serviceCode || ''}`.toLowerCase();
      const paymentMethod =
        `${report.paymentMethod || ''}`.toLowerCase();
      const status =
        `${report.status || ''}`.toLowerCase();
      return (
        customerName.includes(search) ||
        serviceName.includes(search) ||
        serviceCode.includes(search) ||
        paymentMethod.includes(search) ||
        status.includes(search)
      );
    });
  }

  clearSearch(): void {
    this.searchText = '';
    this.filteredReports = [...this.saloonReports];
  }

  getCustomerName(report: any): string {

    return [
      report.firstName,
      report.middleName,
      report.lastName
    ]
      .filter(value => value)
      .join(' ');
  }

  formatAmount(amount: any): string {

    const value = amount === null || amount === undefined ? 0 : Number(amount);

    return `Tshs ${value.toLocaleString('en-TZ', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  getTotalAmount(report: any): number {

    if (report.totalAmount !== null &&
        report.totalAmount !== undefined) {

      return Number(report.totalAmount);
    }

    return Number(report.price || 0);
  }
  expandedReport: any = null;

toggleBreakdown(report: any): void {
  if (this.expandedReport === report) {
    this.expandedReport = null;
  } else {
    this.expandedReport = report;
  }
}

getRevenueTotal(field: string): number {
  return this.saloonReports.reduce((total, report) => {
    return total + Number(report[field] || 0);
  }, 0);
}

getTotalRevenue(): number {
  return this.saloonReports.reduce((total, report) => {
    return total + this.getTotalAmount(report);
  }, 0);
}

goToPage(page: number): void {

  if (
    page < 0 ||
    page >= this.totalPages ||
    page === this.currentPage
  ) {
    return;
  }

  this.currentPage = page;

  this.findSaloonReportsPage();

  // Close opened breakdown
  this.expandedReport = null;
}


previousPage(): void {

  if (this.currentPage > 0) {

    this.currentPage--;

    this.findSaloonReportsPage();

    this.expandedReport = null;
  }
}


nextPage(): void {

  if (this.currentPage < this.totalPages - 1) {
    this.currentPage++;
    this.findSaloonReportsPage();
    this.expandedReport = null;
  }
}


changePageSize(size: number): void {
  this.pageSize = Number(size);
  this.currentPage = 0;
  this.findSaloonReportsPage();
}


getEndRecord(): number {
  return Math.min(
    (this.currentPage + 1) * this.pageSize,
    this.totalElements
  );
}

getTodayDate(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

revenueReportToday: any = null;
revenueByService: any[] = [];


findSaloonRevenueReport(): void {
  this.reportForToday = true;
  this.saloonReports=[];
  this.saloonService.findCurrentSaloonRevenueReport(this.getSelectedFilter()).subscribe({
    next: (response: any) => {

      console.log(
        'Saloon Revenue Report:',
        response
      );
      this.revenueReportToday = response.data;
      this.findSaloonRevenueByService();
      this.cdr.detectChanges();
    },

    error: (error) => {

      console.error(
        'Failed to fetch saloon revenue report',
        error
      );

      this.revenueReportToday = null;

      this.cdr.markForCheck();
    }

  });
}


findSaloonRevenueByService(): void {
  this.saloonService.findCurrentSaloonRevenueByService(this.getSelectedFilter()).subscribe({

    next: (response: any) => {

      console.log(
        'Revenue By Service:',
        response
      );

      this.revenueByService = response.data || [];

      this.cdr.detectChanges();
    },

    error: (error) => {

      console.error(
        'Failed to fetch revenue by service',
        error
      );

      this.revenueByService = [];

      this.cdr.markForCheck();
    }

  });
}

getTodayRevenueTotal(): number {
  if (!this.revenueReportToday) {
    return 0;
  }

  return (
    Number(this.revenueReportToday.staffAmount || 0) +
    Number(this.revenueReportToday.ownerAmount || 0) +
    Number(this.revenueReportToday.traAmount || 0) +
    Number(this.revenueReportToday.emergencyAmount || 0) +
    Number(this.revenueReportToday.maintenanceAmount || 0) +
    Number(this.revenueReportToday.rentAmount || 0) +
    Number(this.revenueReportToday.loanAmount || 0) +
    Number(this.revenueReportToday.lukuAmount || 0) +
    Number(this.revenueReportToday.waterAmount || 0) +
    Number(this.revenueReportToday.stockPurchaseAmount || 0) +
    Number(this.revenueReportToday.othersAmount || 0)
  );
}

getServiceTotal(service: any): number {
  return (
    Number(service.staffAmount || 0) +
    Number(service.ownerAmount || 0) +
    Number(service.traAmount || 0) +
    Number(service.emergencyAmount || 0) +
    Number(service.maintenanceAmount || 0) +
    Number(service.rentAmount || 0) +
    Number(service.loanAmount || 0) +
    Number(service.lukuAmount || 0) +
    Number(service.waterAmount || 0) +
    Number(service.stockPurchaseAmount || 0) +
    Number(service.othersAmount || 0)
  );
}



/**
 * ******************************************************************************************* STAFF METHODS*****************************************************************
 */
localDate: string = 'THIS_WEEK';
getLocalDate(): string {
  if (!this.localDate) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    this.localDate = `${year}-${month}-${day}`;
  }

  return this.localDate;
}
filterByDate(event: Event): void {
  const input = event.target as HTMLInputElement;

  if (!input.value) {
    return;
  }
  this.date = input.value;
  const [year, month, day] = input.value.split('-');
  // Format: 01-2-2026
  const formattedDate = `${day}-${Number(month)}-${year}`;
  this.selectedRange = formattedDate;
  this.filterCommissions(formattedDate);
}
pageC = 0;
sizeC = 5;

selectedRange = 'TODAY';
date = '';

totalElementsC = 0;
totalPagesC = 0;

commissionReports: any[] = [];

filterCommissions(range: string) {
  this.selectedRange = range;

  const params: PageableParam = {
    page: this.pageC,
    size: this.sizeC,
    filter: this.selectedRange
  };

  console.log('REQUEST PARAMS:', params);

  this.saloonService
    .findStaffCommissionPage(params)
    .subscribe({
      next: (res) => {

        console.log('API RESPONSE:', res);

        this.commissionReports = res.data ?? [];

        this.totalElementsC = res.totalElements ?? 0;
        this.totalPagesC = res.totalPages ?? 0;

        console.log(
          'COMMISSION REPORTS:',
          this.commissionReports
        );

        console.log(
          'TOTAL ELEMENTS:',
          this.totalElementsC
        );

        console.log(
          'TOTAL PAGES:',
          this.totalPagesC
        );

        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Error Occurred:', error);

        this.commissionReports = [];
        this.totalElementsC = 0;
        this.totalPagesC = 0;

        this.cdr.detectChanges();
      }
    });
}
nextCommissionPage() {
  if (this.pageC < this.totalPagesC - 1) {
    this.pageC++;
    this.filterCommissions(this.selectedRange);
  }
}

previousCommissionPage() {
  if (this.pageC > 0) {
    this.pageC--;
    this.filterCommissions(this.selectedRange);
  }
}

getStartIndex(): number {
  return (this.pageC * this.sizeC) + 1;
}

getEndIndex(): number {
  return Math.min(
    (this.pageC + 1) * this.sizeC,
    this.totalElementsC
  );
}

getTotalCommission(): number {
  return this.commissionReports.reduce(
    (total, item) => total + Number(item.totalAmount || 0),
    0
  );
}

getPaidCommission(): number {
  return this.commissionReports.reduce(
    (total, item) => total + Number(item.paidAmount || 0),
    0
  );
}

getRemainingCommission(): number {
  return this.commissionReports.reduce(
    (total, item) => total + Number(item.remainingAmount || 0),
    0
  );
}

getSelectedRangeLabel(): string {
  if (!this.selectedRange) {
    return 'COMMON.TODAY';
  }

  const labels: { [key: string]: string } = {
    TODAY: 'COMMON.TODAY',
    YESTERDAY: 'COMMON.YESTERDAY',
    THIS_WEEK: 'COMMON.THIS_WEEK',
    LAST_WEEK: 'COMMON.LAST_WEEK',
    THIS_MONTH: 'COMMON.THIS_MONTH',
    LAST_MONTH: 'COMMON.LAST_MONTH',
    THIS_YEAR: 'COMMON.THIS_YEAR',
    LAST_YEAR: 'COMMON.LAST_YEAR'
  };

  // If it is a predefined range
  if (labels[this.selectedRange]) {
    return labels[this.selectedRange];
  }

  // If it is a specific date e.g. 05-8-2026
  return this.selectedRange;
}

viewCommissionReport(report: any) {
  console.log('VIEW COMMISSION:', report);

  // fungua modal/dialog hapa
}

payCommission(report: any) {
  console.log('PAY COMMISSION:', report);

  // payment logic hapa
}



paymentOverlayOpen = false;
paymentAmount = 0;
paymentReport: any = null;
overlayOrigin!: CdkOverlayOrigin;
firstName:string=''
middleName:string=''
lastName:string=''
filterDate:string=''
remainingAmount:number=0
weekDate: string = localDate(new Date());
descriptions:string=''
/** How the staff payment goes out - the cash-up takes it off this method. */
paymentMethod = 'cash';
/** The methods a payout may go by - the same as a bill's. */
readonly payoutMethods = ['cash', 'mpesa', 'tigopesa', 'airtelmoney', 'halopesa', 'bank'];



openPaymentOverlay(report: any, origin: CdkOverlayOrigin): void {
  this.paymentReport = report;
  this.paymentAmount = report.amount;
  this.firstName = report.firstName;
  this.middleName = report.middleName;
  this.lastName = report.lastName;
  this.filterDate = this.selectedDateFilter;
  this.remainingAmount = report.remainingAmount;
  this.overlayOrigin = origin;
  this.paymentOverlayOpen = true;
  this.weekDate = report.weekDate;

  // Reset description kila unapofungua overlay
  this.descriptions = '';
  this.paymentMethod = 'cash';
}

closePaymentOverlay(): void {
  this.paymentOverlayOpen = false;
  this.paymentReport = null;
  this.descriptions = '';
}


submitPayment(): void {

  const staffCommissionDTO: StaffCommissionDTO = {
    uid: this.paymentReport.uid,
    amount: this.paymentAmount,
    filter: this.selectedRange,
    weekDate: this.weekDate,
    descriptions: this.descriptions.trim(),
    method: this.paymentMethod
  };

  console.log('Staff Commissions', staffCommissionDTO);

  this.saloonService.payStaffCommission(staffCommissionDTO).subscribe({
    next: (res) => {

      if (res.data) {

        console.log('Updated data', res.data);

        this.alert.show(
          'success',
          'POS_T.REPORTS.PAYMENT_DONE'
        );

        const index = this.commissionReports.findIndex(
          idx => idx.uid === res.data.uid
        );

        if (index !== -1) {

          this.commissionReports[index] = res.data;

          this.commissionReports[index].uid = res.data.uid;
          this.commissionReports[index].firstName =
            res.data.saloonStaff.firstName;
          this.commissionReports[index].date =
            res.data.updatedAt;
          this.commissionReports[index].middleName =
            res.data.saloonStaff.middleName;
          this.commissionReports[index].lastName =
            res.data.saloonStaff.lastName;
          this.commissionReports[index].saloonCategory =
            res.data.saloonStaff.saloonCategory;
          this.commissionReports[index].remainingAmount =
            res.data.remainingAmount;
          this.commissionReports[index].totalAmount =
            res.data.totalAmount;
          this.commissionReports[index].paidAmount =
            res.data.payedAmount;
          this.commissionReports[index].status =
            res.data.paymentStatus;

          this.cdr.detectChanges();
        }
      }
    },

    error: (error) => {
      console.error(
        'Error Occurred when saving Staff Commission',
        error
      );

      this.alert.show(
        'error',
        'POS_T.REPORTS.SAVE_FAILED'
      );
    }
  });

  this.closePaymentOverlay();
}





searchStatus: any = 'CLOSED';
serviceEntityUIDS: string[] = [];
storeOpenList:any[]=[];
findServiceEntityUIDList(): void {
  this.saloonService.findServiceEntityUIDList(this.searchStatus).subscribe({
    next: (res) => {
      console.log('Store Open:', res.data);
      if (res?.data?.length > 0) {
        this.storeOpenList = res.data;
        this.serviceEntityUIDS = res.data
          .map((item: any) => item.saloonServiceEntityUID)
          .filter((uid: string) => !!uid);
        this.cdr.detectChanges();
        console.log('Store Open List:', this.storeOpenList);
        console.log('Service Entity UIDs:', this.serviceEntityUIDS);
      } else {
        this.storeOpenList = [];
        this.serviceEntityUIDS = [];
        console.log('No open stores found');
        this.cdr.markForCheck();
      }
    },
    error: (error) => {
      console.error(
        'Error Occurred when fetching Service Entity UIDs',
        error
      );

      this.storeOpenList = [];
      this.serviceEntityUIDS = [];
      this.alert.show(
        'error',
        'POS_T.REPORTS.STORE_LOAD_FAILED'
      );

      this.cdr.markForCheck();
    }
  });
}


/**
 * ******************************************************************************************* STORE METHODS *****************************************************************
 */
searchParam: string = 'DAY';

page: number = 0;
size: number = 10;

serviceAndStoreReports: any[] = [];

selectedDateFilter: string = 'DAY';

showCustomDate = false;

customStartDate = '';
customEndDate = '';
closedStoreCount = 0;

reportOpenedDate: any = null;
reportClosedDate: any = null;
@ViewChild('dateInput') dateInput!: ElementRef<HTMLInputElement>;


openDatePicker(): void {
  this.dateInput.nativeElement.showPicker();
}

onDateSelectedD(date: string): void {
  console.log('Selected date:', date);
  this.selectedDateFilter = date;
  this.findServiceAndStoreReportPage();
}findServiceAndStoreReportPage(): void {
  const params: PageableParam = {
    page: this.page,
    size: this.size,
    searchParam: this.selectedDateFilter || this.searchParam
  };

  this.saloonService.findServiceAndStoreReportPage(params).subscribe({
    next: (response) => {

      // =========================
      // PAGINATION
      // =========================

      this.serviceAndStoreReports = response.data || [];

      this.totalElements = response.totalElements || 0;
      this.totalPages = response.totalPages || 0;

      // =========================
      // CLOSED STORE COUNT
      // =========================

      this.closedStoreCount =
        this.serviceAndStoreReports.filter(
          row => row.status === 'CLOSED'
        ).length;

      // =========================
      // OPENED DATE RANGE
      // =========================

      const openedDates = this.serviceAndStoreReports
        .map(row => row.openedDate)
        .filter(date => date);

      if (openedDates.length > 0) {
        this.reportOpenedDate = new Date(
          Math.min(
            ...openedDates.map(
              date => new Date(date).getTime()
            )
          )
        );
      } else {
        this.reportOpenedDate = null;
      }

      // =========================
      // CLOSED DATE RANGE
      // =========================

      const closedDates = this.serviceAndStoreReports
        .map(row => row.closedDate)
        .filter(date => date);

      if (closedDates.length > 0) {
        this.reportClosedDate = new Date(
          Math.max(
            ...closedDates.map(
              date => new Date(date).getTime()
            )
          )
        );
      } else {
        this.reportClosedDate = null;
      }

      this.cdr.detectChanges();

      console.log(
        'Page:', this.page,
        'Size:', this.size,
        'Total Elements:', this.totalElements,
        'Total Pages:', this.totalPages,
        this.serviceAndStoreReports,
        'Service And Store Report'
      );
    },

    error: (error) => {
      console.error(
        'Failed to fetch service and store report:',
        error
      );
    }
  });
}

nextPageNext(): void {
  if (this.page < this.totalPages - 1) {
    this.page++;
    this.findServiceAndStoreReportPage();
  }
}

previousPagePre(): void {
  if (this.page > 0) {
    this.page--;
    this.findServiceAndStoreReportPage();
  }
}



selectDateFilter(filter: string): void {
  this.selectedDateFilter = filter;
  this.searchParam = filter;

  this.page = 0;

  this.showCustomDate = false;

  this.findServiceAndStoreReportPage();
}

getSelectedStoreDateLabel(): string {
  const labels: { [key: string]: string } = {
    DAY: 'COMMON.TODAY',
    YESTERDAY: 'COMMON.YESTERDAY',
    WEEK: 'COMMON.THIS_WEEK',
    LAST_WEEK: 'COMMON.LAST_WEEK',
    MONTH: 'COMMON.THIS_MONTH',
    LAST_MONTH: 'COMMON.LAST_MONTH',
    THIS_YEAR: 'COMMON.THIS_YEAR',
    LAST_YEAR: 'COMMON.LAST_YEAR',
  };

  if (!this.selectedDateFilter) {
    return 'COMMON.TODAY';
  }

  return labels[this.selectedDateFilter] || this.selectedDateFilter;
}


calculateSharedCommission(
  commissionAmount: number,
  totalPrice: number,
  sharedAmount: number
): number {
  if (!totalPrice || !sharedAmount) {
    return 0;
  }

  return (commissionAmount * sharedAmount) / totalPrice;
}


/**
 * ******************************************************************************************* INCOME AND EXPENSES METHODS *****************************************************************
 */
filterWeek: string = 'THIS_WEEK';

incomeExpenses: any[] = [];


selectIncomeExpenseFilter(filter: string): void {

  this.filterWeek = filter;

  this.saloonService
    .findIncomeExpenses(filter)
    .subscribe({

      next: (response) => {

        console.log(
          'Income Expenses:',
          response
        );

        this.incomeExpenses =response?.data ?? [];
        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error(
          'Error fetching income expenses:',
          error
        );

        this.incomeExpenses = [];

        this.cdr.markForCheck();

      }

    });
}


/** The tab that breaks a pot down, when it has one: Other, Staff (commissions) and Stock Purchase. */
breakdownTab(item: any): string | null {
  if (item.otherGroup) {
    return 'REPORTS.OTHER';
  }
  if (item.name === 'Staff') {
    return 'REPORTS.STAFF';
  }
  if (item.name === 'Stock Purchase') {
    return 'REPORTS.STOCK';
  }
  return null;
}

/**
 * Income & Expenses rows: every bucket as it is, but Other as one line per week -
 * its items are broken down only in the Other Expense Report.
 */
get incomeRows(): any[] {
  const isOther = (name: string) => name === 'Other' || String(name || '').startsWith('Other · ');
  const rows: any[] = [];
  const byWeek = new Map<string, any>();
  for (const item of this.incomeExpenses) {
    if (!isOther(item.name)) {
      rows.push(item);
      continue;
    }
    const week = String(item.weekStartDate);
    let group = byWeek.get(week);
    if (!group) {
      group = { uid: 'other-' + week, otherGroup: true, name: 'Other', weekStartDate: item.weekStartDate, income: 0, expenses: 0, parts: 0 };
      byWeek.set(week, group);
      rows.push(group);
    }
    group.income += Number(item.income || 0);
    group.expenses += Number(item.expenses || 0);
    if (String(item.name).startsWith('Other · ')) {
      group.parts++;
    }
  }
  return rows;
}

/** The Other pots: one per item of the CEO's split ("Other · Internet"), and the plain "Other" from before it. */
get otherPots(): any[] {
  return this.incomeExpenses.filter((i) =>
    String(i.name || '').startsWith('Other · ')
    // The plain pot only while it holds something - once split into the items it reads 0 and 0.
    || (i.name === 'Other' && (Number(i.income || 0) !== 0 || Number(i.expenses || 0) !== 0)));
}

otherTotal(kind: 'income' | 'expenses' | 'balance'): number {
  return this.otherPots.reduce((sum, i) => {
    const income = Number(i.income || 0);
    const spent = Number(i.expenses || 0);
    return sum + (kind === 'income' ? income : kind === 'expenses' ? spent : income - spent);
  }, 0);
}

getTotalIncome(): number {

  return this.incomeExpenses.reduce(
    (total, item) =>
      total + Number(item.income || 0),
    0
  );

}


getTotalExpenses(): number {

  return this.incomeExpenses.reduce(
    (total, item) =>
      total + Number(item.expenses || 0),
    0
  );

}


getNetBalance(): number {

  return (
    this.getTotalIncome()
    -
    this.getTotalExpenses()
  );

}

spendIncomeExpense(item: any): void {
  const dialogRef = this.dialog.open(SpendDialogComponent, {
    width: '600px',
    maxWidth: '95vw',
    data: item
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      console.log('Spend result:', result);
      const spendDTO:SpendDTO={
        description:result.description,
        amount:result.amount,
        uid:result.uid,
        method:result.method
      }
      this.saloonService.addSpend(spendDTO).subscribe({
        next:(res)=>{
          if(res.data){
            console.log('Updated Data', res.data);
            this.alert.show('success', 'POS_T.REPORTS.SPEND_ADDED')
            const index = this.incomeExpenses.findIndex(idx=>idx.uid === res.data.uid);
            if(index !==-1){
              this.incomeExpenses[index] = res.data
              this.cdr.detectChanges();
            }
          }
        },
        error:(error)=>{
          console.log('Error', error)
          this.alert.show('error', 'POS_T.REPORTS.SPEND_FAILED')
        }
      })
    }
  });
}
detailsForIncomeExpenses(item: any): void {

  this.saloonService
    .findIncomeExpensesAndDescription(item.uid)
    .subscribe({

      next: (res) => {

        if (res.data) {

          console.log(
            'Income and Descriptions',
            res.data
          );

          this.dialog.open(
            IncomeExpenseDetailsDialogComponent,
            {
              width: '850px',
              maxWidth: '95vw',
              maxHeight: '90vh',

              data: res.data
            }
          );

        }

      },

      error: (error) => {

        console.error(
          'Error',
          error
        );

      }

    });

}


stockAndPurchaseReports: any[] = [];
stockSelectedFilter = '';

getStockAndPurchaseByFilter(filter: string): void {
  this.stockSelectedFilter = filter;

  this.saloonService
    .getStockAndPurchaseByFilter(filter)
    .subscribe({
      next: (res) => {
        this.stockAndPurchaseReports = res.data ?? [];
        this.cdr.detectChanges();
        console.log('FILTER:', filter);
        console.log('RESPONSE:', res);
        console.log('STOCK DATA:', this.stockAndPurchaseReports);
      },

      error: (error) => {
        console.error('Error occurred', error);
        this.stockAndPurchaseReports = [];
        this.cdr.markForCheck();
      }
    });
}

getStockTotalAmount(): number {

  return this.stockAndPurchaseReports.reduce(
    (total, item) =>
      total + (item.totalAmount ?? 0),
    0
  );

}


getStockPaidAmount(): number {

  return this.stockAndPurchaseReports.reduce(
    (total, item) =>
      total + (item.payedAmount ?? 0),
    0
  );

}


getStockRemainingAmount(): number {

  return this.stockAndPurchaseReports.reduce(
    (total, item) =>
      total + (item.remainingAmount ?? 0),
    0
  );

}

getStockSelectedRangeLabel(): string {

  switch (this.stockSelectedFilter) {

    case 'THIS_WEEK':
      return 'COMMON.THIS_WEEK';

    case 'LAST_WEEK':
      return 'COMMON.LAST_WEEK';

    case 'THIS_MONTH':
      return 'COMMON.THIS_MONTH';

    case 'LAST_MONTH':
      return 'COMMON.LAST_MONTH';

    case 'THIS_YEAR':
      return 'COMMON.THIS_YEAR';

    case 'LAST_YEAR':
      return 'COMMON.LAST_YEAR';

    default:
      return 'COMMON.THIS_WEEK';
  }

}
selectedStockPurchase: any = null;

stockPaymentAmount: number | null = null;

stockPaymentDescription:string='';
stockPaymentMethod = 'cash';

stockPaymentDialogRef?: MatDialogRef<any>;
@ViewChild('stockPaymentDialog')
stockPaymentDialog!: TemplateRef<any>;


viewStockPurchaseDetails(stock: any): void {

  console.log('STOCK DATA:', stock);

  this.saloonService
    .findStockPurchaseByUid(stock.uid)
    .subscribe({

      next: (res) => {

        console.log(
          'STOCK PURCHASE DETAILS:',
          res
        );

        if (!res?.data) {

          this.alert.show(
            'error',
            'POS_T.REPORTS.NO_STOCK_DETAILS'
          );

          return;
        }


        /*
         * res.data inaweza kuwa:
         *
         * [
         *   {
         *      uid: "...",
         *      serviceName: "KUNYOA",
         *      ...
         *   }
         * ]
         *
         */


        const details = Array.isArray(res.data)
          ? res.data
          : [res.data];


        console.log(
          'DETAILS TO DIALOG:',
          details
        );


        this.dialog.open(
          StockPurchaseDetailsDialogComponent,
          {

            width: '900px',

            maxWidth: '95vw',

            maxHeight: '90vh',

            autoFocus: false,

            data: {

              stock: stock,

              details: details

            }

          }
        );

      },


      error: (error) => {

        console.error(
          'Error fetching stock purchase details:',
          error
        );


        this.alert.show(
          'error',
          'POS_T.REPORTS.STOCK_DETAILS_FAILED'
        );

      }

    });

}


payStockPurchase(stock: any): void {

  this.selectedStockPurchase = stock;

  this.stockPaymentAmount = null;

  this.stockPaymentDescription = '';

  this.stockPaymentMethod = 'cash';

  this.stockPaymentDialogRef = this.dialog.open(
    this.stockPaymentDialog,
    {
      width: '520px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      autoFocus: false,
      disableClose: true,
      panelClass: 'stock-payment-dialog-panel'
    }
  );

  this.stockPaymentDialogRef.afterClosed().subscribe(() => {

    this.selectedStockPurchase = null;

    this.stockPaymentAmount = null;

    this.stockPaymentDescription = '';

    this.cdr.markForCheck();

  });
}

submitStockPayment(): void {

  if (!this.selectedStockPurchase) {
    return;
  }

  const amount = Number(this.stockPaymentAmount ?? 0);

  const remainingAmount =
    Number(this.selectedStockPurchase.remainingAmount ?? 0);

  if (amount <= 0) {
    return;
  }

  if (amount > remainingAmount) {
    return;
  }

  const request = {
    stockAndPurchaseUid: this.selectedStockPurchase.uid,
    amount: amount,
    description: this.stockPaymentDescription?.trim(),
    weekDate: this.selectedStockPurchase.weekDate
  };
  this.closeStockPaymentDialog();
  const payStockAndPurchaseDTO:PayStockAndPurchaseDTO={
    uid:request.stockAndPurchaseUid,
    weekDate:request.weekDate,
    description:request.description,
    amount:request.amount,
    method:this.stockPaymentMethod
  }

  this.saloonService.payStockAndPurchase(payStockAndPurchaseDTO).subscribe({
    next:(res)=>{
      if(res.data){
      const index = this.stockAndPurchaseReports.findIndex(index=>index.uid===res.data.uid);
      this.stockAndPurchaseReports[index]=res.data;
      this.cdr.detectChanges();
      this.alert.show('success', 'POS_T.REPORTS.PAID_DONE')
      console.log('PAY STOCK PURCHASE:', res.data);
      }
    },
    error:(error)=>{
      console.log('ERROR:', error);
    }
  })
}

closeStockPaymentDialog(): void {
  this.stockPaymentDialogRef?.close();
}


}
