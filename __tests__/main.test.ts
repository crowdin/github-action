import * as exec from '@actions/exec';
import { spawnSync } from 'node:child_process';
import { afterEach, expect, it, vi } from 'vitest';
import { installCli } from '../src/cli.js';
import { run } from '../src/main.js';

vi.mock('@actions/exec', () => ({ exec: vi.fn(), getExecOutput: vi.fn() }));
vi.mock('../src/cli.js', () => ({ installCli: vi.fn() }));

afterEach(() => {
  vi.resetAllMocks();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it('uses the registry token for installation without passing it to the CLI process', async () => {
  vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
  vi.stubEnv('GITHUB_OUTPUT', '');
  vi.stubEnv('GITHUB_WORKSPACE', '');
  vi.stubEnv('INPUT_COMMAND', '--version');
  vi.stubEnv('INPUT_NPM_REGISTRY_TOKEN', 'test-token');
  vi.mocked(installCli).mockResolvedValue('crowdin');
  let childEnvironment = '';
  vi.mocked(exec.getExecOutput).mockImplementation(async () => {
    childEnvironment = spawnSync(process.execPath, ['-e', 'process.stdout.write(process.env.INPUT_NPM_REGISTRY_TOKEN ?? "missing")'], {
      encoding: 'utf8',
    }).stdout;
    return { exitCode: 0, stdout: '', stderr: '' };
  });

  await run();

  expect(installCli).toHaveBeenCalledWith(expect.objectContaining({ registryToken: 'test-token' }));
  expect(childEnvironment).toBe('missing');
});
