from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
CORS(app)


# Create database
def create_database():
    conn = sqlite3.connect("skillswap.db")
    cursor = conn.cursor()

    # Students table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        college TEXT,
        email TEXT UNIQUE,
        password TEXT,
        teach TEXT,
        learn TEXT
    )
    """)

    # Connection requests table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS connection_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_email TEXT,
        receiver_id INTEGER,
        status TEXT DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    conn.close()


create_database()


# Home page
@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to SkillSwap Backend!",
        "status": "Running successfully"
    })


# Student registration
@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    conn = None

    try:
        conn = sqlite3.connect("skillswap.db")
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO students
            (name, college, email, password, teach, learn)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            data["name"],
            data["college"],
            data["email"],
            generate_password_hash(data["password"]),
            data["teach"],
            data["learn"]
        ))

        conn.commit()

        return jsonify({
            "message": "Registration successful!"
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "message": "Email already registered!"
        }), 409

    except sqlite3.Error as error:
        return jsonify({
            "message": "Database error: " + str(error)
        }), 500

    finally:
        if conn:
            conn.close()
@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    conn = sqlite3.connect("skillswap.db")
    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM students WHERE email = ?",
        (data["email"],)
    )

    student = cursor.fetchone()
    conn.close()

    if student and check_password_hash(student[4], data["password"]):
        return jsonify({
            "message": "Login successful!",
            "name": student[1]
        }), 200

    return jsonify({
        "message": "Invalid email or password!"
    }), 401


@app.route("/students", methods=["GET"])
def get_students():
    conn = sqlite3.connect("skillswap.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, name, college, teach, learn
        FROM students
    """)

    students = cursor.fetchall()
    conn.close()

    student_list = []

    for student in students:
        student_list.append({
            "id": student[0],
            "name": student[1],
            "college": student[2],
            "teach": student[3],
            "learn": student[4]
        })

    return jsonify(student_list)
    # Send connection request
@app.route("/connect", methods=["POST"])
def send_connection():
    data = request.get_json()

    sender_email = data["sender_email"]
    receiver_id = data["receiver_id"]

    conn = sqlite3.connect("skillswap.db")
    cursor = conn.cursor()

    cursor.execute(
        "SELECT id FROM students WHERE email = ?",
        (sender_email,)
    )
    sender = cursor.fetchone()

    cursor.execute(
        "SELECT id FROM students WHERE id = ?",
        (receiver_id,)
    )
    receiver = cursor.fetchone()

    if not sender or not receiver:
        conn.close()
        return jsonify({"message": "Student not found!"}), 404

    if sender[0] == receiver[0]:
        conn.close()
        return jsonify({"message": "You cannot connect with yourself!"}), 400

    cursor.execute("""
        INSERT INTO connection_requests
        (sender_email, receiver_id)
        VALUES (?, ?)
    """, (sender_email, receiver_id))

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Connection request sent successfully!"
    }), 201


# View incoming connection requests
@app.route("/requests", methods=["GET"])
def get_requests():
    email = request.args.get("email")

    conn = sqlite3.connect("skillswap.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT
            connection_requests.id,
            students.name,
            students.email,
            connection_requests.status
        FROM connection_requests
        JOIN students
        ON connection_requests.sender_email = students.email
        JOIN students AS receiver
        ON connection_requests.receiver_id = receiver.id
        WHERE receiver.email = ?
    """, (email,))

    requests_list = cursor.fetchall()
    conn.close()

    result = []

    for item in requests_list:
        result.append({
            "request_id": item[0],
            "sender_name": item[1],
            "sender_email": item[2],
            "status": item[3]
        })

    return jsonify(result)


# Accept or reject connection request
@app.route("/requests/<int:request_id>", methods=["POST"])
def update_request(request_id):
    data = request.get_json()
    status = data.get("status")

    if status not in ["Accepted", "Rejected"]:
        return jsonify({"message": "Invalid status!"}), 400

    conn = sqlite3.connect("skillswap.db")
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE connection_requests
        SET status = ?
        WHERE id = ?
    """, (status, request_id))

    conn.commit()
    conn.close()

    return jsonify({"message": "Request " + status + "!"})

# VIEW ACCEPTED CONNECTIONS
@app.route("/connections", methods=["GET"])
def get_connections():

    email = request.args.get("email")

    conn = sqlite3.connect("skillswap.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT students.id, students.name, students.college,
               students.teach, students.learn
        FROM connection_requests
        JOIN students
        ON connection_requests.receiver_id = students.id
        WHERE connection_requests.sender_email = ?
        AND connection_requests.status = 'Accepted'

        UNION

        SELECT sender.id, sender.name, sender.college,
               sender.teach, sender.learn
        FROM connection_requests
        JOIN students AS sender
        ON connection_requests.sender_email = sender.email
        JOIN students AS receiver
        ON connection_requests.receiver_id = receiver.id
        WHERE receiver.email = ?
        AND connection_requests.status = 'Accepted'
    """, (email, email))

    rows = cursor.fetchall()
    conn.close()

    connections = []

    for row in rows:
        connections.append({
            "id": row[0],
            "name": row[1],
            "college": row[2],
            "teach": row[3],
            "learn": row[4]
        })

    return jsonify(connections)
# Run Flask server
if __name__ == "__main__":
    app.run(debug=True)