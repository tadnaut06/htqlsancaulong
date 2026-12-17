import * as repos from '../data/repositories.js';
import { resetDb } from '../data/repositories.js';
import { DEFAULT_TODAY } from '../data/mockData.js';
import { EventBus } from '../domain/eventBus.js';
import { selectPricingStrategy } from '../domain/pricingStrategy.js';
import { AuthService } from './authService.js';
import { CourtService } from './courtService.js';
import { BookingService } from './bookingService.js';
import { InventoryService } from './inventoryService.js';
import { BillingService } from './billingService.js';
import { ScheduleListener, NotificationListener } from './listeners.js';

export const eventBus = new EventBus();
export const authService = new AuthService({ repos });
export const courtService = new CourtService({ repos });
export const bookingService = new BookingService({ repos, eventBus, selectStrategy: selectPricingStrategy });
export const inventoryService = new InventoryService({ repos, bookingService });
export const billingService = new BillingService({ repos, bookingService, inventoryService });
export const schedule = new ScheduleListener({ repos });
export const notifications = new NotificationListener();
export const appMeta = { today: DEFAULT_TODAY };

for (const listener of [schedule, inventoryService, notifications]) {
  eventBus.subscribe('statusChanged', data => listener.onStatusChanged(data));
}

export function resetDemoData() {
  resetDb();
  notifications.messages.length = 0;
}
