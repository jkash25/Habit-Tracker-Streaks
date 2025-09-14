from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
import uuid
import boto3
from boto3.dynamodb.conditions import Key
from datetime import date, timedelta


app = Flask(__name__)
CORS(app)
app.config["JWT_SECRET_KEY"] = "super-secret"  # Change this in production
jwt = JWTManager(app)
bcrypt = Bcrypt(app)

# In-memory database (replace with DynamoDB later)
#habits = []


dynamodb = boto3.resource("dynamodb", region_name="us-east-1")
habits_table = dynamodb.Table("Habits")
users_table = dynamodb.Table("Users")

def calculate_current_streak(completed_dates):
    if not completed_dates:
        return 0
    today = date.today()
    completed = set(completed_dates)
    streak = 0
    current_day = today
    while current_day.isoformat() in completed:
        streak += 1
        current_day -= timedelta(days=1)
    return streak


@app.route("/register", methods=["POST"])
def register():
    data = request.json
    email = data["email"]
    password = data["password"]

    # Check if user exists
    resp = users_table.scan(FilterExpression=boto3.dynamodb.conditions.Attr("email").eq(email))
    if resp["Items"]:
        return jsonify({"error": "Email already registered"}), 400

    password_hash = bcrypt.generate_password_hash(password).decode("utf-8")
    user_id = str(uuid.uuid4())
    users_table.put_item(Item={
        "id": user_id,
        "email": email,
        "password_hash": password_hash
    })

    access_token = create_access_token(identity=user_id)
    return jsonify({"access_token": access_token, "user_id": user_id})

@app.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data["email"]
    password = data["password"]

    resp = users_table.scan(FilterExpression=boto3.dynamodb.conditions.Attr("email").eq(email))
    if not resp["Items"]:
        return jsonify({"error": "Invalid credentials"}), 401

    user = resp["Items"][0]
    if not bcrypt.check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Invalid credentials"}), 401

    access_token = create_access_token(identity=user["id"])
    return jsonify({"access_token": access_token, "user_id": user["id"]})


@app.route("/habits", methods=["GET"])
@jwt_required()
def get_habits():
    user_id = get_jwt_identity()
    resp = habits_table.scan(FilterExpression=boto3.dynamodb.conditions.Attr("user_id").eq(user_id))
    return jsonify(resp["Items"])

@app.route("/habits", methods=["POST"])
@jwt_required()
def add_habit():
    user_id = get_jwt_identity()
    data = request.json
    habit = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "name": data["name"],
        "description": data.get("description", ""),
        "color": data.get("color", "#22c55e"),
        "createdAt": date.today().isoformat(),
        "completedDates": [],
        "currentStreak": 0,
        "longestStreak": 0,
    }
    habits_table.put_item(Item=habit)
    return jsonify(habit), 201

@app.route("/habits/<habit_id>/toggle", methods=["PATCH"])
@jwt_required()
def toggle_habit(habit_id):
    user_id = get_jwt_identity()
    today = date.today().isoformat()

    # Get the habit
    resp = habits_table.get_item(Key={"id": habit_id})
    if "Item" not in resp or resp["Item"]["user_id"] != user_id:
        return jsonify({"error": "Habit not found"}), 404
    habit = resp["Item"]

    # Toggle today’s completion
    completed = set(habit.get("completedDates", []))
    if today in completed:
        completed.remove(today)
    else:
        completed.add(today)

    habit["completedDates"] = list(completed)
    habit["currentStreak"] = calculate_current_streak(habit["completedDates"])
    habit["longestStreak"] = max(habit.get("longestStreak", 0), habit["currentStreak"])

    # Save back
    habits_table.put_item(Item=habit)
    return jsonify(habit)



# @app.route("/habits", methods=["GET"])
# def get_habits():
#     return jsonify(habits)

# @app.route("/habits", methods=["POST"])
# def add_habit():
#     data = request.json
#     new_habit = {
#         "id": str(uuid.uuid4()),
#         "name": data.get("name"),
#         "description": data.get("description", ""),
#         "color": data.get("color", "#22c55e"),
#         "completedDates": [],
#         "currentStreak": 0,
#         "longestStreak": 0,
#     }
#     habits.append(new_habit)
#     return jsonify(new_habit), 201

# @app.route("/habits/<habit_id>", methods=["PUT"])
# def update_habit(habit_id):
#     data = request.json
#     for habit in habits:
#         if habit["id"] == habit_id:
#             habit.update(data)
#             return jsonify(habit)
#     return jsonify({"error": "Habit not found"}), 404

# @app.route("/habits/<habit_id>", methods=["DELETE"])
# def delete_habit(habit_id):
#     global habits
#     habits = [h for h in habits if h["id"] != habit_id]
#     return jsonify({"message": "Habit deleted"}), 200

# @app.route("/habits/<habit_id>/toggle", methods=["PATCH"])
# def toggle_habit(habit_id):
#     from datetime import date
    
#     today = date.today().isoformat()
#     for habit in habits:
#         if habit["id"] == habit_id:
#             if today in habit["completedDates"]:
#                 # Unmark today
#                 habit["completedDates"].remove(today)
#             else:
#                 # Mark today as complete
#                 habit["completedDates"].append(today)

#             # Recalculate streaks
#             habit["currentStreak"] = calculate_current_streak(habit["completedDates"])
#             habit["longestStreak"] = max(habit["longestStreak"], habit["currentStreak"])

#             return jsonify(habit)
#     return jsonify({"error": "Habit not found"}), 404


# def calculate_current_streak(completed_dates):
#     """Helper to calculate current streak length"""
#     if not completed_dates:
#         return 0
    
#     from datetime import date, timedelta
#     today = date.today()
#     completed = set(completed_dates)
    
#     streak = 0
#     current_day = today
#     while current_day.isoformat() in completed:
#         streak += 1
#         current_day -= timedelta(days=1)
#     return streak



if __name__ == "__main__":
    app.run(port=5000, debug=True)