"""
API Routes for VacaySpace Flask API
נתיבי API עבור VacaySpace
"""
from flask import Blueprint, request, jsonify, make_response
from models import get_db
from hebrew_validator import contains_hebrew, get_hebrew_percentage
import bcrypt
import jwt
from datetime import datetime, timedelta
from functools import wraps
import os
import sqlite3

api = Blueprint('api', __name__)

SECRET_KEY = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')

# JWT Authentication decorator
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.cookies.get('token')
        
        if not token:
            return jsonify({'error': 'Authentication required'}), 401
        
        try:
            data = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
            request.user_id = data['userId']
            request.user_role = data['role']
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token'}), 401
        
        return f(*args, **kwargs)
    return decorated

def admin_required(f):
    @wraps(f)
    @token_required
    def decorated(*args, **kwargs):
        if request.user_role != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        return f(*args, **kwargs)
    return decorated

# Auth routes
@api.route('/auth/register', methods=['POST'])
def register():
    """Register new user - רישום משתמש חדש"""
    data = request.json
    
    email = data.get('email')
    password = data.get('password')
    firstName = data.get('firstName')
    lastName = data.get('lastName')
    
    if not all([email, password, firstName, lastName]):
        return jsonify({'error': 'All fields required'}), 400
    
    conn = get_db()
    cursor = conn.cursor()
    
    # Check if user exists
    cursor.execute('SELECT id FROM users WHERE email = ?', (email,))
    if cursor.fetchone():
        conn.close()
        return jsonify({'error': 'User already exists'}), 400
    
    # Hash password
    hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    # Insert user
    cursor.execute('''
        INSERT INTO users (email, password, firstName, lastName, role)
        VALUES (?, ?, ?, ?, ?)
    ''', (email, hashed, firstName, lastName, 'user'))
    
    user_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    # Create JWT
    token = jwt.encode({
        'userId': user_id,
        'role': 'user',
        'exp': datetime.utcnow() + timedelta(hours=24)
    }, SECRET_KEY, algorithm='HS256')
    
    response = make_response(jsonify({
        'id': user_id,
        'email': email,
        'firstName': firstName,
        'lastName': lastName,
        'role': 'user'
    }), 201)
    
    response.set_cookie('token', token, httponly=True, max_age=86400)
    return response

@api.route('/auth/login', methods=['POST'])
def login():
    """Login user - כניסת משתמש"""
    data = request.json
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        return jsonify({'error': 'Email and password required'}), 400
    
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
    user = cursor.fetchone()
    conn.close()
    
    if not user:
        return jsonify({'error': 'Invalid credentials'}), 401
    
    # Verify password
    if not bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    # Create JWT
    token = jwt.encode({
        'userId': user['id'],
        'role': user['role'],
        'exp': datetime.utcnow() + timedelta(hours=24)
    }, SECRET_KEY, algorithm='HS256')
    
    response = make_response(jsonify({
        'id': user['id'],
        'email': user['email'],
        'firstName': user['firstName'],
        'lastName': user['lastName'],
        'role': user['role']
    }))
    
    response.set_cookie('token', token, httponly=True, max_age=86400)
    return response

@api.route('/auth/logout', methods=['POST'])
def logout():
    """Logout user - יציאת משתמש"""
    response = make_response(jsonify({'message': 'Logged out'}))
    response.set_cookie('token', '', expires=0)
    return response

@api.route('/auth/me', methods=['GET'])
@token_required
def get_current_user():
    """Get current user - קבלת משתמש נוכחי"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT id, email, firstName, lastName, role FROM users WHERE id = ?', 
                   (request.user_id,))
    user = cursor.fetchone()
    conn.close()
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify(dict(user))

# Vacation routes
@api.route('/vacations', methods=['GET'])
def get_vacations():
    """Get all vacations - קבלת כל החופשות"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Get user_id if authenticated
    token = request.cookies.get('token')
    user_id = None
    if token:
        try:
            data = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
            user_id = data['userId']
        except:
            pass
    
    query = '''
        SELECT 
            v.*,
            c.name as countryName,
            COUNT(DISTINCT l.userId) as likesCount,
            CASE WHEN ul.userId IS NOT NULL THEN 1 ELSE 0 END as isLiked,
            CASE WHEN v.description LIKE '%[א-ת]%' THEN 1 ELSE 0 END as hasHebrew
        FROM vacations v
        JOIN countries c ON v.countryId = c.id
        LEFT JOIN likes l ON v.id = l.vacationId
        LEFT JOIN likes ul ON v.id = ul.vacationId AND ul.userId = ?
        GROUP BY v.id
        ORDER BY v.startDate
    '''
    
    cursor.execute(query, (user_id,))
    vacations = cursor.fetchall()
    conn.close()
    
    result = []
    for v in vacations:
        vacation_dict = dict(v)
        # Check Hebrew content
        vacation_dict['hebrewPercentage'] = get_hebrew_percentage(v['description'])
        vacation_dict['hasHebrew'] = contains_hebrew(v['description'])
        result.append(vacation_dict)
    
    return jsonify(result)

@api.route('/vacations', methods=['POST'])
@admin_required
def create_vacation():
    """Create vacation (admin only) - יצירת חופשה (מנהל בלבד)"""
    data = request.json
    
    required = ['destination', 'countryId', 'description', 'price', 'startDate', 'endDate']
    if not all(k in data for k in required):
        return jsonify({'error': 'Missing required fields'}), 400
    
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('''
        INSERT INTO vacations (destination, countryId, description, price, startDate, endDate, imageUrl)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (
        data['destination'],
        data['countryId'],
        data['description'],
        data['price'],
        data['startDate'],
        data['endDate'],
        data.get('imageUrl', '../api/uploads/tropical_beach.jpg')
    ))
    
    vacation_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return jsonify({'id': vacation_id, 'message': 'Vacation created'}), 201

@api.route('/vacations/<int:id>', methods=['PUT'])
@admin_required
def update_vacation(id):
    """Update vacation (admin only) - עדכון חופשה (מנהל בלבד)"""
    data = request.json
    
    conn = get_db()
    cursor = conn.cursor()
    
    # Build update query dynamically
    fields = []
    values = []
    
    for field in ['destination', 'countryId', 'description', 'price', 'startDate', 'endDate', 'imageUrl']:
        if field in data:
            fields.append(f'{field} = ?')
            values.append(data[field])
    
    if not fields:
        return jsonify({'error': 'No fields to update'}), 400
    
    values.append(id)
    query = f"UPDATE vacations SET {', '.join(fields)} WHERE id = ?"
    
    cursor.execute(query, values)
    conn.commit()
    
    if cursor.rowcount == 0:
        conn.close()
        return jsonify({'error': 'Vacation not found'}), 404
    
    conn.close()
    return jsonify({'message': 'Vacation updated'})

@api.route('/vacations/<int:id>', methods=['DELETE'])
@admin_required
def delete_vacation(id):
    """Delete vacation (admin only) - מחיקת חופשה (מנהל בלבד)"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM vacations WHERE id = ?', (id,))
    conn.commit()
    
    if cursor.rowcount == 0:
        conn.close()
        return jsonify({'error': 'Vacation not found'}), 404
    
    conn.close()
    return jsonify({'message': 'Vacation deleted'})

# Like routes
@api.route('/vacations/<int:id>/like', methods=['POST'])
@token_required
def like_vacation(id):
    """Like vacation - לייק לחופשה"""
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        cursor.execute('INSERT INTO likes (userId, vacationId) VALUES (?, ?)',
                      (request.user_id, id))
        conn.commit()
        conn.close()
        return jsonify({'message': 'Vacation liked'})
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({'error': 'Already liked'}), 400

@api.route('/vacations/<int:id>/unlike', methods=['DELETE'])
@token_required
def unlike_vacation(id):
    """Unlike vacation - הסרת לייק"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM likes WHERE userId = ? AND vacationId = ?',
                   (request.user_id, id))
    conn.commit()
    
    if cursor.rowcount == 0:
        conn.close()
        return jsonify({'error': 'Like not found'}), 404
    
    conn.close()
    return jsonify({'message': 'Vacation unliked'})

# Countries route
@api.route('/countries', methods=['GET'])
def get_countries():
    """Get all countries - קבלת כל המדינות"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM countries ORDER BY name')
    countries = cursor.fetchall()
    conn.close()
    
    return jsonify([dict(c) for c in countries])

# Hebrew validation endpoint
@api.route('/validate-hebrew', methods=['POST'])
def validate_hebrew():
    """Validate if text contains Hebrew - בדיקת תוכן עברי"""
    data = request.json
    text = data.get('text', '')
    
    result = {
        'hasHebrew': contains_hebrew(text),
        'hebrewPercentage': get_hebrew_percentage(text),
        'text': text
    }
    
    return jsonify(result)
