import { useState, useEffect } from "react";
import "./App.css";
import axios from "axios";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Textarea } from "./components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Badge } from "./components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./components/ui/dialog";
import { Upload, FileText, Download, Users, BookOpen, Scale, Gavel, BookMarked } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [language, setLanguage] = useState(localStorage.getItem('language') || 'en');
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState([]);
  const [files, setFiles] = useState([]);
  
  // Form states
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ 
    email: '', 
    password: '', 
    name: '', 
    role: 'student',
    language: language 
  });
  const [contentForm, setContentForm] = useState({
    title: '',
    description: '',
    category: 'course'
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadContentId, setUploadContentId] = useState('');

  // Translations
  const translations = {
    en: {
      title: "International Humanitarian Law Course Platform",
      subtitle: "Learn and teach IHL principles and applications",
      login: "Login",
      register: "Register",
      email: "Email",
      password: "Password",
      name: "Full Name",
      role: "Role",
      student: "Student",
      instructor: "Instructor",
      admin: "Administrator",
      language: "Language",
      english: "English",
      romanian: "Romanian",
      courses: "Courses",
      seminars: "Seminars",
      projects: "Projects",
      legislation: "Legislation",
      bibliography: "Bibliography",
      files: "Files",
      upload: "Upload File",
      createContent: "Create Content",
      title_field: "Title",
      description: "Description",
      category: "Category",
      create: "Create",
      logout: "Logout",
      welcome: "Welcome",
      uploadFile: "Upload File",
      selectFile: "Select File",
      contentId: "Content ID (optional)",
      download: "Download",
      createdBy: "Created by",
      uploadedBy: "Uploaded by"
    },
    ro: {
      title: "Platforma de Curs pentru Dreptul Internațional Umanitar",
      subtitle: "Învățați și predați principiile și aplicațiile DIU",
      login: "Conectare",
      register: "Înregistrare",
      email: "Email",
      password: "Parolă",
      name: "Nume Complet",
      role: "Rol",
      student: "Student",
      instructor: "Instructor",
      admin: "Administrator",
      language: "Limbă",
      english: "Engleză",
      romanian: "Română",
      courses: "Cursuri",
      seminars: "Seminarii",
      projects: "Proiecte",
      legislation: "Legislație",
      bibliography: "Bibliografie",
      files: "Fișiere",
      upload: "Încarcă Fișier",
      createContent: "Creează Conținut",
      title_field: "Titlu",
      description: "Descriere",
      category: "Categorie",
      create: "Creează",
      logout: "Deconectare",
      welcome: "Bun venit",
      uploadFile: "Încarcă Fișier",
      selectFile: "Selectează Fișier",
      contentId: "ID Conținut (opțional)",
      download: "Descarcă",
      createdBy: "Creat de",
      uploadedBy: "Încărcat de"
    }
  };

  const t = translations[language];

  // Category icons
  const categoryIcons = {
    course: BookOpen,
    seminar: Users,
    project: FileText,
    legislation: Scale,
    bibliography: BookMarked
  };

  useEffect(() => {
    if (token) {
      fetchUserData();
      fetchContent();
      fetchFiles();
    }
  }, [token]);

  const fetchUserData = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user data:', error);
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    }
  };

  const fetchContent = async () => {
    try {
      const response = await axios.get(`${API}/content`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContent(response.data);
    } catch (error) {
      console.error('Failed to fetch content:', error);
    }
  };

  const fetchFiles = async () => {
    try {
      const response = await axios.get(`${API}/files`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFiles(response.data);
    } catch (error) {
      console.error('Failed to fetch files:', error);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/login`, loginForm);
      const { access_token, user: userData } = response.data;
      
      localStorage.setItem('token', access_token);
      setToken(access_token);
      setUser(userData);
      setLoginForm({ email: '', password: '' });
    } catch (error) {
      console.error('Login failed:', error.response?.data?.detail || error.message);
      alert('Login failed: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/register`, registerForm);
      const { access_token, user: userData } = response.data;
      
      localStorage.setItem('token', access_token);
      setToken(access_token);
      setUser(userData);
      setRegisterForm({ email: '', password: '', name: '', role: 'student', language: language });
    } catch (error) {
      console.error('Registration failed:', error.response?.data?.detail || error.message);
      alert('Registration failed: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContent = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/content`, contentForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setContentForm({ title: '', description: '', category: 'course' });
      fetchContent();
    } catch (error) {
      console.error('Failed to create content:', error.response?.data?.detail || error.message);
      alert('Failed to create content: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      if (uploadContentId) {
        formData.append('content_id', uploadContentId);
      }

      await axios.post(`${API}/files/upload`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setSelectedFile(null);
      setUploadContentId('');
      fetchFiles();
    } catch (error) {
      console.error('Failed to upload file:', error.response?.data?.detail || error.message);
      alert('Failed to upload file: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleFileDownload = async (fileId, filename) => {
    try {
      const response = await axios.get(`${API}/files/${fileId}/download`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Failed to download file:', error);
      alert('Failed to download file');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setContent([]);
    setFiles([]);
  };

  const changeLanguage = (newLang) => {
    setLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <Scale className="w-12 h-12 text-blue-600 mr-3" />
              <h1 className="text-4xl font-bold text-gray-900">{t.title}</h1>
            </div>
            <p className="text-xl text-gray-600 mb-8">{t.subtitle}</p>
            
            <div className="flex justify-center gap-2 mb-8">
              <Button
                variant={language === 'en' ? 'default' : 'outline'}
                onClick={() => changeLanguage('en')}
                size="sm"
              >
                {t.english}
              </Button>
              <Button
                variant={language === 'ro' ? 'default' : 'outline'}
                onClick={() => changeLanguage('ro')}
                size="sm"
              >
                {t.romanian}
              </Button>
            </div>
          </div>

          <div className="max-w-md mx-auto">
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">{t.login}</TabsTrigger>
                <TabsTrigger value="register">{t.register}</TabsTrigger>
              </TabsList>
              
              <TabsContent value="login">
                <Card>
                  <CardHeader>
                    <CardTitle>{t.login}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                      <div>
                        <Label htmlFor="email">{t.email}</Label>
                        <Input
                          id="email"
                          type="email"
                          value={loginForm.email}
                          onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="password">{t.password}</Label>
                        <Input
                          id="password"
                          type="password"
                          value={loginForm.password}
                          onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                          required
                        />
                      </div>
                      <Button type="submit" disabled={loading} className="w-full">
                        {loading ? "..." : t.login}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="register">
                <Card>
                  <CardHeader>
                    <CardTitle>{t.register}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleRegister} className="space-y-4">
                      <div>
                        <Label htmlFor="name">{t.name}</Label>
                        <Input
                          id="name"
                          type="text"
                          value={registerForm.name}
                          onChange={(e) => setRegisterForm({...registerForm, name: e.target.value})}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="reg-email">{t.email}</Label>
                        <Input
                          id="reg-email"
                          type="email"
                          value={registerForm.email}
                          onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="reg-password">{t.password}</Label>
                        <Input
                          id="reg-password"
                          type="password"
                          value={registerForm.password}
                          onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="role">{t.role}</Label>
                        <Select value={registerForm.role} onValueChange={(value) => setRegisterForm({...registerForm, role: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="student">{t.student}</SelectItem>
                            <SelectItem value="instructor">{t.instructor}</SelectItem>
                            <SelectItem value="admin">{t.admin}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button type="submit" disabled={loading} className="w-full">
                        {loading ? "..." : t.register}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Scale className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">IHL Platform</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex gap-2">
                <Button
                  variant={language === 'en' ? 'default' : 'ghost'}
                  onClick={() => changeLanguage('en')}
                  size="sm"
                >
                  EN
                </Button>
                <Button
                  variant={language === 'ro' ? 'default' : 'ghost'}
                  onClick={() => changeLanguage('ro')}
                  size="sm"
                >
                  RO
                </Button>
              </div>
              
              <div className="text-sm">
                <span className="font-medium">{user.name}</span>
                <Badge variant="secondary" className="ml-2">
                  {user.role}
                </Badge>
              </div>
              
              <Button onClick={handleLogout} variant="outline" size="sm">
                {t.logout}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="content" className="w-full">
          <TabsList className="mb-8">
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="files">{t.files}</TabsTrigger>
            {(user.role === 'instructor' || user.role === 'admin') && (
              <TabsTrigger value="manage">Manage</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="content" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Object.entries({
                course: t.courses,
                seminar: t.seminars,
                project: t.projects,
                legislation: t.legislation,
                bibliography: t.bibliography
              }).map(([category, label]) => {
                const Icon = categoryIcons[category];
                const categoryContent = content.filter(item => item.category === category);
                
                return (
                  <Card key={category} className="h-fit">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Icon className="w-5 h-5 mr-2 text-blue-600" />
                        {label}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {categoryContent.length > 0 ? (
                        <div className="space-y-3">
                          {categoryContent.map(item => (
                            <div key={item.id} className="p-3 bg-gray-50 rounded-lg">
                              <h4 className="font-medium">{item.title}</h4>
                              {item.description && (
                                <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                              )}
                              <div className="text-xs text-gray-500 mt-2">
                                {new Date(item.created_at).toLocaleDateString()}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-sm">No content available</p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="files" className="space-y-6">
            <div className="grid gap-4">
              {files.map(file => (
                <Card key={file.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center">
                      <FileText className="w-8 h-8 text-blue-600 mr-3" />
                      <div>
                        <h4 className="font-medium">{file.original_filename}</h4>
                        <p className="text-sm text-gray-500">
                          {t.uploadedBy}: {file.uploaded_by} • {new Date(file.uploaded_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleFileDownload(file.id, file.original_filename)}
                      variant="outline"
                      size="sm"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      {t.download}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {(user.role === 'instructor' || user.role === 'admin') && (
            <TabsContent value="manage" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                {/* Create Content */}
                <Card>
                  <CardHeader>
                    <CardTitle>{t.createContent}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateContent} className="space-y-4">
                      <div>
                        <Label htmlFor="content-title">{t.title_field}</Label>
                        <Input
                          id="content-title"
                          value={contentForm.title}
                          onChange={(e) => setContentForm({...contentForm, title: e.target.value})}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="content-description">{t.description}</Label>
                        <Textarea
                          id="content-description"
                          value={contentForm.description}
                          onChange={(e) => setContentForm({...contentForm, description: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="content-category">{t.category}</Label>
                        <Select value={contentForm.category} onValueChange={(value) => setContentForm({...contentForm, category: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="course">{t.courses}</SelectItem>
                            <SelectItem value="seminar">{t.seminars}</SelectItem>
                            <SelectItem value="project">{t.projects}</SelectItem>
                            <SelectItem value="legislation">{t.legislation}</SelectItem>
                            <SelectItem value="bibliography">{t.bibliography}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button type="submit" disabled={loading}>
                        {loading ? "..." : t.create}
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                {/* Upload File */}
                <Card>
                  <CardHeader>
                    <CardTitle>{t.uploadFile}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleFileUpload} className="space-y-4">
                      <div>
                        <Label htmlFor="file-upload">{t.selectFile}</Label>
                        <Input
                          id="file-upload"
                          type="file"
                          onChange={(e) => setSelectedFile(e.target.files[0])}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="content-id">{t.contentId}</Label>
                        <Input
                          id="content-id"
                          value={uploadContentId}
                          onChange={(e) => setUploadContentId(e.target.value)}
                          placeholder="Leave empty for general files"
                        />
                      </div>
                      <Button type="submit" disabled={loading || !selectedFile}>
                        <Upload className="w-4 h-4 mr-2" />
                        {loading ? "..." : t.upload}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}

export default App;