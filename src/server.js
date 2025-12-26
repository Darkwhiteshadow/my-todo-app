const API_BASE_URL = 'http://192.168.1.10:8000';

fetch(`${API_BASE_URL}/get_todos`)
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error fetching todos:', error));
