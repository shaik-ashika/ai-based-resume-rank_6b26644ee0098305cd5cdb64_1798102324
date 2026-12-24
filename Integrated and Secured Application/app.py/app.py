
import os
import boto3
import hashlib
import secrets
from flask import Flask, request, jsonify, send_from_directory

app = Flask(__name__, static_folder="static")

AWS_REGION = os.environ.get("AWS_REGION", "ap-south-1")

dynamodb = boto3.resource(
    "dynamodb",
    region_name=AWS_REGION
)

sns = boto3.client(
    "sns",
    region_name=AWS_REGION
)

users = dynamodb.Table("TalentLensUsers")
jobs = dynamodb.Table("TalentLensJobs")
candidates = dynamodb.Table("TalentLensCandidates")

SNS_TOPIC_ARN = os.environ.get("SNS_TOPIC_ARN")


@app.route("/")
def home():
    return send_from_directory(".", "index.html")


@app.route("/<page>")
def pages(page):
    allowed = ["index.html", "login.html",
               "register.html", "dashboard.html"]

    if page not in allowed:
        return "Page not found", 404

    return send_from_directory(".", page)


@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or len(password) < 6:
        return jsonify({"error": "Invalid registration details"}), 400

    existing = users.get_item(Key={"email": email})

    if "Item" in existing:
        return jsonify({"error": "Email already registered"}), 409

    salt = secrets.token_hex(16)
    password_hash = hashlib.pbkdf2_hmac(
        "sha256", password.encode(), salt.encode(), 310000
    ).hex()

    users.put_item(Item={
        "email": email,
        "name": name,
        "salt": salt,
        "password_hash": password_hash
    })

    if SNS_TOPIC_ARN:
        try:
            sns.publish(
                TopicArn=SNS_TOPIC_ARN,
                Subject="TalentLens Registration",
                Message=f"New user registered: {email}"
            )
        except Exception:
            app.logger.exception("SNS notification failed")

    return jsonify({"message": "Registration successful"}), 201


@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    result = users.get_item(Key={"email": email})
    user = result.get("Item")

    if not user:
        return jsonify({"error": "Invalid email or password"}), 401

    password_hash = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode(),
        user["salt"].encode(),
        310000
    ).hex()

    if not secrets.compare_digest(password_hash, user["password_hash"]):
        return jsonify({"error": "Invalid email or password"}), 401

    return jsonify({"message": "Login successful"})


@app.route("/jobs", methods=["POST"])
def create_job():
    data = request.get_json()
    job_id = secrets.token_hex(8)

    jobs.put_item(Item={
        "job_id": job_id,
        "title": data["title"],
        "department": data.get("department", "General"),
        "status": "Active"
    })

    return jsonify({"job_id": job_id}), 201


@app.route("/jobs", methods=["GET"])
def get_jobs():
    result = jobs.scan()
    return jsonify(result.get("Items", []))


@app.route("/health")
def health():
    return jsonify({"status": "running"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
