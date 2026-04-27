import path from 'node:path';
import fs from 'node:fs';
import { homedir } from 'node:os';
import { execa } from 'execa';
import { pathExistsSync } from 'path-exists';
import fse from 'fs-extra';
import { makePassword } from '../inquirer.js';
import log from '../log.js';

const TEMP_HOME = '.cli-imooc';
const TEMP_TOKEN = '.git_token';
const TEMP_PLATFORM = '.git_platform';
const TEMP_OWN = '.git_own';
const TEMP_LOGIN = '.git_login';

function createTokenPath() {
  return path.resolve(homedir(), TEMP_HOME, TEMP_TOKEN);
}

function createPlatformPath() {
  return path.resolve(homedir(), TEMP_HOME, TEMP_PLATFORM);
}

function createOwnPath() {
  return path.resolve(homedir(), TEMP_HOME, TEMP_OWN);
}

function createLoginPath() {
  return path.resolve(homedir(), TEMP_HOME, TEMP_LOGIN);
}

function getGitPlatform() {
  if (pathExistsSync(createPlatformPath())) {
    return fs.readFileSync(createPlatformPath()).toString();
  }
  return null;
}

function getGitOwn() {
  if (pathExistsSync(createOwnPath())) {
    return fs.readFileSync(createOwnPath()).toString();
  }
  return null;
}

function getGitLogin() {
  if (pathExistsSync(createLoginPath())) {
    return fs.readFileSync(createLoginPath()).toString();
  }
  return null;
}

class GitServer {
  constructor() {
  }

  async init() {
    const tokenPath = createTokenPath();
    if (pathExistsSync(tokenPath)) {
      this.token = fse.readFileSync(tokenPath).toString();
    } else {
      this.token = await this.getToken();
      fse.outputFile(tokenPath, this.token);
    }
    log.verbose('token', this.token);
  }

  getToken() {
    return makePassword({
      message: '请输入token信息'
    })
  }

  savePlatform(platform) {
    this.platform = platform;
    fse.outputFile(createPlatformPath(), platform);
  }

  saveOwn(own) {
    this.own = own;
    fse.outputFile(createOwnPath(), own);
  }

  saveLogin(login) {
    this.login = login;
    fse.outputFile(createLoginPath(), login);
  }

  getOwn() {
    return this.own;
  }

  getLogin() {
    return this.login;
  }

  getPlatform() {
    return this.platform;
  }

  getRepoUrl() {
    throw new Error('子类必须实现getRepoUrl方法');
  }

  cloneRepo(fullName, tag) {
    if (tag) {
      return execa('git', ['clone', this.getRepoUrl(fullName), '-b', tag]);
    } else {
      return execa('git', ['clone', this.getRepoUrl(fullName)]);
    }
  }

  installDependencies(cwd, fullName, tag) {
    const projectPath = getProjectPath(cwd, fullName);
    if (pathExistsSync(projectPath)) {
      return execa('npm', ['install'], { cwd: projectPath });
    }
  }

  async runRepo(cwd, fullName) {
    const projectPath = getProjectPath(cwd, fullName);
    const pkg = getPackageJson(cwd, fullName);
    if (pkg) {
      const { scripts, bin, name } = pkg;
      if (bin) {
        await execa('npm', ['install', '-g', name], {cwd: projectPath, stdout: 'inherit'});
      }
      if (scripts && scripts.dev) {
        return execa('npm', ['run', 'dev'], {cwd: projectPath, stdout: 'inherit'});
      } else if (scripts && scripts.start) {
        return execa('npm', ['run', 'start'], {cwd: projectPath, stdout: 'inherit'});
      } else {
        log.warn('未找到启动命令');
      }
    }
  }

  getUser () {
    throw new Error('getUser must be implemented!');
  }
  
  getOrg () {
    throw new Error('getOrg must be implemented!');
  }

  createRepo () {
    throw new Error('createRepo must be implemented!');
  }
}

function getPackageJson(cwd, fullName) {
  const projectPath = getProjectPath(cwd, fullName);
  const pkgPath = path.resolve(projectPath, 'package.json');
  if (pathExistsSync(pkgPath)) {
    return fse.readJSONSync(pkgPath);
  }
  return null;
}

function getProjectPath(cwd, fullName) {
  const projectName = fullName.split('/')[1];
  const projectPath = path.resolve(cwd, projectName);
  return projectPath;
}

function clearCache() {
  // const temp = path.resovle(homedir(), TEMP_HOME);
  const platform = createPlatformPath();
  const token = createTokenPath();
  const own = createOwnPath();
  const login = createLoginPath();
  fse.removeSync(platform);
  fse.removeSync(token);
  fse.removeSync(own);
  fse.remove(login);
}

export {
  GitServer,
  getGitPlatform,
  clearCache,
  getGitOwn,
  getGitLogin
};