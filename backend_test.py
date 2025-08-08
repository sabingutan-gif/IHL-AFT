import requests
import sys
import json
from datetime import datetime
import tempfile
import os

class IHLAPITester:
    def __init__(self, base_url="https://92c0acaf-5522-4ba2-a93d-ad2fdfe4e995.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tokens = {}  # Store tokens for different users
        self.users = {}   # Store user data
        self.content_ids = []  # Store created content IDs
        self.file_ids = []     # Store uploaded file IDs
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, files=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                if files:
                    # Remove Content-Type for multipart/form-data
                    test_headers.pop('Content-Type', None)
                    response = requests.post(url, data=data, files=files, headers=test_headers)
                else:
                    response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_register_user(self, email, password, name, role="student"):
        """Test user registration"""
        user_data = {
            "email": email,
            "password": password,
            "name": name,
            "role": role,
            "language": "en"
        }
        
        success, response = self.run_test(
            f"Register {role} user",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and 'access_token' in response:
            self.tokens[role] = response['access_token']
            self.users[role] = response['user']
            print(f"   Token stored for {role}")
            return True
        return False

    def test_login_user(self, email, password, role):
        """Test user login"""
        login_data = {
            "email": email,
            "password": password
        }
        
        success, response = self.run_test(
            f"Login {role} user",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.tokens[role] = response['access_token']
            self.users[role] = response['user']
            print(f"   Token updated for {role}")
            return True
        return False

    def test_create_content(self, role, title, description, category):
        """Test content creation (requires instructor/admin role)"""
        if role not in self.tokens:
            print(f"❌ No token available for {role}")
            return False
            
        content_data = {
            "title": title,
            "description": description,
            "category": category
        }
        
        headers = {"Authorization": f"Bearer {self.tokens[role]}"}
        expected_status = 200 if role in ['instructor', 'admin'] else 403
        
        success, response = self.run_test(
            f"Create content as {role}",
            "POST",
            "content",
            expected_status,
            data=content_data,
            headers=headers
        )
        
        if success and expected_status == 200 and 'id' in response:
            self.content_ids.append(response['id'])
            return True
        return success

    def test_get_content(self, role):
        """Test getting all content"""
        if role not in self.tokens:
            print(f"❌ No token available for {role}")
            return False
            
        headers = {"Authorization": f"Bearer {self.tokens[role]}"}
        
        success, response = self.run_test(
            f"Get content as {role}",
            "GET",
            "content",
            200,
            headers=headers
        )
        
        if success:
            print(f"   Found {len(response)} content items")
        return success

    def test_get_content_by_category(self, role, category):
        """Test getting content by category"""
        if role not in self.tokens:
            print(f"❌ No token available for {role}")
            return False
            
        headers = {"Authorization": f"Bearer {self.tokens[role]}"}
        
        success, response = self.run_test(
            f"Get {category} content as {role}",
            "GET",
            f"content?category={category}",
            200,
            headers=headers
        )
        
        if success:
            print(f"   Found {len(response)} {category} items")
        return success

    def test_file_upload(self, role):
        """Test file upload (requires instructor/admin role)"""
        if role not in self.tokens:
            print(f"❌ No token available for {role}")
            return False
            
        # Create a temporary test file
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write("This is a test file for IHL platform testing.")
            temp_file_path = f.name
        
        try:
            headers = {"Authorization": f"Bearer {self.tokens[role]}"}
            expected_status = 200 if role in ['instructor', 'admin'] else 403
            
            with open(temp_file_path, 'rb') as f:
                files = {'file': ('test_file.txt', f, 'text/plain')}
                data = {}
                if self.content_ids:
                    data['content_id'] = self.content_ids[0]
                
                success, response = self.run_test(
                    f"Upload file as {role}",
                    "POST",
                    "files/upload",
                    expected_status,
                    data=data,
                    headers=headers,
                    files=files
                )
            
            if success and expected_status == 200 and 'id' in response:
                self.file_ids.append(response['id'])
                return True
            return success
            
        finally:
            # Clean up temp file
            os.unlink(temp_file_path)

    def test_get_files(self, role):
        """Test getting all files"""
        if role not in self.tokens:
            print(f"❌ No token available for {role}")
            return False
            
        headers = {"Authorization": f"Bearer {self.tokens[role]}"}
        
        success, response = self.run_test(
            f"Get files as {role}",
            "GET",
            "files",
            200,
            headers=headers
        )
        
        if success:
            print(f"   Found {len(response)} files")
        return success

    def test_download_file(self, role):
        """Test file download"""
        if role not in self.tokens or not self.file_ids:
            print(f"❌ No token available for {role} or no files to download")
            return False
            
        headers = {"Authorization": f"Bearer {self.tokens[role]}"}
        file_id = self.file_ids[0]
        
        success, _ = self.run_test(
            f"Download file as {role}",
            "GET",
            f"files/{file_id}/download",
            200,
            headers=headers
        )
        
        return success

    def test_unauthorized_access(self):
        """Test accessing protected endpoints without token"""
        print("\n🔒 Testing unauthorized access...")
        
        # Test content creation without token
        self.run_test(
            "Create content without token",
            "POST",
            "content",
            401,
            data={"title": "Test", "category": "course"}
        )
        
        # Test file upload without token
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write("Test")
            temp_file_path = f.name
        
        try:
            with open(temp_file_path, 'rb') as f:
                files = {'file': ('test.txt', f, 'text/plain')}
                self.run_test(
                    "Upload file without token",
                    "POST",
                    "files/upload",
                    401,
                    files=files
                )
        finally:
            os.unlink(temp_file_path)

def main():
    print("🚀 Starting IHL Course Platform API Tests")
    print("=" * 50)
    
    tester = IHLAPITester()
    
    # Test root endpoint
    tester.test_root_endpoint()
    
    # Test user registration for different roles
    print("\n📝 Testing User Registration...")
    tester.test_register_user("student@test.com", "test123", "Test Student", "student")
    tester.test_register_user("instructor@test.com", "test123", "Test Instructor", "instructor")
    tester.test_register_user("admin@test.com", "test123", "Test Admin", "admin")
    
    # Test user login
    print("\n🔐 Testing User Login...")
    tester.test_login_user("student@test.com", "test123", "student")
    tester.test_login_user("instructor@test.com", "test123", "instructor")
    tester.test_login_user("admin@test.com", "test123", "admin")
    
    # Test content creation with different roles
    print("\n📚 Testing Content Creation...")
    categories = ["course", "seminar", "project", "legislation", "bibliography"]
    
    for i, category in enumerate(categories):
        tester.test_create_content("student", f"Test {category.title()}", f"Test {category} description", category)
        tester.test_create_content("instructor", f"Instructor {category.title()}", f"Instructor {category} description", category)
        tester.test_create_content("admin", f"Admin {category.title()}", f"Admin {category} description", category)
    
    # Test content retrieval
    print("\n📖 Testing Content Retrieval...")
    for role in ["student", "instructor", "admin"]:
        tester.test_get_content(role)
        for category in categories:
            tester.test_get_content_by_category(role, category)
    
    # Test file operations
    print("\n📁 Testing File Operations...")
    for role in ["student", "instructor", "admin"]:
        tester.test_file_upload(role)
        tester.test_get_files(role)
        if tester.file_ids:
            tester.test_download_file(role)
    
    # Test unauthorized access
    tester.test_unauthorized_access()
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())