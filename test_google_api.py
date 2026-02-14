"""
Debug script to test Google API authentication and document access
"""

import os
import json
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build

SCOPES = [
    'https://www.googleapis.com/auth/documents',
    'https://www.googleapis.com/auth/drive'
]

def test_authentication():
    """Test if we can authenticate with Google APIs"""
    print("=" * 60)
    print("STEP 1: Testing Authentication")
    print("=" * 60)
    
    if not os.path.exists('token.json'):
        print("❌ ERROR: token.json not found")
        print("   Run: python3 generate_token.py")
        return None
    
    print("✓ token.json exists")
    
    # Load token
    with open('token.json', 'r') as f:
        token_data = json.load(f)
    
    print(f"✓ Token loaded")
    print(f"  - Has refresh_token: {'refresh_token' in token_data}")
    print(f"  - Has access token: {'token' in token_data}")
    print(f"  - Scopes: {token_data.get('scopes', [])}")
    
    # Check scopes
    required_scopes = set(SCOPES)
    current_scopes = set(token_data.get('scopes', []))
    
    if not required_scopes.issubset(current_scopes):
        print(f"❌ ERROR: Missing required scopes")
        print(f"   Required: {required_scopes}")
        print(f"   Current: {current_scopes}")
        print(f"   Run: python3 generate_token.py")
        return None
    
    print("✓ Token has correct scopes")
    
    # Try to load credentials
    try:
        creds = Credentials.from_authorized_user_file('token.json', SCOPES)
        print("✓ Credentials loaded successfully")
        
        # Check if expired
        if creds.expired:
            print("⚠ Token is expired, attempting refresh...")
            if creds.refresh_token:
                creds.refresh(Request())
                print("✓ Token refreshed successfully")
            else:
                print("❌ ERROR: No refresh token available")
                return None
        else:
            print("✓ Token is valid")
        
        return creds
        
    except Exception as e:
        print(f"❌ ERROR loading credentials: {e}")
        return None


def test_drive_service(creds):
    """Test if we can create a Drive service"""
    print("\n" + "=" * 60)
    print("STEP 2: Testing Drive API Service")
    print("=" * 60)
    
    try:
        service = build('drive', 'v3', credentials=creds)
        print("✓ Drive service created successfully")
        return service
    except Exception as e:
        print(f"❌ ERROR creating Drive service: {e}")
        return None


def test_docs_service(creds):
    """Test if we can create a Docs service"""
    print("\n" + "=" * 60)
    print("STEP 3: Testing Docs API Service")
    print("=" * 60)
    
    try:
        service = build('docs', 'v1', credentials=creds)
        print("✓ Docs service created successfully")
        return service
    except Exception as e:
        print(f"❌ ERROR creating Docs service: {e}")
        return None


def test_list_files(drive_service):
    """Test if we can list files"""
    print("\n" + "=" * 60)
    print("STEP 4: Testing File Listing")
    print("=" * 60)
    
    try:
        results = drive_service.files().list(
            pageSize=10,
            fields="files(id, name, mimeType)"
        ).execute()
        
        files = results.get('files', [])
        print(f"✓ Successfully listed {len(files)} files")
        
        if files:
            print("\nRecent files:")
            for f in files[:5]:
                print(f"  - {f['name']} (ID: {f['id']})")
        
        return True
    except Exception as e:
        print(f"❌ ERROR listing files: {e}")
        return False


def test_document_access(drive_service, template_id):
    """Test if we can access the specific template document"""
    print("\n" + "=" * 60)
    print("STEP 5: Testing Template Document Access")
    print("=" * 60)
    
    print(f"Template ID from config: {template_id}")
    print(f"Template ID length: {len(template_id)}")
    print(f"Template ID (repr): {repr(template_id)}")
    print(f"Direct URL: https://docs.google.com/document/d/{template_id}/edit")
    
    try:
        file_metadata = drive_service.files().get(
            fileId=template_id,
            fields="id, name, mimeType, owners, permissions, capabilities"
        ).execute()
        
        print("✓ Successfully accessed template document!")
        print(f"  - Name: {file_metadata.get('name')}")
        print(f"  - Type: {file_metadata.get('mimeType')}")
        print(f"  - ID: {file_metadata.get('id')}")
        
        owners = file_metadata.get('owners', [])
        if owners:
            print(f"  - Owner: {owners[0].get('emailAddress', 'Unknown')}")
        
        capabilities = file_metadata.get('capabilities', {})
        print(f"  - Can copy: {capabilities.get('canCopy', False)}")
        print(f"  - Can edit: {capabilities.get('canEdit', False)}")
        print(f"  - Can read: {capabilities.get('canReadRevisions', False)}")
        
        return True
        
    except Exception as e:
        import traceback
        print(f"❌ ERROR accessing template document")
        print(f"\nError type: {type(e).__name__}")
        print(f"Error message: {str(e)}")
        print(f"\nFull traceback:")
        traceback.print_exc()
        
        # Try to get more details from the error
        if hasattr(e, 'resp'):
            print(f"\nHTTP Response status: {e.resp.status}")
            if hasattr(e, 'content'):
                print(f"Response content: {e.content}")
        
        print("\nPossible issues:")
        print("  1. The document ID is incorrect")
        print("  2. The document doesn't exist")
        print("  3. Your Google account doesn't have access to this document")
        print("  4. The document is in a different Google account")
        print("\nTo fix:")
        print("  - Try opening this URL in your browser:")
        print(f"    https://docs.google.com/document/d/{template_id}/edit")
        print("  - Verify the document ID in config.json")
        print("  - Check you're using the same Google account that owns/can access the document")
        return False


def test_copy_document(drive_service, template_id):
    """Test if we can copy the template document"""
    print("\n" + "=" * 60)
    print("STEP 6: Testing Document Copy")
    print("=" * 60)
    
    try:
        copied_file = drive_service.files().copy(
            fileId=template_id,
            body={'name': 'TEST_Copy_Delete_Me'}
        ).execute()
        
        new_id = copied_file.get('id')
        print(f"✓ Successfully copied document!")
        print(f"  - New document ID: {new_id}")
        print(f"  - URL: https://docs.google.com/document/d/{new_id}/edit")
        
        # Clean up - delete the test copy
        print("\nCleaning up test copy...")
        drive_service.files().delete(fileId=new_id).execute()
        print("✓ Test copy deleted")
        
        return True
        
    except Exception as e:
        print(f"❌ ERROR copying document: {e}")
        return False


def main():
    print("\n" + "=" * 60)
    print("Google API Debug Tool")
    print("=" * 60)
    
    # Load config
    try:
        with open('config.json', 'r') as f:
            config = json.load(f)
        template_id = config.get('LOG_ID', '').strip()  # Testing with LOG_ID
        print(f"\n✓ Config loaded")
        print(f"  Testing with LOG_ID: {template_id}")
    except Exception as e:
        print(f"\n❌ ERROR loading config.json: {e}")
        return
    
    # Run tests
    creds = test_authentication()
    if not creds:
        print("\n❌ Authentication failed. Cannot proceed.")
        return
    
    drive_service = test_drive_service(creds)
    if not drive_service:
        print("\n❌ Drive service creation failed. Cannot proceed.")
        return
    
    docs_service = test_docs_service(creds)
    if not docs_service:
        print("\n❌ Docs service creation failed. Cannot proceed.")
        return
    
    if not test_list_files(drive_service):
        print("\n❌ File listing failed. Cannot proceed.")
        return
    
    if not test_document_access(drive_service, template_id):
        print("\n❌ Template document access failed. Cannot proceed.")
        return
    
    if not test_copy_document(drive_service, template_id):
        print("\n❌ Document copy failed.")
        return
    
    print("\n" + "=" * 60)
    print("✅ ALL TESTS PASSED!")
    print("=" * 60)
    print("\nYour setup is working correctly.")
    print("You should be able to use the /generate_report endpoint now.")


if __name__ == '__main__':
    main()
