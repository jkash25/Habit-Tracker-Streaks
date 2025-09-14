from flask import Blueprint, request, jsonify
from flask_cors import CORS
import boto3, uuid, datetime

habits_bp = Blueprint("habits", __name__)
CORS(habits_bp)

dynamodb = boto3.resource("dynamodb", region_name="us-east-1")
table = dynamodb.Table("Habits")

@habits_bp.route("/habits", methods=["GET"])
def get_habits():
    resp = table.scan()
    return jsonify(resp["Items"]), 200

@habits_bp.route("/habits", methods=["POST"])
def create_habit():
    data = request.json
    habit_id = str(uuid.uuid4())
    item = {
        "habit_id": habit_id,
        "name": data["name"],
        "description": data.get("description"),
        "color": data["color"],
        "createdAt": datetime.datetime.utcnow().isoformat(),
        "completedDates": [],
        "currentStreak": 0,
        "longestStreak": 0,
    }
    table.put_item(Item=item)
    return jsonify(item), 201

@habits_bp.route("/habits/<habit_id>/toggle", methods=["PATCH"])
def toggle_habit(habit_id):
    data = table.get_item(Key={"habit_id": habit_id})
    habit = data.get("Item")

    if not habit:
        return {"msg": "Habit not found"}, 404

    today = datetime.date.today().isoformat()
    completed = today in habit["completedDates"]

    if completed:
        habit["completedDates"].remove(today)
    else:
        habit["completedDates"].append(today)

    # Just store dates; frontend will recalc streaks
    table.put_item(Item=habit)
    return jsonify(habit), 200
