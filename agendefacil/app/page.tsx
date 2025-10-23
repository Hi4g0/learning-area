import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl p-8 md:p-12">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            AgendeFácil
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-12">
            Sistema de agendamentos para pequenos negócios
          </p>
          
          <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
            <Link
              href="/login"
              className="px-8 py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl w-full md:w-auto"
            >
              Fazer Login
            </Link>
            <Link
              href="/signup"
              className="px-8 py-4 bg-white text-blue-600 border-2 border-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition-all w-full md:w-auto"
            >
              Criar Conta
            </Link>
          </div>

          <div className="mt-16 grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl mb-3">📅</div>
              <h3 className="font-semibold text-lg mb-2">Agendamento Fácil</h3>
              <p className="text-gray-600 text-sm">Seus clientes agendam em segundos</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-3">💬</div>
              <h3 className="font-semibold text-lg mb-2">WhatsApp Integrado</h3>
              <p className="text-gray-600 text-sm">Notificações automáticas</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-3">⚡</div>
              <h3 className="font-semibold text-lg mb-2">Rápido e Simples</h3>
              <p className="text-gray-600 text-sm">Interface limpa e intuitiva</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
