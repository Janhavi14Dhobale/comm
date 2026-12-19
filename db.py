
import os
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL:
    raise ValueError("SUPABASE_URL is missing from .env")

if not SUPABASE_KEY:
    raise ValueError("SUPABASE_KEY is missing from .env")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)


# Get all spare parts
def get_parts():
    response = (
        supabase.table("parts")
        .select("*")
        .order("id", desc=True)
        .execute()
    )
    return response.data


# Add a new spare part
def add_part(part_data):
    response = (
        supabase.table("parts")
        .insert(part_data)
        .execute()
    )
    return response.data


# Submit a spare part request
def add_request(request_data):
    response = (
        supabase.table("requests")
        .insert(request_data)
        .execute()
    )
    return response.data


# Get all requests with associated spare-part details
def get_requests():
    response = (
        supabase.table("requests")
        .select("*, parts(name, supplier, location, price)")
        .order("created_at", desc=True)
        .execute()
    )
    return response.data


# Find a request using its tracking code
def get_request_by_tracking_code(tracking_code):
    response = (
        supabase.table("requests")
        .select("*, parts(name, supplier, location, price)")
        .eq("tracking_code", tracking_code.upper())
        .execute()
    )

    return response.data[0] if response.data else None


# Approve or reject a request
def process_request(request_id, decision):
    response = supabase.rpc(
        "process_part_request",
        {
            "p_request_id": request_id,
            "p_decision": decision
        }
    ).execute()

    return response.data
