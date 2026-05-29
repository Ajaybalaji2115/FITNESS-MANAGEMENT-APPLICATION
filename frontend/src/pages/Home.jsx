import { Link } from 'react-router-dom';
import { Calendar, UserPlus, Clock, ArrowRight, Star } from 'lucide-react';

const Home = () => {
  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-white overflow-hidden border-b border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32 pt-20">
            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <div className="sm:text-center lg:text-left">
                <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                  <span className="block xl:inline">Healthcare at your</span>{' '}
                  <span className="block text-primary xl:inline">fingertips</span>
                </h1>
                <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  Book appointments with the best doctors in your city. Manage your health records, consult specialists, and take control of your well-being.
                </p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    <Link to="/doctors" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-full text-white bg-primary hover:bg-sky-600 md:py-4 md:text-lg md:px-10 transition-all">
                      Find a Doctor
                    </Link>
                  </div>
                  <div className="mt-3 sm:mt-0 sm:ml-3">
                    <Link to="/register" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-full text-primary bg-sky-100 hover:bg-sky-200 md:py-4 md:text-lg md:px-10 transition-all">
                      Register Now
                    </Link>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 bg-sky-50 flex items-center justify-center">
          <div className="p-12 w-full h-full flex flex-col justify-center gap-8 relative overflow-hidden">
             {/* Decorative Background Circles */}
             <div className="absolute top-10 right-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
             <div className="absolute bottom-10 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl"></div>
             
             {/* Floating cards simulation */}
             <div className="bg-white p-6 rounded-2xl shadow-xl z-10 transform translate-x-12 hover:-translate-y-2 transition-transform duration-300">
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                   <Calendar className="w-6 h-6" />
                 </div>
                 <div>
                   <h3 className="font-bold text-gray-800">Appointment Confirmed</h3>
                   <p className="text-sm text-gray-500">Dr. Sarah Jenkins • Tomorrow, 10:00 AM</p>
                 </div>
               </div>
             </div>
             
             <div className="bg-white p-6 rounded-2xl shadow-xl z-10 transform -translate-x-8 hover:-translate-y-2 transition-transform duration-300">
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-blue-100 text-primary rounded-full flex items-center justify-center">
                   <Star className="w-6 h-6" />
                 </div>
                 <div>
                   <h3 className="font-bold text-gray-800">Top Rated Specialists</h3>
                   <p className="text-sm text-gray-500">Access to 500+ verified doctors</p>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-base text-primary font-semibold tracking-wide uppercase">Features</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              A better way to get healthcare
            </p>
          </div>

          <div className="mt-20">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {/* Feature 1 */}
              <div className="pt-6">
                <div className="flow-root bg-white rounded-2xl px-6 pb-8 shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 h-full">
                  <div className="-mt-6">
                    <div>
                      <span className="inline-flex items-center justify-center p-3 bg-primary rounded-xl shadow-lg">
                        <UserPlus className="h-6 w-6 text-white" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-8 text-xl font-medium text-gray-900 tracking-tight">Easy Registration</h3>
                    <p className="mt-5 text-base text-gray-500">
                      Create your patient or doctor profile in seconds. Secure and hassle-free onboarding process.
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="pt-6">
                <div className="flow-root bg-white rounded-2xl px-6 pb-8 shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 h-full">
                  <div className="-mt-6">
                    <div>
                      <span className="inline-flex items-center justify-center p-3 bg-primary rounded-xl shadow-lg">
                        <Calendar className="h-6 w-6 text-white" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-8 text-xl font-medium text-gray-900 tracking-tight">Instant Booking</h3>
                    <p className="mt-5 text-base text-gray-500">
                      Find the right doctor by specialty and book your preferred time slot instantly without any phone calls.
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="pt-6">
                <div className="flow-root bg-white rounded-2xl px-6 pb-8 shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 h-full">
                  <div className="-mt-6">
                    <div>
                      <span className="inline-flex items-center justify-center p-3 bg-primary rounded-xl shadow-lg">
                        <Clock className="h-6 w-6 text-white" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-8 text-xl font-medium text-gray-900 tracking-tight">Time Management</h3>
                    <p className="mt-5 text-base text-gray-500">
                      Doctors can easily manage their availability, approve appointments, and keep track of their daily schedule.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
