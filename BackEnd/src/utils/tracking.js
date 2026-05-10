export function makeTrackingEvent(status, message = '') {
  return { status, message, at: new Date() };
}

export function orderStatusToTracking(status) {
  switch (status) {
    case 'pending_payment':
      return 'pending';
    case 'processing':
      return 'confirmed';
    case 'shipped':
      return 'shipped';
    case 'delivered':
      return 'delivered';
    case 'cancelled':
      return 'cancelled';
    default:
      return null;
  }
}

export function appendTrackingEvent(order, event) {
  if (!order.tracking) order.tracking = [];
  order.tracking.push(event);
  return order;
}

