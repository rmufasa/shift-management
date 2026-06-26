import json

def convert_ids_deep(data):
    if isinstance(data, dict):
        new_data = {}
        for key, value in data.items():
            # If the key ends with 'id' and value is int, convert it
            if key.lower().endswith("id") and isinstance(value, int):
                new_data[key] = str(value)
            # If the value is a list of ints (e.g., "enrolled": [11, 12])
            elif isinstance(value, list) and all(isinstance(item, int) for item in value):
                new_data[key] = [str(item) for item in value]
            else:
                new_data[key] = convert_ids_deep(value)
        return new_data
    elif isinstance(data, list):
        return [convert_ids_deep(item) for item in data]
    else:
        return data

# Load your JSON data
with open("database\\trabalhodb.json", "r", encoding="utf-8") as file:
    json_data = json.load(file)

# Convert all IDs to strings (including inside 'enrolled')
converted_data = convert_ids_deep(json_data)

# Save to a new file
with open("database\\trabalhodb.json", "w", encoding="utf-8") as file:
    json.dump(converted_data, file, indent=2, ensure_ascii=False)

print("All IDs and enrolled values converted to strings and saved.")
