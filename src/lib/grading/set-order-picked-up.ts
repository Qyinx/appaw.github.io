import type { AdminCustomerOrder } from './admin-types';
import { updateCustomerOrder } from './update-customer-order';

/** Mark / clear whether the customer collected cards at the batch partner venue. */
export async function setOrderPickedUp(
  orderId: number,
  pickedUp: boolean,
): Promise<AdminCustomerOrder> {
  return updateCustomerOrder(orderId, { pickedUp });
}
