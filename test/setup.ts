// Test setup file for Jest; the environment is set in test/env.ts.
import inquirer from 'inquirer';

// A real prompt waits on stdin, so a test that asks an unexpected question
// hangs. Fail it instead; a test that expects a question stubs the answer.
let promptStub: jest.SpyInstance;

beforeEach(() => {
  promptStub = jest
    .spyOn(inquirer, 'prompt')
    .mockRejectedValue(
      new Error(
        'inquirer.prompt was called without a stub. ' +
          'Stub the answer with jest.spyOn(inquirer, "prompt") in a test that expects a question.'
      ) as never
    );
});

afterEach(() => {
  promptStub.mockRestore();
});
