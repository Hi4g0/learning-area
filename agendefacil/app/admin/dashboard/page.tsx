'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle, Copy, Share2, Calendar, Clock, DollarSign, LogOut } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  businessId: string;
  business: {
    id: string;
    name: string;
    slug: string;
    whatsappContact: string;
    colorHex: string;
  };
}

interface Service {
  id: string;
  name: string;
  durationMin: number;
  priceBrl: number;
}

interface Appointment {
  id: string;
  clientName: string;
  clientPhone: string;
  startTime: string;
  status: string;
  service: Service;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [newService, setNewService] = useState({ name: '', durationMin: 30, priceBrl: 0 });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);

    fetchData(token, parsedUser.businessId);
  }, [router]);

  const fetchData = async (token: string, businessId: string) => {
    try {
      const [appointmentsRes, servicesRes] = await Promise.all([
        fetch('/api/appointments', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`/api/services?businessId=${businessId}`),
      ]);

      const appointmentsData = await appointmentsRes.json();
      const servicesData = await servicesRes.json();

      setAppointments(appointmentsData.appointments || []);
      setServices(servicesData.services || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const copyBookingLink = () => {
    const link = `${process.env.NEXT_PUBLIC_APP_URL}/${user?.business.slug}`;
    navigator.clipboard.writeText(link);
    alert('Link copiado!');
  };

  const shareOnWhatsApp = () => {
    const link = `${process.env.NEXT_PUBLIC_APP_URL}/${user?.business.slug}`;
    const message = `Olá! Agende seu horário pelo nosso sistema: ${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  const confirmAppointment = async (appointment: Appointment) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      await fetch(`/api/appointments/${appointment.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'CONFIRMED' }),
      });

      // Send WhatsApp confirmation
      const message = `Olá ${appointment.clientName}! ✅\n\nSeu agendamento em ${user?.business.name} foi CONFIRMADO:\n\n📋 Serviço: ${appointment.service.name}\n📅 Data/Hora: ${format(new Date(appointment.startTime), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}\n\nNos vemos em breve!`;
      
      await fetch('/api/whatsapp/send-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          phone: appointment.clientPhone,
          message,
        }),
      });

      // Refresh appointments
      fetchData(token, user!.businessId);
    } catch (error) {
      console.error('Error confirming appointment:', error);
    }
  };

  const deleteAppointment = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este agendamento?')) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      await fetch(`/api/appointments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      fetchData(token, user!.businessId);
    } catch (error) {
      console.error('Error deleting appointment:', error);
    }
  };

  const createService = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newService),
      });

      setShowServiceModal(false);
      setNewService({ name: '', durationMin: 30, priceBrl: 0 });
      fetchData(token, user!.businessId);
    } catch (error) {
      console.error('Error creating service:', error);
    }
  };

  const deleteService = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este serviço?')) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      await fetch(`/api/services/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      fetchData(token, user!.businessId);
    } catch (error) {
      console.error('Error deleting service:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      CONFIRMED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
    };
    const labels = {
      PENDING: 'Pendente',
      CONFIRMED: 'Confirmado',
      CANCELLED: 'Cancelado',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const stats = {
    today: appointments.filter(a => 
      format(new Date(a.startTime), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
    ).length,
    thisWeek: appointments.filter(a => {
      const date = new Date(a.startTime);
      const now = new Date();
      const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
      return date >= weekStart;
    }).length,
    thisMonth: appointments.filter(a => 
      format(new Date(a.startTime), 'yyyy-MM') === format(new Date(), 'yyyy-MM')
    ).length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user?.business.name}</h1>
              <p className="text-sm text-gray-600">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl transition-all"
            >
              <LogOut size={20} />
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Booking Link Card */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-6 mb-8 text-white">
          <h2 className="text-xl font-bold mb-2">Seu Link de Agendamento</h2>
          <p className="text-blue-100 mb-4 text-sm">Compartilhe este link com seus clientes</p>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 mb-4">
            <p className="font-mono text-sm break-all">
              {process.env.NEXT_PUBLIC_APP_URL}/{user?.business.slug}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={copyBookingLink}
              className="flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition-all"
            >
              <Copy size={18} />
              Copiar Link
            </button>
            <button
              onClick={shareOnWhatsApp}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-all"
            >
              <Share2 size={18} />
              Compartilhar no WhatsApp
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="text-blue-600" size={24} />
              <h3 className="font-semibold text-gray-700">Hoje</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.today}</p>
            <p className="text-sm text-gray-500">agendamentos</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="text-green-600" size={24} />
              <h3 className="font-semibold text-gray-700">Esta Semana</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.thisWeek}</p>
            <p className="text-sm text-gray-500">agendamentos</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="text-purple-600" size={24} />
              <h3 className="font-semibold text-gray-700">Este Mês</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.thisMonth}</p>
            <p className="text-sm text-gray-500">agendamentos</p>
          </div>
        </div>

        {/* Services Section */}
        <div className="bg-white rounded-3xl shadow-sm p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Serviços</h2>
            <button
              onClick={() => setShowServiceModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
            >
              + Novo Serviço
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((service) => (
              <div key={service.id} className="border border-gray-200 rounded-xl p-4">
                <h3 className="font-semibold text-gray-900 mb-2">{service.name}</h3>
                <p className="text-sm text-gray-600 mb-1">⏱️ {service.durationMin} minutos</p>
                <p className="text-lg font-bold text-blue-600 mb-3">
                  R$ {service.priceBrl.toFixed(2)}
                </p>
                <button
                  onClick={() => deleteService(service.id)}
                  className="text-red-600 text-sm hover:text-red-700"
                >
                  Excluir
                </button>
              </div>
            ))}
          </div>
          
          {services.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              Nenhum serviço cadastrado. Adicione serviços para começar a receber agendamentos.
            </p>
          )}
        </div>

        {/* Appointments Section */}
        <div className="bg-white rounded-3xl shadow-sm p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Agendamentos</h2>
          
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <div key={appointment.id} className="border border-gray-200 rounded-xl p-5 hover:border-blue-300 transition-all">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{appointment.clientName}</h3>
                      {getStatusBadge(appointment.status)}
                    </div>
                    <p className="text-gray-600 mb-1">📋 {appointment.service.name}</p>
                    <p className="text-gray-600 mb-1">
                      📅 {format(new Date(appointment.startTime), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    </p>
                    <p className="text-gray-600">💰 R$ {appointment.service.priceBrl.toFixed(2)}</p>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <a
                      href={`https://wa.me/${appointment.clientPhone.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá ${appointment.clientName}!`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-all"
                    >
                      <MessageCircle size={18} />
                      WhatsApp
                    </a>
                    
                    {appointment.status === 'PENDING' && (
                      <button
                        onClick={() => confirmAppointment(appointment)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
                      >
                        Confirmar
                      </button>
                    )}
                    
                    <button
                      onClick={() => deleteAppointment(appointment.id)}
                      className="px-4 py-2 border border-red-300 text-red-600 rounded-xl font-semibold hover:bg-red-50 transition-all"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {appointments.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              Nenhum agendamento ainda. Compartilhe seu link para começar!
            </p>
          )}
        </div>
      </div>

      {/* Service Modal */}
      {showServiceModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Novo Serviço</h2>
            <form onSubmit={createService} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Serviço
                </label>
                <input
                  type="text"
                  value={newService.name}
                  onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Ex: Corte de Cabelo"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duração (minutos)
                </label>
                <input
                  type="number"
                  value={newService.durationMin}
                  onChange={(e) => setNewService({ ...newService, durationMin: parseInt(e.target.value) })}
                  required
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preço (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={newService.priceBrl}
                  onChange={(e) => setNewService({ ...newService, priceBrl: parseFloat(e.target.value) })}
                  required
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowServiceModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
                >
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
