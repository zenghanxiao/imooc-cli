import axios from 'axios';
import { GitServer } from './GitServer.js';

const BASE_URL = 'https://api.github.com';

class Github extends GitServer {
  constructor() {
    super();
    this.service = axios.create({
      baseURL: BASE_URL,
      timeout: 5000
    });
    this.service.interceptors.request.use(
      config => {
        config.headers['Authorization'] = `Bearer ${this.token}`;
        config.headers['Accept'] = 'application/json';
        config.headers['X-GitHub-Api-Version'] = '2022-11-28';
        return config;
      },
      error => {
        return Promise.reject(error);
      }
    );
    this.service.interceptors.response.use(
      response => {
        return response.data;
      },
      error => {
        return Promise.reject(error);
      }
    );
  }

  get(url, params, headers) {
    return this.service({
      url,
      params,
      method: 'get',
      headers
    })
  }

  post(url, data, headers) {
    return this.service({
      url,
      data,
      method: 'post',
      headers
    })
  }

  searchRepositories(params) {
    return this.get('/search/repositories', params);
  }

  searchCode(params) {
    return this.get('/search/code', params);
  }

  getTags(fullName, params) {
    return this.get(`/repos/${fullName}/tags`, params);
  }

  getRepoUrl(fullName) {
    return `git@github.com/${fullName}.git`; // 采用SSH模式
  }

  getUser() {
    return this.get('/user');
  }

  getOrg() {
    return this.get('/user/orgs');
  }

  createRepo (name) {
    if (this.own === 'user') {
      return this.post('/user/repos', { name });
    } else {
      return this.post(`/orgs/${this.login}/repos`, { name });
    }
  }
}

export default Github;