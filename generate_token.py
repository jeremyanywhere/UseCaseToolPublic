"""
Script to generate OAuth2 token with correct scopes for Google Docs and Drive APIs
Run this script once to generate token.json with the required permissions
"""

import os
import json
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials

# Define the scopes needed for the application
SCOPES = [
    'https://www.googleapis.com/auth/documents',
    'https://www.googleapis.com/auth/drive'
]

def generate_token():
    """Generate a new token.json file with the correct scopes"""
    
    creds = None
    
    # Check if token.json exists and try to load it
    if os.path.exists('token.json'):
        print("Loading existing token.json...")
        try:
            creds = Credentials.from_authorized_user_file('token.json', SCOPES)
        except (ValueError, KeyError) as e:
            print(f"Token file is incomplete or invalid: {e}")
            print("Will need to re-authenticate...")
            creds = None
    
    # If there are no (valid) credentials available, let the user log in
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            print("Token expired, refreshing...")
            try:
                creds.refresh(Request())
                print("Token refreshed successfully!")
            except Exception as e:
                print(f"Failed to refresh token: {e}")
                print("Need to re-authenticate...")
                creds = None
        
        if not creds:
            # Read client credentials from token.json
            if os.path.exists('token.json'):
                with open('token.json', 'r') as f:
                    token_data = json.load(f)
                    client_id = token_data.get('client_id')
                    client_secret = token_data.get('client_secret')
                    
                    if client_id and client_secret:
                        # Create client config
                        client_config = {
                            "installed": {
                                "client_id": client_id,
                                "client_secret": client_secret,
                                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                                "token_uri": "https://oauth2.googleapis.com/token",
                                "redirect_uris": ["http://localhost"]
                            }
                        }
                        
                        print("\nStarting OAuth2 flow...")
                        print("A browser window will open for you to authorize the application.")
                        print(f"Required scopes: {', '.join(SCOPES)}")
                        
                        flow = InstalledAppFlow.from_client_config(
                            client_config,
                            SCOPES
                        )
                        creds = flow.run_local_server(port=0)
                        print("Authorization successful!")
                    else:
                        print("ERROR: client_id or client_secret not found in token.json")
                        return False
            else:
                print("ERROR: token.json not found. Please create it with client_id and client_secret")
                return False
        
        # Save the credentials for the next run
        with open('token.json', 'w') as token:
            token.write(creds.to_json())
        print("New token.json saved successfully!")
        print(f"Scopes: {creds.scopes}")
    else:
        print("Token is valid!")
        print(f"Current scopes: {creds.scopes}")
    
    return True

if __name__ == '__main__':
    print("=" * 60)
    print("Google OAuth2 Token Generator")
    print("=" * 60)
    success = generate_token()
    if success:
        print("\n✓ Token generation complete!")
        print("You can now run main.py to use the API")
    else:
        print("\n✗ Token generation failed")
        print("Please check the error messages above")
