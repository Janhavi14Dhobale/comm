
from flask import Flask, render_template, request, jsonify

from db import (
    get_parts,
    add_part,
    add_request,
    get_requests,
    get_request_by_tracking_code,
    process_request
)

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


# Fetch all spare parts
@app.route("/api/parts", methods=["GET"])
def fetch_parts():
    try:
        return jsonify(get_parts()), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Add a spare part
@app.route("/api/parts", methods=["POST"])
def create_part():
    try:
        data = request.get_json()
        required_fields = [
            "name", "category", "supplier",
            "location", "quantity", "price"
        ]

        if not data or any(
            field not in data or data[field] in (None, "")
            for field in required_fields
        ):
            return jsonify({"error": "All fields are required."}), 400

        try:
            quantity = int(data["quantity"])
            price = float(data["price"])

            if quantity <= 0 or price < 0:
                raise ValueError()

            data["quantity"] = quantity
            data["price"] = price

        except (ValueError, TypeError):
            return jsonify({
                "error": "Enter a valid quantity and price."
            }), 400

        result = add_part(data)

        return jsonify({
            "message": "Spare part added successfully.",
            "part": result
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Fetch all requests
@app.route("/api/requests", methods=["GET"])
def fetch_requests():
    try:
        return jsonify(get_requests()), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Submit a new request
@app.route("/api/requests", methods=["POST"])
def create_request():
    try:
        data = request.get_json()

        required_fields = [
            "part_id", "requester_name",
            "requester_location", "quantity"
        ]

        if not data or any(
            field not in data or data[field] in (None, "")
            for field in required_fields
        ):
            return jsonify({"error": "All fields are required."}), 400

        try:
            data["part_id"] = int(data["part_id"])
            data["quantity"] = int(data["quantity"])

            if data["part_id"] <= 0 or data["quantity"] <= 0:
                raise ValueError()

        except (ValueError, TypeError):
            return jsonify({
                "error": "Invalid part ID or quantity."
            }), 400

        data["requester_name"] = str(
            data["requester_name"]
        ).strip()

        data["requester_location"] = str(
            data["requester_location"]
        ).strip()

        if not data["requester_name"] or not data["requester_location"]:
            return jsonify({
                "error": "Requester name and location are required."
            }), 400

        data["status"] = "Pending"

        result = add_request(data)

        return jsonify({
            "message": "Request submitted successfully.",
            "request": result[0] if result else None
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Track a request using its tracking ID
@app.route("/api/track/<string:tracking_code>", methods=["GET"])
def track_request(tracking_code):
    try:
        tracking_code = tracking_code.strip().upper()

        if not tracking_code:
            return jsonify({
                "error": "Please enter a tracking ID."
            }), 400

        result = get_request_by_tracking_code(tracking_code)

        if not result:
            return jsonify({
                "error": "No request found with this tracking ID."
            }), 404

        return jsonify(result), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Approve or reject a request
@app.route(
    "/api/requests/<int:request_id>/decision",
    methods=["POST"]
)
def decide_request(request_id):
    try:
        data = request.get_json() or {}
        decision = data.get("decision")

        if decision not in ["Approved", "Rejected"]:
            return jsonify({
                "error": "Decision must be Approved or Rejected."
            }), 400

        result = process_request(request_id, decision)

        return jsonify({
            "message": "Request processed successfully.",
            "result": result
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 400


if __name__ == "__main__":
    app.run(debug=True)
