import { useState, useEffect } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import api from '../services/api';

// Draggable class item component
const ClassItem = ({ id, classData, index, moveClass }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'class',
    item: { id, index },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      className={`p-2 rounded-md cursor-move ${isDragging ? 'opacity-50' : ''}`}
      style={{ backgroundColor: classData.color }}
    >
      <div className="font-medium">{classData.course.code}</div>
      <div className="text-sm">{classData.course.name}</div>
      <div className="text-xs mt-1">Room: {classData.room}</div>
      <div className="text-xs">Faculty: {classData.faculty}</div>
    </div>
  );
};

// Droppable cell component
const TimeSlotCell = ({ day, time, children, onDrop, hasClass }) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'class',
    drop: (item) => onDrop(item.id, day, time),
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }));

  return (
    <div
      ref={drop}
      className={`border border-gray-200 dark:border-gray-700 p-2 min-h-[80px] ${
        isOver ? 'bg-blue-100 dark:bg-blue-800' : hasClass ? '' : 'bg-gray-50 dark:bg-gray-800'
      }`}
    >
      {children}
    </div>
  );
};

const ManualEdit = () => {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentClass, setCurrentClass] = useState(null);
  const [availableFaculty, setAvailableFaculty] = useState([]);
  const [availableRooms, setAvailableRooms] = useState(['101', '102', '103', '104', '201', '202', '203']);

  // Time slots from 8 AM to 6 PM
  const timeSlots = Array.from({ length: 11 }, (_, i) => {
    const hour = i + 8;
    return `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`;
  });
  
  // Days of the week
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  // Generate colors for courses
  const generateColor = (courseCode) => {
    const colors = [
      'bg-blue-200 dark:bg-blue-700',
      'bg-green-200 dark:bg-green-700',
      'bg-yellow-200 dark:bg-yellow-700',
      'bg-red-200 dark:bg-red-700',
      'bg-purple-200 dark:bg-purple-700',
      'bg-pink-200 dark:bg-pink-700',
      'bg-indigo-200 dark:bg-indigo-700',
    ];
    
    const colorIndex = courseCode.charCodeAt(0) % colors.length;
    return colors[colorIndex];
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch schedule
        const scheduleResponse = await api.getSchedule();
        
        // Add color and id to each class
        const enhancedSchedule = scheduleResponse.data.map((item, index) => ({
          ...item,
          id: `class-${index}`,
          color: generateColor(item.course.code)
        }));
        
        setSchedule(enhancedSchedule);
        
        // Fetch faculty list
        const facultyResponse = await api.getFaculty();
        setAvailableFaculty(facultyResponse.data);
        
        setError(null);
      } catch (err) {
        setError('Failed to load data. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Find class for a specific day and time
  const findClass = (day, timeSlot) => {
    if (!schedule.length) return null;
    
    const hourNum = parseInt(timeSlot.split(':')[0]);
    const isPM = timeSlot.includes('PM');
    const hour24 = hourNum + (isPM && hourNum !== 12 ? 12 : 0) - (hourNum === 12 && !isPM ? 12 : 0);
    
    return schedule.find(item => 
      item.day === day && 
      parseInt(item.startTime.split(':')[0]) === hour24
    );
  };

  // Handle dropping a class into a new time slot
  const handleDrop = (classId, newDay, newTime) => {
    const updatedSchedule = [...schedule];
    const classIndex = updatedSchedule.findIndex(item => item.id === classId);
    
    if (classIndex !== -1) {
      const hourNum = parseInt(newTime.split(':')[0]);
      const isPM = newTime.includes('PM');
      const hour24 = hourNum + (isPM && hourNum !== 12 ? 12 : 0) - (hourNum === 12 && !isPM ? 12 : 0);
      
      updatedSchedule[classIndex] = {
        ...updatedSchedule[classIndex],
        day: newDay,
        startTime: `${hour24}:00`,
        endTime: `${hour24 + 1}:00`
      };
      
      setSchedule(updatedSchedule);
    }
  };

  // Open edit modal for a class
  const openEditModal = (classData) => {
    setCurrentClass(classData);
    setShowModal(true);
  };

  // Save changes from modal
  const saveChanges = () => {
    if (!currentClass) return;
    
    const updatedSchedule = schedule.map(item => 
      item.id === currentClass.id ? currentClass : item
    );
    
    setSchedule(updatedSchedule);
    setShowModal(false);
    setCurrentClass(null);
  };

  // Save all changes to the backend
  const saveAllChanges = async () => {
    try {
      setLoading(true);
      // Format data for API
      const formattedSchedule = schedule.map(({ id, color, ...item }) => item);
      await api.updateSchedule(formattedSchedule);
      alert('Timetable saved successfully!');
    } catch (error) {
      console.error('Error saving timetable:', error);
      setError('Failed to save changes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Check for conflicts in the schedule
  const checkConflicts = () => {
    const conflicts = [];
    
    // Check for room conflicts
    days.forEach(day => {
      timeSlots.forEach(time => {
        const hourNum = parseInt(time.split(':')[0]);
        const isPM = time.includes('PM');
        const hour24 = hourNum + (isPM && hourNum !== 12 ? 12 : 0) - (hourNum === 12 && !isPM ? 12 : 0);
        
        const classesAtTime = schedule.filter(item => 
          item.day === day && 
          parseInt(item.startTime.split(':')[0]) === hour24
        );
        
        // Check for room conflicts
        const rooms = {};
        classesAtTime.forEach(cls => {
          if (rooms[cls.room]) {
            conflicts.push({
              type: 'room',
              day,
              time: `${hour24}:00`,
              room: cls.room,
              classes: [rooms[cls.room], cls]
            });
          } else {
            rooms[cls.room] = cls;
          }
        });
        
        // Check for faculty conflicts
        const faculty = {};
        classesAtTime.forEach(cls => {
          if (faculty[cls.faculty]) {
            conflicts.push({
              type: 'faculty',
              day,
              time: `${hour24}:00`,
              faculty: cls.faculty,
              classes: [faculty[cls.faculty], cls]
            });
          } else {
            faculty[cls.faculty] = cls;
          }
        });
      });
    });
    
    return conflicts;
  };

  // Auto-fix conflicts
  const autoFixConflicts = () => {
    const conflicts = checkConflicts();
    if (conflicts.length === 0) {
      alert('No conflicts to fix!');
      return;
    }
    
    const updatedSchedule = [...schedule];
    
    conflicts.forEach(conflict => {
      // Move the second class to a different time slot
      const classToMove = conflict.classes[1];
      const classIndex = updatedSchedule.findIndex(item => 
        item.id === classToMove.id
      );
      
      if (classIndex !== -1) {
        // Find an available time slot
        let found = false;
        for (const day of days) {
          for (let hour = 8; hour < 18; hour++) {
            // Check if this slot is available
            const conflictingClass = updatedSchedule.find(item => 
              item.day === day && 
              parseInt(item.startTime.split(':')[0]) === hour &&
              (item.room === classToMove.room || item.faculty === classToMove.faculty)
            );
            
            if (!conflictingClass) {
              updatedSchedule[classIndex] = {
                ...updatedSchedule[classIndex],
                day,
                startTime: `${hour}:00`,
                endTime: `${hour + 1}:00`
              };
              found = true;
              break;
            }
          }
          if (found) break;
        }
      }
    });
    
    setSchedule(updatedSchedule);
    alert(`Fixed ${conflicts.length} conflicts!`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md dark:bg-red-900 dark:text-red-100">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const conflicts = checkConflicts();

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="p-6 w-full animate-fadeIn">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Manual Timetable Editor</h1>
          
          <div className="flex space-x-2">
            <button 
              onClick={autoFixConflicts}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Auto-Fix Conflicts
            </button>
            <button 
              onClick={saveAllChanges}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              Save Changes
            </button>
          </div>
        </div>

        {conflicts.length > 0 && (
          <div className="mb-6 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md dark:bg-red-900 dark:text-red-100 animate-shake">
            <h2 className="font-bold">⚠️ {conflicts.length} Conflicts Detected</h2>
            <p>There are scheduling conflicts that need to be resolved. Use Auto-Fix or manually adjust the schedule.</p>
          </div>
        )}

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
                  
                  return (
                    <TimeSlotCell 
                      key={`${day}-${timeSlot}`} 
                      day={day} 
                      time={timeSlot} 
                      onDrop={handleDrop}
                      hasClass={!!classItem}
                    >
                      {classItem && (
                        <div onClick={() => openEditModal(classItem)}>
                          <ClassItem 
                            id={classItem.id} 
                            classData={classItem} 
                            index={schedule.findIndex(item => item.id === classItem.id)}
                            moveClass={handleDrop}
                          />
                        </div>
                      )}
                    </TimeSlotCell>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showModal && currentClass && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-scaleIn">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Edit Class</h2>
            
            <div className="mb-4">
              <label className="block text-gray-700 dark:text-gray-300 mb-2">Course</label>
              <div className="font-medium">{currentClass.course.code} - {currentClass.course.name}</div>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 dark:text-gray-300 mb-2">Faculty</label>
              <select 
                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                value={currentClass.faculty}
                onChange={(e) => setCurrentClass({...currentClass, faculty: e.target.value})}
              >
                {availableFaculty.map(faculty => (
                  <option key={faculty.id} value={faculty.name}>{faculty.name}</option>
                ))}
              </select>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 dark:text-gray-300 mb-2">Room</label>
              <select 
                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                value={currentClass.room}
                onChange={(e) => setCurrentClass({...currentClass, room: e.target.value})}
              >
                {availableRooms.map(room => (
                  <option key={room} value={room}>{room}</option>
                ))}
              </select>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 dark:text-gray-300 mb-2">Day</label>
              <select 
                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                value={currentClass.day}
                onChange={(e) => setCurrentClass({...currentClass, day: e.target.value})}
              >
                {days.map(day => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 dark:text-gray-300 mb-2">Time</label>
              <select 
                className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                value={`${parseInt(currentClass.startTime.split(':')[0])}:00`}
                onChange={(e) => {
                  const hour = parseInt(e.target.value);
                  setCurrentClass({
                    ...currentClass, 
                    startTime: `${hour}:00`,
                    endTime: `${hour + 1}:00`
                  });
                }}
              >
                {Array.from({ length: 11 }, (_, i) => i + 8).map(hour => (
                  <option key={hour} value={`${hour}:00`}>
                    {hour > 12 ? hour - 12 : hour}:00 {hour >= 12 ? 'PM' : 'AM'}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex justify-end space-x-2">
              <button 
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button 
                onClick={saveChanges}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </DndProvider>
  );
};

export default ManualEdit;