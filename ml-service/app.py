from flask import Flask, request, jsonify
from flask_cors import CORS
import random

app = Flask(__name__)
CORS(app)

@app.route('/ml/generate', methods=['POST'])
def generate_timetable():
    # Get input data
    data = request.json
    
    students = data.get('students', [])
    faculty = data.get('faculty', [])
    courses = data.get('courses', [])
    rooms = data.get('rooms', [])
    timeslots = data.get('timeslots', [])
    
    # Initialize empty schedule
    schedule = []
    
    # Track assigned slots for faculty and rooms
    faculty_assignments = {f['id']: [] for f in faculty}
    room_assignments = {r['id']: [] for r in rooms}
    
    # Greedy algorithm: assign each course to first available room/timeslot
    for course in courses:
        faculty_id = course['facultyId']
        
        # Find available timeslot and room
        assigned = False
        for timeslot in timeslots:
            if timeslot['id'] in faculty_assignments[faculty_id]:
                continue  # Faculty already busy in this timeslot
                
            for room in rooms:
                if timeslot['id'] in room_assignments[room['id']]:
                    continue  # Room already occupied in this timeslot
                
                # Assign course to this room and timeslot
                schedule.append({
                    'courseId': course['id'],
                    'courseTitle': course['title'],
                    'facultyId': faculty_id,
                    'roomId': room['id'],
                    'timeslotId': timeslot['id'],
                    'day': timeslot['day'],
                    'time': timeslot['time']
                })
                
                # Mark timeslot as used for this faculty and room
                faculty_assignments[faculty_id].append(timeslot['id'])
                room_assignments[room['id']].append(timeslot['id'])
                
                assigned = True
                break
                
            if assigned:
                break
                
        # If no slot found, report that course couldn't be scheduled
        if not assigned:
            print(f"Warning: Could not schedule course {course['id']}")
    
    return jsonify(schedule)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)