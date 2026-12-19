
from db import get_parts

try:
    parts = get_parts()
    print("Supabase connection successful!")
    print("Parts currently in database:", parts)

except Exception as e:
    print("Connection failed:", e)
