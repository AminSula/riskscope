import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { PreferencesProvider } from '../../context/PreferencesContext';
import { AuthProvider } from '../../context/AuthContext';
import { LoginPage } from './LoginPage';

// Replaces fetch with one answer from the "server"
function mockServer(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

// Shows the login page, with a home page to land on after signing in
function renderLogin() {
  render(
    <PreferencesProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<p>Home page</p>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </PreferencesProvider>,
  );
}

describe('LoginPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks for both fields before calling the server', async () => {
    const fetchMock = mockServer(200, {});
    renderLogin();
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a username and a password.');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows the server error for a wrong password', async () => {
    mockServer(401, { message: 'Invalid username or password.' });
    renderLogin();
    await userEvent.type(screen.getByLabelText('Username'), 'amin');
    await userEvent.type(screen.getByLabelText('Password'), 'nope123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong username or password.');
  });

  it('signs in and goes to the home page', async () => {
    const fetchMock = mockServer(200, { token: 'abc', username: 'amin' });
    renderLogin();
    await userEvent.type(screen.getByLabelText('Username'), ' amin ');
    await userEvent.type(screen.getByLabelText('Password'), 'secret1');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Home page')).toBeInTheDocument();
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ username: 'amin', password: 'secret1' });
    expect(localStorage.getItem('token')).toBe('abc');
  });
});
