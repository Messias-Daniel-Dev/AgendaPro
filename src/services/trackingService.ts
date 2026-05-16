// ========================================
// AgendaPro - Tracking Service
// ========================================

type EventName = 
  | 'user_login'
  | 'user_register'
  | 'business_created'
  | 'service_created'
  | 'appointment_created'
  | 'appointment_cancelled'
  | 'appointment_status_changed'
  | 'onboarding_completed'
  | 'google_calendar_connected'
  | 'whatsapp_webhook_configured';

interface EventProperties {
  [key: string]: any;
}

class TrackingService {
  private isDevelopment = import.meta.env.DEV;

  track(event: EventName, properties?: EventProperties) {
    const payload = {
      event,
      properties: {
        ...properties,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        platform: 'web'
      }
    };

    if (this.isDevelopment) {
      console.log(`\x1b[35m[TRACKING]\x1b[0m ${event}`, payload.properties);
    } else {
      // Aqui integraríamos com PostHog, Mixpanel ou Google Analytics
      // Exemplo: posthog.capture(event, properties);
    }
  }

  identify(userId: string, traits?: Record<string, any>) {
    if (this.isDevelopment) {
      console.log(`\x1b[35m[IDENTIFY]\x1b[0m ${userId}`, traits);
    } else {
      // posthog.identify(userId, traits);
    }
  }
}

export const tracker = new TrackingService();
