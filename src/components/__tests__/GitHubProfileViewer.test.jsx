import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GitHubProfileViewer from '../GitHubProfileViewer';

describe('GitHubProfileViewer component tests', () => {
  afterEach(() => {
    delete globalThis.fetch;
  });

  test('renders profile, preserves short repo descriptions without ellipsis, and truncates long ones', async () => {
    globalThis.fetch = jest.fn((url) => {
      if (url.includes('/repos')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve([
              {
                id: 1,
                name: 'short-repo',
                html_url: 'https://github.com/torvalds/short-repo',
                description: 'Concise kernel tool',
                language: 'C',
                stargazers_count: 10,
                forks_count: 2,
              },
              {
                id: 2,
                name: 'long-repo',
                html_url: 'https://github.com/torvalds/long-repo',
                description: 'A'.repeat(95),
                language: 'C',
                stargazers_count: 50,
                forks_count: 5,
              },
            ]),
        });
      }

      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            login: 'torvalds',
            name: 'Linus Torvalds',
            avatar_url: 'https://example.com/avatar.png',
            html_url: 'https://github.com/torvalds',
            blog: 'kernel.org',
            public_repos: 8,
            followers: 200,
            following: 0,
          }),
      });
    });

    render(<GitHubProfileViewer />);

    await waitFor(() => {
      expect(screen.getByText('Linus Torvalds')).toBeInTheDocument();
    });

    expect(screen.getByText('Concise kernel tool')).toBeInTheDocument();
    expect(screen.getByText(`${'A'.repeat(85)}...`)).toBeInTheDocument();
  });

  test('displays API error state and retries on button click', async () => {
    const user = userEvent.setup();
    let shouldFail = true;
    globalThis.fetch = jest.fn((url) => {
      if (shouldFail) {
        return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
      }
      if (url.includes('/repos')) {
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            login: 'torvalds',
            name: 'Linus Torvalds',
            avatar_url: 'https://example.com/avatar.png',
            html_url: 'https://github.com/torvalds',
            public_repos: 8,
            followers: 200,
            following: 0,
          }),
      });
    });

    render(<GitHubProfileViewer />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    shouldFail = false;
    await user.click(screen.getByRole('button', { name: /try again/i }));
    await waitFor(() => {
      expect(screen.getByText('Linus Torvalds')).toBeInTheDocument();
    });
  });
});
