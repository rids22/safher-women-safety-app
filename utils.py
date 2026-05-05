import random

DRIVER_NAMES  = ["Priya Sharma", "Anjali Singh", "Meera Patel", "Sunita Rao", "Kavitha Nair"]
DRIVER_PHONES = ["98765XXXXX", "87654XXXXX", "76543XXXXX", "65432XXXXX", "54321XXXXX"]
VEHICLES      = ["Honda City Silver", "Maruti Swift White", "Hyundai i20 Blue", "Toyota Etios Grey"]
PLATES        = ["MH12AB1234", "MH01CD5678", "MH43EF9012", "MH04GH3456"]

def generate_driver():
    idx = random.randint(0, len(DRIVER_NAMES)-1)
    return {
        "name": DRIVER_NAMES[idx],
        "phone": DRIVER_PHONES[idx],
        "rating": round(random.uniform(4.2, 5.0), 1),
        "vehicle": random.choice(VEHICLES),
        "plate": random.choice(PLATES),
        "trips": random.randint(200, 1500),
        "verified": True
    }

MUMBAI_LOCATIONS = {
    "Andheri Station": (19.1197, 72.8468),
    "Bandra Kurla Complex": (19.0654, 72.8682),
    "Dadar Station": (19.0178, 72.8478),
    "Juhu Beach": (19.0989, 72.8262),
    "Powai Lake": (19.1197, 72.9051),
    "Colaba Causeway": (18.9067, 72.8147),
    "Chhatrapati Shivaji Terminus": (18.9398, 72.8354),
    "Hiranandani Gardens": (19.1136, 72.9070),
    "Vashi Sector 17": (19.0771, 73.0085),
    "Thane Station": (19.1860, 72.9745),
}

def get_coords(location_name):
    for key, val in MUMBAI_LOCATIONS.items():
        if key.lower() in location_name.lower():
            return val
    return (19.0 + random.uniform(0, 0.2), 72.8 + random.uniform(0, 0.2))
