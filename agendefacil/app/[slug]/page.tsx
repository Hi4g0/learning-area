'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { MessageCircle, Clock, DollarSign } from 'lucide-react';
import { format, addDays, setHours, setMinutes } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Service {
  id: string;
  name: string;
  durationMin: number;
  priceBrl: number;
}

interface Business {
  id: string;
  name: string;
  whatsappContact: string;
  slug: string;
  colorHex: string;
  services: Service[];
}

export default function BookingPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  
  // Form data
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchBusiness();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const fetchBusiness = async () => {
    try {
      const response = await fetch(`/api/business/${slug}`);
      const data = await response.json();
      
      if (response.ok) {
        setBusiness(data.business);
      }
    } catch (error) {
      console.error('Error fetching business:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour < 19; hour++) {
      for (let min = 0; min < 60; min += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
        slots.push(timeString);
      }
    }
    return slots;
  };

  const getAvailableDates = () => {
    const dates = [];
    for (let i = 0; i < 14; i++) {
      dates.push(addDays(new Date(), i));
    }
    return dates;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const [hours, minutes] = selectedTime.split(':');
      const startTime = setMinutes(setHours(selectedDate!, parseInt(hours)), parseInt(minutes));

      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: business!.id,
          clientName,
          clientPhone,
          serviceId: selectedService!.id,
          startTime: startTime.toISOString(),
        }),
      });

      if (response.ok) {
        // Send WhatsApp notification
        const message = `Olá ${clientName}! 👋\n\nSeu agendamento em ${business!.name} foi solicitado:\n\n📋 Serviço: ${selectedService!.name}\n📅 Data/Hora: ${format(startTime, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}\n⏳ Status: Aguardando confirmação\n\nEntraremos em contato em breve!`;
        
        await fetch('/api/whatsapp/send-message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: clientPhone, message }),
        });

        setSuccess(true);
      }
    } catch (error) {
      console.error('Error creating appointment:', error);
      alert('Erro ao criar agendamento. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Carregando...</div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Negócio não encontrado</h1>
          <p className="text-gray-600">Verifique o link e tente novamente.</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center">
          <div className="text-6xl mb-6">✅</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Agendamento Solicitado!</h1>
          <p className="text-gray-600 mb-6">
            Seu agendamento foi registrado. Entraremos em contato via WhatsApp para confirmação.
          </p>
          <div className="bg-gray-50 rounded-2xl p-4 mb-6 text-left">
            <p className="text-sm text-gray-600 mb-1">📋 {selectedService?.name}</p>
            <p className="text-sm text-gray-600 mb-1">
              📅 {selectedDate && format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}
            </p>
            <p className="text-sm text-gray-600">🕐 {selectedTime}</p>
          </div>
          <a
            href={`https://wa.me/${business.whatsappContact.replace(/\D/g, '')}?text=${encodeURIComponent('Olá! Gostaria de confirmar meu agendamento.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-all"
          >
            <MessageCircle size={20} />
            Falar no WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-sm p-8 mb-6 text-center" style={{ borderTop: `4px solid ${business.colorHex}` }}>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{business.name}</h1>
          <p className="text-gray-600 mb-4">Agende seu horário de forma rápida e fácil</p>
          <a
            href={`https://wa.me/${business.whatsappContact.replace(/\D/g, '')}?text=${encodeURIComponent('Olá! Tenho uma dúvida sobre agendamentos.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-semibold"
          >
            <MessageCircle size={20} />
            Dúvidas? Fale conosco no WhatsApp
          </a>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-between mb-8">
          {[1, 2, 3, 4].map((num) => (
            <div key={num} className="flex items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= num ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
                }`}
              >
                {num}
              </div>
              {num < 4 && <div className={`flex-1 h-1 mx-2 ${step > num ? 'bg-blue-600' : 'bg-gray-300'}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Select Service */}
        {step === 1 && (
          <div className="bg-white rounded-3xl shadow-sm p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Escolha o Serviço</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {business.services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => {
                    setSelectedService(service);
                    setStep(2);
                  }}
                  className="border-2 border-gray-200 rounded-xl p-6 hover:border-blue-500 transition-all text-left"
                  style={{ borderColor: selectedService?.id === service.id ? business.colorHex : undefined }}
                >
                  <h3 className="font-bold text-lg text-gray-900 mb-2">{service.name}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Clock size={16} />
                      {service.durationMin} min
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign size={16} />
                      R$ {service.priceBrl.toFixed(2)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            {business.services.length === 0 && (
              <p className="text-center text-gray-500 py-8">
                Nenhum serviço disponível no momento.
              </p>
            )}
          </div>
        )}

        {/* Step 2: Select Date */}
        {step === 2 && (
          <div className="bg-white rounded-3xl shadow-sm p-8">
            <button
              onClick={() => setStep(1)}
              className="text-blue-600 hover:text-blue-700 mb-4 font-semibold"
            >
              ← Voltar
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Escolha a Data</h2>
            <p className="text-gray-600 mb-6">Serviço: {selectedService?.name}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {getAvailableDates().map((date) => (
                <button
                  key={date.toISOString()}
                  onClick={() => {
                    setSelectedDate(date);
                    setStep(3);
                  }}
                  className="border-2 border-gray-200 rounded-xl p-4 hover:border-blue-500 transition-all"
                  style={{ borderColor: selectedDate?.toDateString() === date.toDateString() ? business.colorHex : undefined }}
                >
                  <div className="font-bold text-gray-900">
                    {format(date, 'dd', { locale: ptBR })}
                  </div>
                  <div className="text-sm text-gray-600">
                    {format(date, 'MMM', { locale: ptBR })}
                  </div>
                  <div className="text-xs text-gray-500">
                    {format(date, 'EEE', { locale: ptBR })}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Select Time */}
        {step === 3 && (
          <div className="bg-white rounded-3xl shadow-sm p-8">
            <button
              onClick={() => setStep(2)}
              className="text-blue-600 hover:text-blue-700 mb-4 font-semibold"
            >
              ← Voltar
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Escolha o Horário</h2>
            <p className="text-gray-600 mb-6">
              {selectedDate && format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}
            </p>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
              {generateTimeSlots().map((time) => (
                <button
                  key={time}
                  onClick={() => {
                    setSelectedTime(time);
                    setStep(4);
                  }}
                  className="border-2 border-gray-200 rounded-xl p-3 hover:border-blue-500 transition-all font-semibold"
                  style={{ borderColor: selectedTime === time ? business.colorHex : undefined }}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Contact Info */}
        {step === 4 && (
          <div className="bg-white rounded-3xl shadow-sm p-8">
            <button
              onClick={() => setStep(3)}
              className="text-blue-600 hover:text-blue-700 mb-4 font-semibold"
            >
              ← Voltar
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Seus Dados</h2>
            
            <div className="bg-gray-50 rounded-2xl p-4 mb-6">
              <p className="text-sm text-gray-600 mb-1">📋 {selectedService?.name}</p>
              <p className="text-sm text-gray-600 mb-1">
                📅 {selectedDate && format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}
              </p>
              <p className="text-sm text-gray-600 mb-1">🕐 {selectedTime}</p>
              <p className="text-sm font-bold text-gray-900">💰 R$ {selectedService?.priceBrl.toFixed(2)}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Seu Nome *
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="João Silva"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  WhatsApp (com DDD) *
                </label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="11999999999"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 text-white rounded-xl font-bold text-lg hover:opacity-90 transition-all shadow-lg disabled:opacity-50"
                style={{ backgroundColor: business.colorHex }}
              >
                {submitting ? 'Agendando...' : 'Confirmar Agendamento'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
