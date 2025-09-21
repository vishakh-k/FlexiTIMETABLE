import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [schedule, setSchedule] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const response = await api.getSchedule();
        setSchedule(response.data);
        setError(null);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('No timetable has been generated yet. Please contact an administrator.');
        } else {
          setError('Failed to load timetable. Please try again later.');
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, []);

  // Group schedule by day for better display
  const scheduleByDay = schedule ? schedule.reduce((acc, item) => {
    if (!acc[item.day]) {
      acc[item.day] = [];
    }
    acc[item.day].push(item);
    return acc;
  }, {}) : {};

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">AI Timetable Optimizer</h1>
            </div>
            <div className="flex items-center">
              <span className="mr-4 text-sm text-gray-700">Welcome, {user?.username}</span>
              <button
                onClick={logout}
                className="px-3 py-1 text-sm text-white bg-red-600 rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="py-10">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Student Dashboard</h2>
            <p className="mt-1 text-gray-600">View your class timetable</p>
          </div>

          <div className="p-6 bg-white rounded-lg shadow">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <p className="text-gray-500">Loading timetable...</p>
              </div>
            ) : error ? (
              <div className="p-4 text-sm text-red-700 bg-red-100 rounded-md">
                {error}
              </div>
            ) : !schedule || schedule.length === 0 ? (
              <div className="p-4 text-sm text-yellow-700 bg-yellow-100 rounded-md">
                No classes have been scheduled yet.
              </div>
            ) : (
              <div>
                <h3 className="mb-4 text-lg font-medium text-gray-900">Your Class Schedule</h3>
                
                {Object.keys(scheduleByDay).map(day => (
                  <div key={day} className="mb-6">
                    <h4 className="mb-2 text-md font-medium text-gray-800">{day}</h4>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Time</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Course</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Faculty</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Room</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {scheduleByDay[day].map((item, index) => (
                            <tr key={index}>
                              <td className="px-6 py-4 whitespace-nowrap">{item.time}</td>
                              <td className="px-6 py-4 whitespace-nowrap">{item.courseTitle}</td>
                              <td className="px-6 py-4 whitespace-nowrap">{item.facultyId}</td>
                              <td className="px-6 py-4 whitespace-nowrap">{item.roomId}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;