import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const CalendarView = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [schedule, setSchedule] = useState(null);
  const [error, setError] = useState(null);
  
  // Time slots from 8 AM to 6 PM
  const timeSlots = Array.from({ length: 11 }, (_, i) => {
    const hour = i + 8;
    return `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`;
  });
  
  // Days of the week
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const response = await api.getSchedule();
        setSchedule(response.data);
        setError(null);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('No timetable has been generated yet.');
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

  // Function to find a class for a specific day and time
  const findClass = (day, timeSlot) => {
    if (!schedule) return null;
    
    const hourNum = parseInt(timeSlot.split(':')[0]);
    const isPM = timeSlot.includes('PM');
    const hour24 = hourNum + (isPM && hourNum !== 12 ? 12 : 0) - (hourNum === 12 && !isPM ? 12 : 0);
    
    return schedule.find(item => 
      item.day === day && 
      parseInt(item.startTime.split(':')[0]) === hour24
    );
  };

  // Function to determine cell color based on course
  const getCellColor = (classItem) => {
    if (!classItem) return '';
    
    // Generate a consistent color based on course code
    const courseCode = classItem.course.code;
    const colors = [
      'bg-blue-100 dark:bg-blue-800',
      'bg-green-100 dark:bg-green-800',
      'bg-yellow-100 dark:bg-yellow-800',
      'bg-red-100 dark:bg-red-800',
      'bg-purple-100 dark:bg-purple-800',
      'bg-pink-100 dark:bg-pink-800',
      'bg-indigo-100 dark:bg-indigo-800',
      'bg-gray-100 dark:bg-gray-700',
    ];
    
    const colorIndex = courseCode.charCodeAt(0) % colors.length;
    return colors[colorIndex];
  };

  // Check if a cell has a conflict
  const hasConflict = (day, timeSlot) => {
    if (!schedule) return false;
    
    const hourNum = parseInt(timeSlot.split(':')[0]);
    const isPM = timeSlot.includes('PM');
    const hour24 = hourNum + (isPM && hourNum !== 12 ? 12 : 0) - (hourNum === 12 && !isPM ? 12 : 0);
    
    const classesAtTime = schedule.filter(item => 
      item.day === day && 
      parseInt(item.startTime.split(':')[0]) === hour24
    );
    
    return classesAtTime.length > 1;
  };

  return (
    <div className="p-6 w-full animate-fadeIn">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Timetable Calendar View</h1>
        
        {user?.role === 'admin' && (
          <div className="flex space-x-2">
            <button className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Auto-Fix Conflicts
            </button>
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export to PDF
            </button>
            <button className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              Notify Students
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : error ? (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md dark:bg-red-900 dark:text-red-100">
          <p>{error}</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            <div className="grid grid-cols-[100px_1fr_1fr_1fr_1fr_1fr] border-b border-gray-200 dark:border-gray-700">
              <div className="p-3 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 font-medium"></div>
              {days.map(day => (
                <div key={day} className="p-3 bg-gray-100 dark:bg-gray-700 text-center text-gray-500 dark:text-gray-300 font-medium">
                  {day}
                </div>
              ))}
            </div>
            
            {timeSlots.map((timeSlot, index) => (
              <div key={index} className="grid grid-cols-[100px_1fr_1fr_1fr_1fr_1fr] border-b border-gray-200 dark:border-gray-700">
                <div className="p-3 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-300 font-medium text-sm flex items-center justify-center">
                  {timeSlot}
                </div>
                
                {days.map(day => {
                  const classItem = findClass(day, timeSlot);
                  const conflict = hasConflict(day, timeSlot);
                  
                  return (
                    <div 
                      key={`${day}-${timeSlot}`} 
                      className={`p-2 border-r border-gray-200 dark:border-gray-700 min-h-[80px] ${
                        classItem ? getCellColor(classItem) : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                      } ${conflict ? 'animate-shake border-2 border-red-500' : ''}`}
                    >
                      {classItem && (
                        <div className="h-full flex flex-col">
                          <div className="font-medium">{classItem.course.code}</div>
                          <div className="text-sm">{classItem.course.name}</div>
                          <div className="text-xs mt-1">Room: {classItem.room}</div>
                          <div className="text-xs">Faculty: {classItem.faculty}</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;