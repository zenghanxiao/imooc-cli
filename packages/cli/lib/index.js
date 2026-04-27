import createInitCommand from '@zhxlearn.com/init';
import createInstallCommand from '@zhxlearn.com/install';
import createLintCommand from '@zhxlearn.com/lint';
import createCommitCommand from '@zhxlearn.com/commit';
import './exception.js';
import createCLI from './createCLI.js';


export default function (args) {
  const program = createCLI();
  createInitCommand(program);
  createInstallCommand(program);
  createLintCommand(program);
  createCommitCommand(program);
  program.parse(process.argv);
};
