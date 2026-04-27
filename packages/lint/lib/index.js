import path from 'node:path';
import Command from '@zhxlearn.com/command';
import { log } from '@zhxlearn.com/utils';
import { ESLint } from 'eslint';
import jest from 'jest';
import Mocha from 'mocha';
import vueConfig from './eslint/vueConfig.js';

class LintCommand extends Command {
  get command() {
    return 'lint';
  }

  get description() {
    return 'lint project';
  }

  get options() {
    return [];
  }

  extractESLint(resultText, type) {
    const problems = /([0-9]+) problems/;
    const errors = /([0-9]+) errors/;
    const warnings = /([0-9]+) warnings/;
    switch (type) {
      case 'problems':
        return resultText.match(problems)[0].match(/[0-9]+/)[0];
      case 'errors':
        return resultText.match(errors)[0].match(/[0-9]+/)[0];
      case 'warnings':
        return resultText.match(warnings)[0].match(/[0-9]+/)[0];
      default:
        return null;
    }
  }

  parseESLintResult(resultText) {
    const problems = this.extractESLint(resultText, 'problems');
    const errors = this.extractESLint(resultText, 'errors');
    const warnings = this.extractESLint(resultText, 'warnings');
    return {
      problems: +problems || 0,
      errors: +errors || 0,
      warnings: +warnings || 0
    };
  }

  async action(name, opts) {
    log.verbose('lint');
    // 1. eslint
    const cwd = process.cwd();
    const eslint = new ESLint({
      cwd,
      overrideConfigFile: true,
      overrideConfig: vueConfig
    });
    const results = await eslint.lintFiles(['src/**/*.js', 'src/**/*.vue']);
    const formatter = await eslint.loadFormatter('stylish');
    const resultText = formatter.format(results);
    console.log(resultText);
    const eslintResult = this.parseESLintResult(resultText);
    log.verbose('eslintResult', eslintResult);
    // 2.jest/mocha
    log.info('自动执行jest测试');
    await jest.run();
    log.info('jest测试执行完毕');

    log.info('自动执行mocha测试');
    const mochaInstance = new Mocha();
    mochaInstance.addFile(path.resolve(cwd, '__tests__/mocha_test.js'));
    mochaInstance.run(() => {
      log.info('mocha测试执行完毕');
    });
  }
}

function Lint(instance) {
  return new LintCommand(instance);
}

export default Lint;