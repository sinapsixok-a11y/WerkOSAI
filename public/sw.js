// WerkOS - Service Worker for Background Push Notifications (FCM / Web Push)
const CACHE_NAME = 'werkos-fcm-cache-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Listen for incoming Push Events (FCM payload or Web Push)
self.addEventListener('push', (event) => {
  let data = {
    title: '🔔 WerkOS: Nueva Obra Asignada',
    body: 'Se te ha asignado una nueva orden de trabajo en campo.',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: 'obra-asignada',
    url: '/',
    pedidoId: null,
    direccion: '',
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      data = { ...data, ...payload };
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || '/icon-192.png',
    badge: data.badge || '/icon-192.png',
    tag: data.tag || 'obra-asignada-' + Date.now(),
    vibrate: [200, 100, 200, 100, 400],
    requireInteraction: true,
    data: {
      url: data.url || '/',
      pedidoId: data.pedidoId,
      direccion: data.direccion,
      timestamp: Date.now(),
    },
    actions: [
      { action: 'abrir_gps', title: '🚗 Abrir GPS / Maps' },
      { action: 'ver_obra', title: '📋 Ver Medidas & Obra' },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Listen for clicks on Push Notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  const action = event.action;

  let targetUrl = notifData.url || '/';
  if (action === 'abrir_gps' && notifData.direccion) {
    targetUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(notifData.direccion)}`;
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Focus existing window or open a new one
      for (const client of clientList) {
        if (client.url && 'focus' in client) {
          client.postMessage({
            type: 'WERKOS_PUSH_NOTIFICATION_CLICK',
            action: action,
            data: notifData,
          });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
