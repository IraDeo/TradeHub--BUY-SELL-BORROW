export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

export function sendNotification(title: string, options?: NotificationOptions) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      ...options,
    });
  }
}

export function showBorrowRequestNotification(itemName: string, requesterName: string, requesterBlock: string) {
  sendNotification('New Borrow Request!', {
    body: `${requesterName} from Block ${requesterBlock} needs: ${itemName}`,
    tag: 'borrow-request',
  });
}

export function showOfferNotification(itemName: string, lenderName: string, lenderBlock: string) {
  sendNotification('New Offer Received!', {
    body: `${lenderName} from Block ${lenderBlock} can lend you: ${itemName}`,
    tag: 'offer-received',
  });
}

export function showOfferAcceptedNotification(itemName: string, requesterName: string) {
  sendNotification('Offer Accepted!', {
    body: `${requesterName} accepted your offer for: ${itemName}`,
    tag: 'offer-accepted',
  });
}
