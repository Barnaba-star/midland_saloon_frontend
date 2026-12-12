import { ScreenCanDirective } from '../../Utils/services/screen-can.directive';
import { LangDatePipe } from '../../Utils/pipes/lang-date.pipe';
import { StatusKeyPipe } from '../status-key.pipe';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { TitleAction, Title2 } from '../../Utils/component/title2/title2';
import { Authentication } from '../../Utils/services/authentication';
import { MatIconModule } from '@angular/material/icon';
import { FormField } from '../../Utils/models/form-field';
import { ServiceSaloonMethod } from '../service-saloon-method';
import { SaleOpenedDTO, SalesOpened, SaloonSalesDTO } from '../SaloonModel';
import { AlertService } from '../../Utils/services/alert';
import { MatDialog } from '@angular/material/dialog';
import { DialogComponent } from '../../Utils/component/dialog/dialog';
import { ConfirmDeleteDialogComponent } from '../../Utils/component/dialogs/confirm-delete-dialog-component/confirm-delete-dialog-component';
import { FormsModule } from '@angular/forms';
import { CommonModule, DecimalPipe } from '@angular/common';
import { MatDatepicker, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormField, MatLabel, MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { SaleDetailsDialogComponent } from '../../Utils/component/sale-details-dialog-component/sale-details-dialog-component';
import { ViewChild } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ShiftBar, ShiftState } from '../shift-bar/shift-bar';
import { EmptyStateComponent } from '../../Utils/component/empty-state/empty-state';
import { BillCustomerDialog } from '../bill-customer-dialog/bill-customer-dialog';
import { BillLoyalty, LoyaltyCustomer } from '../queue-loyalty-service';
import { PublicApi } from '../../public/public-api';
import { printReceipt } from '../../Utils/services/print-receipt';


interface PaymentSummary {
  count: number;
  total: number;
}

interface PaymentSummaryDisplay {
  method: string;
  count: number;
  total: number;
}
@Component({
  selector: 'app-saloon-sales',
  imports: [ScreenCanDirective, LangDatePipe, StatusKeyPipe, ShiftBar, 
    EmptyStateComponent,
    MatIconModule,
    Title2,
    FormsModule,
    DecimalPipe,
    CommonModule,
    CommonModule,
    FormsModule,
    DecimalPipe,
    MatIconModule,
    MatDatepickerModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatInputModule,
    TranslatePipe
],
  templateUrl: './saloon-sales.html',
  styleUrl: './saloon-sales.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SaloonSales implements OnInit{
  /**
   * The cashier's shift: selling buttons rest only when the server says there
   * is none or it is closed. Unknown (null - not loaded, or a backend without
   * shifts) leaves them working, so selling is never blocked by a failed check.
   */
  shiftState: ShiftState | null = null;

  onShiftState(state: ShiftState): void {
    this.shiftState = state;
    this.cdr.detectChanges();
  }

  constructor(
    private visibility: Authentication,
    private saloonServce: ServiceSaloonMethod,
    private alertService: AlertService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private translate: TranslateService,
    private publicApi: PublicApi,
  ) {}

  /** Which bill's receipt is being fetched (its button shows busy). */
  printingReceipt: string | null = null;

  /**
   * Risiti (owner, 2026-12-12): the paid bill's receipt to print, with the
   * office's details and a QR that opens this bill (/risiti/BILL_UID).
   */
  printBillReceipt(billUid?: string | null): void {
    if (!billUid || this.printingReceipt) {
      return;
    }
    this.printingReceipt = billUid;
    this.cdr.markForCheck();
    const t = (k: string) => this.translate.instant('RECEIPT_PAGE.' + k);
    this.publicApi.receipt(billUid).subscribe({
      next: (r) => {
        this.printingReceipt = null;
        this.cdr.markForCheck();
        printReceipt(
          r,
          billUid,
          {
            receipt: t('TITLE'), bill: t('BILL'), date: t('DATE'), method: t('METHOD'), customer: t('CUSTOMER'),
            total: t('TOTAL'), discount: t('DISCOUNT'), paid: t('PAID_AMOUNT'), thanks: t('THANKS'), scan: t('SCAN'),
            by: this.translate.instant('RECEIPT_PAGE.BY', { name: '{{name}}' }),
          },
          (m) => this.receiptMethod(m),
        );
      },
      error: () => {
        this.printingReceipt = null;
        this.cdr.markForCheck();
        this.alertService.show('error', 'RECEIPT_PAGE.PRINT_FAILED');
      },
    });
  }

  private receiptMethod(m: string | null): string {
    if (!m) return '';
    const key = 'RECEIPT_PAGE.M_' + m.toUpperCase().replace(/[^A-Z]/g, '_');
    const v = this.translate.instant(key);
    return v && v !== key ? v : m;
  }
  ngOnInit(): void {
    // Selling is what this page is opened for: start on New Sales (the open
    // bills), not History. History stays one tap away on its tab.
    // ...unless Settings > Muonekano hides it for this role.
    const visible = this.getTitled(this.titleActions).map(a => a.title);
    const first = visible.includes('SALES.ADD') ? 'SALES.ADD' : visible[0];
    if (first) this.onAction(first);
  }
  selectedSales = '';
  saleOpenedUID: string = '';
  titleActions: TitleAction[] = [
    {
      icon: 'add',
      title: 'SALES.ADD',
      screen: 'tab.sales.add',
      roles: ['ROOT', 'STAFF', 'DIRECTOR', 'CEO', 'MANAGER', 'CASHIER'],
    },
    {
      icon: 'history',
      title: 'SALES.MANAGE',
      screen: 'tab.sales.manage',
      roles: ['ROOT', 'STAFF', 'DIRECTOR', 'CEO', 'MANAGER', 'CASHIER'],
    },
  ];

  getTitled(title: TitleAction[]): TitleAction[] {
    return this.visibility.filteredTitleActions(title);
  }

  onAction(action: string) {
    this.selectedSales = action;
    switch (action) {
      case 'SALES.ADD':
        this.loadSaloonServices();
        this.loadSaloonStaff();
        this.salesOpenedListToday();
        this.saleDetails = null;
        this.selectedSaleServices = [];

        break;
      case 'SALES.MANAGE':
        this.salesOpenedListByStatus();
        this.saleDetails = null;
        this.selectedSaleServices = [];
        this.selectedFilter = 'DAY';

        break;
    }
  }

  salesFields: FormField[] = [
    {
      name: 'staffName',
      type: 'select',
      placeholder: 'POS_T.SALES.SELECT_STAFF',
      required: true,
      options: [],
    },
    {
      name: 'saloonService',
      type: 'checkbox-group',
      placeholder: 'POS_T.SALES.SELECT_SERVICES',
      required: true,
      options: [],
    },
  ];

  openSales: FormField[] = [
    {
      name: 'openSaleCode',
      type: 'select',
      placeholder: 'POS_T.SALES.SELECT_SALE_CODE',
      required: true,
      options: [
        { label: 'SK-1', value: 'SK-1' },
        { label: 'SK-2', value: 'SK-2' },
        { label: 'SK-3', value: 'SK-3' },
      ],
    },
  ];
  /** Only the one who opened a bill adds services to it; older bills have no opener (owner 2026-11-14). */
  isMyBill(sale: SalesOpened): boolean {
    return !sale?.openedBy || sale.openedBy === this.visibility.getUserUid() || this.visibility.hasRole('ROOT');
  }

  salesOpenedList: SalesOpened[] = [];
  openNewSales() {
    const dialogRef = this.dialog.open(DialogComponent, {
      width: '1200px',
      data: {
        formTitle: 'POS_T.SALES.OPEN_NEW_SALE',
        fields: this.openSales,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;
      const openSaleDTO: SaleOpenedDTO = {
        salesCode: result.openSaleCode,
      };
      console.log('Code', openSaleDTO.salesCode);
      this.saloonServce.saveOpenSale(openSaleDTO).subscribe({
        next: (res) => {
          if (res.data) {
            console.log('Sales Opened', res.data);
            this.salesOpenedList = [...this.salesOpenedList, res.data];
            this.cdr.detectChanges();
            console.log('Sales Opened UID', this.saleOpenedUID);
          }
        },
        error: (error) => {
          console.error('Error Occurred When Opening New Sale');
        },
      });
    });
  }

  selectedSale: SalesOpened | null = null;
  selectedSaleMore: SalesOpened | null = null;
  selectedSaleServices: any[] = [];
  saloonSalesUID: string = '';


findSaloonSalesList(sale: SalesOpened) {
  console.log('SALE SELECTED', sale);

  if (!sale?.uid) {
    console.error('No sale selected');
    return;
  }

  this.selectedSale = sale;
  this.saleOpenedUID = sale.uid;

  this.saloonServce.findSaloonSalesList(this.saleOpenedUID).subscribe({
    next: (res) => {
      this.selectedSaleServices = res.data ?? [];

      console.log(
        'Services for sale List:',
        this.selectedSaleServices
      );

      this.openSaleDetailsDialog();
      this.cdr.markForCheck();
    },

    error: (error) => {
      console.error(
        'Error fetching saloon sales:',
        error
      );

      this.selectedSaleServices = [];

      // bado unaweza kufungua dialog kuonyesha hakuna services
      this.openSaleDetailsDialog();
      this.cdr.markForCheck();
    },
  });
}

openSaleDetailsDialog() {
  const dialogRef = this.dialog.open(
    SaleDetailsDialogComponent,
    {
      width: '650px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      panelClass: 'sale-details-dialog',
      data: {
        sale: this.selectedSale,
        services: this.selectedSaleServices,
        showPayment: true
      },

      autoFocus: false
    }
  );

  dialogRef.afterClosed().subscribe(result => {

    if (!result) {
      return;
    }

    if (result.action === 'PAYMENT') {

      console.log(
        'Payment method:',
        result.paymentMethod
      );

      this.selectedPaymentMethod =
        result.paymentMethod;

      this.proceedToPayment();
    }

    this.cdr.markForCheck();
  });
}


openSaleDetailsDialogForMore(sale: SalesOpened) {

  console.log('SELECTED SALE:', sale);

  this.saloonServce.findSaloonSalesList(sale.uid!).subscribe({
    next: (response: any) => {

      console.log('FULL SERVICE RESPONSE:', response);
      console.log('SERVICE DATA:', response.data);

      const services = response.data ?? [];

      console.log('SERVICES TO DIALOG:', services);

      const dialogRef = this.dialog.open(
        SaleDetailsDialogComponent,
        {
          width: '650px',
          maxWidth: '95vw',
          maxHeight: '90vh',
          panelClass: 'sale-details-dialog',

          data: {
            sale: sale,
            services: services,
            showPayment: false
          },

          autoFocus: false
        }
      );

      dialogRef.afterClosed().subscribe(result => {

        if (!result) {
          return;
        }

        this.findSaloonSalesList(sale);

        if (result.action === 'PAYMENT') {

          console.log(
            'Payment method:',
            result.paymentMethod
          );

          this.selectedPaymentMethod =
            result.paymentMethod;
        }

        this.cdr.markForCheck();
      });
    },

    error: (error) => {
      console.error('FAILED TO LOAD SERVICES:', error);
    }
  });
}




  totalPrice: number = 0;
  getSelectedSaleTotal(): number {
    return this.selectedSaleServices.reduce((total, service) => {
      this.totalPrice = total + (service.price || 0);
      return total + (service.price || 0);
    }, 0);
  }

  selectedPaymentMethod: string = '';
  proceedToPayment(): void {
    if (!this.selectedPaymentMethod) {
      alert(this.translate.instant('POS_T.SALES.CHOOSE_PAYMENT_METHOD'));
      return;
    }
    // A customer's reward (loyalty discount) is not paid for.
    const discount = Number(this.selectedSale?.loyaltyDiscount ?? 0);
    const saloonSalesDTO: SaleOpenedDTO = {
      paymentMethod: this.selectedPaymentMethod,
      paidAmount: Math.max(0, this.getSelectedSaleTotal() - discount),
      uid: this.saleOpenedUID,
      paymentStatus: 'PAID',
    };
    console.log('DTO SENDING TO BACKEND:', saloonSalesDTO);
    this.saloonServce.saveOpenSale(saloonSalesDTO).subscribe({
      next: (res) => {
        console.log('BACKEND RESPONSE:', res);
        if (res.data) {
          console.log('Sale Updated Successfully', res.data);
          this.alertService.show('success', 'POS_T.SALES.SALE_UPDATED');
          // Paid: the receipt comes out at once (owner, 2026-12-12).
          if (res.data.paymentStatus === 'PAID') {
            this.printBillReceipt(res.data.uid);
          }
          const index = this.salesOpenedList.findIndex((idx) => idx.uid === res.data.uid);
          if (index !== -1) {
            this.salesOpenedList = this.salesOpenedList.map((item) =>
              item.uid === res.data.uid ? { ...item, ...res.data } : item,
            );

            console.log('UPDATED SALES OPEN:', this.salesOpenedList[index]);

            this.cdr.detectChanges();
          }
        }
      },
      error: (error) => {
        console.error('ERROR STATUS:', error.status);
        console.error('ERROR BODY:', error.error);
        console.error('FULL ERROR:', error);
      },
    });
  }

  saveSaloonSales(event: any) {
    console.log('UID SELECTED', event);
    if (!event || event.length === 0) {
      console.error('No sale selected');
      return;
    }

    this.saleOpenedUID = event.uid!;
    console.log('UID SELECTED', this.saleOpenedUID);
    const dialogRef = this.dialog.open(DialogComponent, {
      width: '1200px',
      data: {
        formTitle: 'POS_T.SALES.ADD_NEW_SALE',
        fields: this.salesFields,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (!result) return;
      const saloonSalesDTO: SaloonSalesDTO = {
        paymentMethod: result.paymentMethod,
        saloonServiceUID: result.saloonService,
        saloonStaffUID: result.staffName,
        salesOpenedUID: this.saleOpenedUID,
      };
      console.log('DTO TO SAVE', saloonSalesDTO);
      this.saloonServce.saveSaloonSales(saloonSalesDTO).subscribe({
        next: (res) => {
          if (res.data) {
            console.log('Sales Recorder', res.data[0].salesOpened);
            const index = this.salesOpenedList.findIndex(
              (idx) => idx.uid === res.data[0].salesOpened.uid,
            );
            if (index !== -1) {
              this.salesOpenedList[index] = res.data[0].salesOpened;
            }
            this.alertService.show('success', 'POS_T.SALES.BILL_SAVED');
            this.cdr.detectChanges();
            console.log('Sales Opened UID', this.saleOpenedUID);
          }
        },
        error: (error) => {
          console.error('Error Occurred When Opening New Sale');
        },
      });
    });
  }
  /** Customers looked up on this device, so the dialog knows their rewards next time. */
  private knownCustomers = new Map<string, LoyaltyCustomer>();

  /** Mteja: put a customer card on the bill (scan or phone), use or undo their reward. */
  openCustomer(sale: SalesOpened) {
    if (!sale?.uid) {
      return;
    }
    this.dialog.open(BillCustomerDialog, {
      width: '460px',
      maxWidth: '95vw',
      autoFocus: false,
      data: {
        sale,
        known: sale.customerUid ? this.knownCustomers.get(sale.customerUid) ?? null : null,
        onChange: (bill: BillLoyalty, customer: LoyaltyCustomer | null) => {
          if (customer) {
            this.knownCustomers.set(customer.uid, customer);
          }
          const patch = {
            customerUid: bill?.customerUid ?? null,
            customerName: bill?.customerName ?? null,
            loyaltyDiscount: bill?.loyaltyDiscount ?? 0,
          };
          this.salesOpenedList = this.salesOpenedList.map((item) =>
            item.uid === sale.uid ? { ...item, ...patch } : item,
          );
          if (this.selectedSale?.uid === sale.uid) {
            this.selectedSale = { ...this.selectedSale, ...patch };
          }
          this.cdr.detectChanges();
        },
      },
    });
  }

  deletingBill: string | null = null;

  /** A bill opened by mistake, still at zero - asked once, then gone. */
  deleteEmptyBill(sale: SalesOpened) {
    if (!sale?.uid || this.deletingBill) {
      return;
    }
    this.dialog.open(ConfirmDeleteDialogComponent, {
      width: '450px',
      data: {
        title: this.translate.instant('SALES_PAGE.DELETE_BILL_TITLE'),
        message: this.translate.instant('SALES_PAGE.DELETE_BILL_CONFIRM', { code: sale.salesCode }),
        item: { ...sale, branchName: sale.salesCode, branchCode: '' },
      },
    }).afterClosed().subscribe((ok) => {
      if (!ok) {
        return;
      }
      this.deletingBill = sale.uid!;
      this.cdr.detectChanges();
      this.saloonServce.deleteEmptyBill(sale.uid!).subscribe({
        next: (res) => {
          this.deletingBill = null;
          if (res?.data) {
            this.salesOpenedList = this.salesOpenedList.filter((b) => b.uid !== sale.uid);
            this.alertService.show('success', this.translate.instant('SALES_PAGE.BILL_DELETED', { code: sale.salesCode }));
          }
          this.cdr.detectChanges();
        },
        error: () => {
          this.deletingBill = null;
          this.cdr.detectChanges();
        },
      });
    });
  }

  onSaleSelected(sale: SalesOpened) {
    console.log('Selected Sale:', sale);
    console.log('UID:', sale.uid);
    console.log('Sales Code:', sale.salesCode);
  }

  loadSaloonStaff() {
    this.saloonServce.findSaloonStaffList().subscribe({
      next: (res) => {
        console.log('Staff Found', res.data);
        const staff = res.data ?? [];
        const staffField = this.salesFields.find((field) => field.name === 'staffName');
        if (staffField) {
          staffField.options = staff.map((item: any) => ({
            label: `${item.firstName} ${item.lastName}`,
            value: item.uid,
          }));
        }
        console.log('Staff Options:', staffField?.options);
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error Occurred', error);
      },
    });
  }

  loadSaloonServices() {
    this.saloonServce.findSaloonServiceList().subscribe({
      next: (res) => {
        console.log('Services Found', res.data);
        const services = res.data ?? [];
        const serviceField = this.salesFields.find((field) => field.name === 'saloonService');
        if (serviceField) {
          serviceField.options = services.map((item: any) => ({
            label: item.serviceName,
            value: item.uid,
          }));
        }
        console.log('Service Options:', serviceField?.options);
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error Occurred', error);
      },
    });
  }

  salesOpenedListToday() {
    this.saloonServce.salesOpenedList().subscribe({
      next: (res) => {
        if (res) {
          this.salesOpenedList = res.data ?? [];
          console.log('Sales For Today', this.salesOpenedList);
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Error Occurred', error);
      },
    });
  }

  selectedFilter: string = 'DAY';

selectedDate: string = '';

selectedDateObject: Date | null = null;


filters = [
  { label: 'COMMON.TODAY', value: 'DAY' },
  { label: 'COMMON.YESTERDAY', value: 'YESTERDAY' },
  { label: 'COMMON.THIS_WEEK', value: 'WEEK' },
  { label: 'COMMON.LAST_WEEK', value: 'LAST_WEEK' },
  { label: 'COMMON.THIS_MONTH', value: 'MONTH' },
  { label: 'COMMON.LAST_MONTH', value: 'LAST_MONTH' },
  { label: 'COMMON.THIS_YEAR', value: 'THIS_YEAR' },
  { label: 'COMMON.LAST_YEAR', value: 'LAST_YEAR' },
];

  getSelectedDate(): string {
    if (!this.selectedDate) {
      return this.getTodayDate();
    }
    return this.selectedDate;
  }
displayedFilter(): string {

  switch (this.selectedFilter) {

    case 'DAY':
      return this.translate.instant('COMMON.TODAY');

    case 'YESTERDAY':
      return this.translate.instant('COMMON.YESTERDAY');

    case 'WEEK':
      return this.translate.instant('COMMON.THIS_WEEK');

    case 'LAST_WEEK':
      return this.translate.instant('COMMON.LAST_WEEK');

    case 'MONTH':
      return this.translate.instant('COMMON.THIS_MONTH');

    case 'LAST_MONTH':
      return this.translate.instant('COMMON.LAST_MONTH');

    case 'THIS_YEAR':
      return this.translate.instant('COMMON.THIS_YEAR');

    case 'LAST_YEAR':
      return this.translate.instant('COMMON.LAST_YEAR');

    case 'SPECIFIC_DATE':
      return this.selectedDate
        ? this.formatDisplayDate(this.selectedDate)
        : this.translate.instant('POS_T.SALES.SELECTED_DATE');

    default:
      return this.translate.instant('COMMON.TODAY');
  }
}
onSpecificDateChange(): void {

  if (!this.selectedDate) {
    return;
  }

  this.selectedFilter = this.selectedDate;
  this.saleDetails = null;
  this.selectedSaleServices = [];
  this.paymentSummary = [];

  console.log(
    'Selected specific date:',
    this.selectedDate
  );

  this.salesOpenedListByStatus();
}

formatDisplayDate(dateString: string): string {
  const date = new Date(dateString);

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}



openSpecificDatePicker(): void {

  this.selectedFilter = 'SPECIFIC_DATE';

  if (!this.selectedDateObject) {
    this.selectedDateObject = new Date();
  }

  setTimeout(() => {
    this.filterDatePicker.open();
    this.cdr.markForCheck();
  });
}


@ViewChild('filterDatePicker')
  filterDatePicker!: MatDatepicker<Date>;
onSpecificDateSelected(event: any): void {

  const date: Date = event.value;

  if (!date) {
    return;
  }

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  this.selectedDate =
    `${year}-${month}-${day}`;

  this.selectedFilter = 'SPECIFIC_DATE';

  this.saleDetails = null;
  this.selectedSaleServices = [];
  this.paymentSummary = [];

  this.salesOpenedListByStatus();
}

  getSelectedFilter(): string {
    if (!this.selectedFilter) {
      return 'DAY';
    }
    return this.selectedFilter;
  }

selectFilter(value: string): void {

  this.selectedFilter = value;

  // Clear specific date
  this.selectedDate = '';

  // Clear selected sale details
  this.saleDetails = null;

  this.selectedSaleServices = [];

  // Clear payment summary
  this.paymentSummary = [];

  // Reload sales
  this.salesOpenedListByStatus();
}


  getTodayDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }


  salesOpenByStatus: any[] = [];
  paymentSummary: {
  method: string;
  count: number;
  total: number;
}[] = [];
totalPaymentAmount: number = 0;


  salesOpenedListByStatus(): void {

    this.saloonServce.salesOpenedListByStatus(this.getSelectedFilter()).subscribe({
        next: (res) => {
          if (res.data) {
            // Store sales
            this.salesOpenByStatus = res.data;
            console.log( 'Sales Opened by Status:',this.salesOpenByStatus
            );
             // =========================
             // CREATE PAYMENT SUMMARY
             // =========================

            const summary: Record<string, PaymentSummary> =
              this.salesOpenByStatus.reduce(
                (
                  result: Record<string, PaymentSummary>,
                  sale: any
                ) => {
                  const method =sale.paymentMethod?.toLowerCase();
                  if (!method) {
                    return result;
                  }
                  if (!result[method]) {
                    result[method] = {
                      count: 0,
                      total: 0
                    };
                  }
                  result[method].count += 1;
                  result[method].total +=Number(sale.bill || 0);
                  return result;
                },{});
            console.log('Payment Summary Object:',summary);
            // =========================
            // PAYMENT LABELS
            // =========================

            const paymentLabels: Record<string, string> = {
              tigopesa: 'Tigo Pesa',
              airtel: 'Airtel Money',
              airtelmoney: 'Airtel Money',
              mpesa: 'M-Pesa',
              vodacom: 'M-Pesa'
            };


            // =========================
            // CONVERT OBJECT TO ARRAY
            // =========================

            this.paymentSummary =
              Object.entries(summary).map(
                ([method, data]) => ({
                  method:
                  paymentLabels[method] || method,
                  count: data.count,
                  total: data.total
                })
              );
              this.totalPaymentAmount = this.paymentSummary.reduce(
                (total, payment) => total + payment.total,
                0
              );

              console.log('Total Payment Amount:', this.totalPaymentAmount);
              this.cdr.detectChanges();

            console.log(
              'Payment Summary:',
              this.paymentSummary
            );
          }
        },
        error: (error) => {
          console.error(
            'Error Occurred:',
            error
          );

        }

      });

  }

  searchSale() {
    this.salesOpenedListByStatus();
  }
  saleDetails: SalesOpened | null = null;
  onClickSale(sale: SalesOpened) {
    this.selectedSaleServices=[];
    this.saleDetails = sale;
    console.log('Selected Sale:', this.saleDetails);

  }
closeBill(sale: any) {
  console.log('Sales to end:', sale);

  // Remove services belonging to this sale
  this.selectedSaleServices =
    this.selectedSaleServices.filter(
      service => service.salesCode !== sale.salesCode
    );

  // Remove sale from sales list
  this.salesOpenByStatus =
    this.salesOpenByStatus.filter(
      item => item.uid !== sale.uid
    );

  this.cdr.detectChanges();

  console.log('Remaining services:', this.selectedSaleServices);
  console.log('Remaining sales:', this.salesOpenByStatus);
}

formatPaymentMethod(method: string | null | undefined): string {
  if (!method || method === 'Not selected') {
    return this.translate.instant('COMMON.NOT_SELECTED');
  }

  const paymentMethods: Record<string, string> = {
    tigopesa: 'T-Pesa',
    mpesa: 'M-Pesa',

    amoney: 'A-Money',
    airtelmoney: 'A-Money',
    'a-money': 'A-Money',

    nmb: 'Nmb',
    crdb: 'Crdb',

    hpesa: 'H-pesa',
    'h-pesa': 'H-pesa',
    halopesa: 'H-pesa',
    'halo pesa': 'H-pesa',

    cash: this.translate.instant('POS_T.PAY.CASH'),
    bank: this.translate.instant('POS_T.PAY.BANK')
  };

  const key = method
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');

  return paymentMethods[key] ||
    (
      method.charAt(0).toUpperCase() +
      method.slice(1).toLowerCase()
    );
}


}
