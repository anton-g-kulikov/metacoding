// Test setup file for Jest
import inquirer from 'inquirer';

process.env.NODE_ENV = 'test';

// Disable ora spinner animations in tests to prevent hanging
process.env.CI = 'true';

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
