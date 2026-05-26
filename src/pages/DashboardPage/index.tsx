import { Link } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import MyBookings from '@/components/dashboard/MyBookings';
import TeamCalendar from '@/components/dashboard/TeamCalendar';
import { useAuth } from '@/hooks/useAuth.ts';

const getGreeting = (): string => {
  const h = new Date().getHours();
  if (h < 12) return 'Добрий ранок';
  if (h < 17) return 'Добрий день';
  return 'Доброго вечора';
};

const Index = () => {
  const { currentUser, isAdmin } = useAuth();
  const name = currentUser?.displayName ?? currentUser?.email ?? 'User';

  return (
    <MainLayout>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          {getGreeting()}, {name.split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {new Date().toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-start">

        <div className="flex flex-col gap-5">
          <Link
            to="/rooms"
            className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col gap-4 hover:shadow-md hover:border-indigo-200 transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Переговорні кімнати</h3>
              <p className="mt-0.5 text-xs text-gray-400">
                {isAdmin ? 'Перегляд, додавання та керування кімнатами' : 'Перегляд кімнат та бронювання'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 self-start text-xs font-semibold text-indigo-600">
              Відкрити
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </Link>

          {isAdmin && (
            <Link
              to="/admin"
              className="bg-amber-50 rounded-xl border border-amber-200 shadow-sm p-5 flex items-center gap-3 hover:shadow-md hover:border-amber-300 transition-all"
            >
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                <svg className="w-4.5 h-4.5 text-amber-600 w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-amber-900">Адмін-панель</p>
                <p className="text-xs text-amber-700">Розгляд заявок</p>
              </div>
              <svg className="w-4 h-4 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          {currentUser && <MyBookings userId={currentUser.uid} />}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 sm:col-span-2 lg:col-span-1">
          <TeamCalendar isAdmin={isAdmin} />
        </div>

      </div>
    </MainLayout>
  );
};

export default Index;
