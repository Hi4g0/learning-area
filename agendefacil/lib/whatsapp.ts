const WHATSAPP_WEBHOOK_URL = process.env.WHATSAPP_WEBHOOK_URL;
const WHATSAPP_AUTH_TOKEN = process.env.WHATSAPP_AUTH_TOKEN;

export interface WhatsAppMessage {
  phone: string;
  message: string;
}

export async function sendWhatsAppMessage(data: WhatsAppMessage): Promise<boolean> {
  if (!WHATSAPP_WEBHOOK_URL || !WHATSAPP_AUTH_TOKEN) {
    console.warn('WhatsApp credentials not configured');
    // In development, just log the message
    console.log('WhatsApp message would be sent:', data);
    return true;
  }

  try {
    const response = await fetch(WHATSAPP_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${WHATSAPP_AUTH_TOKEN}`,
      },
      body: JSON.stringify(data),
    });

    return response.ok;
  } catch (error) {
    console.error('Failed to send WhatsApp message:', error);
    return false;
  }
}

export function generateWhatsAppLink(phone: string, message: string): string {
  const cleanPhone = phone.replace(/\D/g, '');
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

export function formatAppointmentPendingMessage(
  clientName: string,
  serviceName: string,
  dateTime: string,
  businessName: string
): string {
  return `Olá ${clientName}! 👋\n\nSeu agendamento em ${businessName} foi solicitado:\n\n📋 Serviço: ${serviceName}\n📅 Data/Hora: ${dateTime}\n⏳ Status: Aguardando confirmação\n\nEntraremos em contato em breve!`;
}

export function formatAppointmentConfirmedMessage(
  clientName: string,
  serviceName: string,
  dateTime: string,
  businessName: string
): string {
  return `Olá ${clientName}! ✅\n\nSeu agendamento em ${businessName} foi CONFIRMADO:\n\n📋 Serviço: ${serviceName}\n📅 Data/Hora: ${dateTime}\n\nNos vemos em breve!`;
}
