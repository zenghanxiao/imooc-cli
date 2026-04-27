import Command from '@zhxlearn.com/command';
import { log } from '@zhxlearn.com/utils';
import createTemplate from './createTemplate.js';
import downloadTemplate from './downloadTemplate.js';
import installTemplate from './installTemplate.js';

class InitCommand extends Command {
  get command() {
    return 'init [name]'
  }

  get description() {
    return 'init project'
  }

  get options() {
    return [
      ['-f, --force', '是否强制更新', false],
      ['-t, --type <type>', '项目类型(值：project/page)'],
      ['-p, --template <template>', '模版名称']
    ]
  }

  async action(name, opts) {
    log.verbose('init...', name, opts);
    // 1.选择项目模版，生成项目信息 
    const selectedTemplate = await createTemplate(name, opts);
    log.verbose('template', selectedTemplate);
    // 2.下载项目模版至缓存目录
    await downloadTemplate(selectedTemplate);
    // 3.安装项目模版至项目目录
    await installTemplate(selectedTemplate, opts);
  }

  preAction() {
    console.log('pre')
  }

  postAction() {
    console.log('post')
  }
}

function Init(instance) {
  return new InitCommand(instance);
}

export default Init;