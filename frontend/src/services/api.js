import axios from 'axios';

// Criamos uma instância do Axios configurada com a URL base do seu servidor backend
const api = axios.create({
    baseURL: 'http://localhost:3000'
});

export default api;