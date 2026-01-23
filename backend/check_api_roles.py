import requests
import json

BASE_URL = "http://localhost:8000/api"

def check_user_role(username, password):
    print(f"Testing {username}...")
    # 1. Get Token
    auth_res = requests.post(f"{BASE_URL}/api-token-auth/", json={"username": username, "password": password})
    if auth_res.status_code != 200:
        print(f"  Login Failed: {auth_res.text}")
        return
    
    token = auth_res.json().get('token')
    print(f"  Token: {token}")
    
    # 2. Get Me
    headers = {"Authorization": f"Token {token}"}
    me_res = requests.get(f"{BASE_URL}/users/users/me/", headers=headers)
    if me_res.status_code != 200:
        print(f"  Get Me Failed: {me_res.text}")
        return
    
    user_data = me_res.json()
    print(f"  User Data: {user_data}")
    print(f"  Role: {user_data.get('role')}")
    print("-" * 40)

if __name__ == "__main__":
    check_user_role("admin1", "admin1")
    check_user_role("admin", "admin123")
