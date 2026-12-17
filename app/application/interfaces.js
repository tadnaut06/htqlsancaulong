const todo = () => {
  throw new Error('Not implemented');
};

export class ICourtService {
  listCourts() { todo(); }
  saveCourt() { todo(); }
  toggleMaintenance() { todo(); }
  listPricingRules() { todo(); }
  savePricingRule() { todo(); }
  togglePricingRule() { todo(); }
}

export class IBookingService {
  checkAvailability() { todo(); }
  quotePrice() { todo(); }
  createBooking() { todo(); }
  confirm() { todo(); }
  checkIn() { todo(); }
  complete() { todo(); }
  reschedule() { todo(); }
  cancel() { todo(); }
  getBooking() { todo(); }
  listBookings() { todo(); }
}

export class IInventoryService {
  listProducts() { todo(); }
  addProduct() { todo(); }
  restock() { todo(); }
  addService() { todo(); }
  updateServiceQty() { todo(); }
  removeService() { todo(); }
  reserveStock() { todo(); }
  releaseStock() { todo(); }
  getServiceLines() { todo(); }
  getUnreturnedRentals() { todo(); }
  getStock() { todo(); }
  returnRental() { todo(); }
}

export class IBillingService {
  getInvoiceByBooking() { todo(); }
  getPaymentsByInvoice() { todo(); }
  createInvoice() { todo(); }
  recordPayment() { todo(); }
  getRevenueReport() { todo(); }
}
