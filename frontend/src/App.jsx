import { useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from './api/client';

const initialAuth = { email: '', password: '' };

export default function App() {
  const [mode, setMode] = useState('login');
  const [auth, setAuth] = useState(initialAuth);
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [message, setMessage] = useState('');

  // ページ再読込時、トークンがある場合だけログイン状態を復元する。
  useEffect(() => {
    if (!getToken()) return;

    apiRequest('/users/me')
      .then((current) => {
        setUser(current);
        setSettings(current.settings);
      })
      .catch(() => setToken(null));
  }, []);

  async function submitAuth(event) {
    event.preventDefault();
    setMessage('');
    try {
      if (mode === 'signup') {
        const result = await apiRequest('/auth/signup', {
          method: 'POST',
          body: JSON.stringify(auth),
        });
        setToken(result.access_token);
        setUser(result.user);
        setSettings(result.user.settings);
      } else {
        const result = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify(auth),
        });
        setToken(result.access_token);
        const current = await apiRequest('/users/me');
        setUser(current);
        setSettings(current.settings);
      }
      setAuth(initialAuth);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function saveSettings(event) {
    event.preventDefault();
    setMessage('');
    try {
      const updated = await apiRequest('/users/me/settings', {
        method: 'PATCH',
        body: JSON.stringify(settings),
      });
      setSettings(updated);
      setMessage('設定を保存しました');
    } catch (error) {
      setMessage(error.message);
    }
  }

  function logout() {
    setToken(null);
    setUser(null);
    setSettings(null);
  }

  async function deleteAccount() {
    if (!window.confirm('アカウントを削除しますか？')) return;
    try {
      await apiRequest('/users/me', { method: 'DELETE' });
      logout();
      setMessage('アカウントを削除しました');
    } catch (error) {
      setMessage(error.message);
    }
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-amber-50 px-4 py-12 text-slate-800">
        <section className="mx-auto max-w-md rounded-2xl bg-white p-6 shadow-lg">
          <h1 className="mb-6 text-center text-3xl font-bold text-red-500">🍅 Pomodoro</h1>
          <div className="mb-5 grid grid-cols-2 rounded-lg bg-slate-100 p-1">
            {['login', 'signup'].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setMode(value)}
                className={`rounded-md py-2 text-sm font-semibold ${mode === value ? 'bg-white shadow' : ''}`}
              >
                {value === 'login' ? 'ログイン' : '新規登録'}
              </button>
            ))}
          </div>
          <form onSubmit={submitAuth} className="space-y-4">
            <label className="block text-sm font-medium">
              メールアドレス
              <input
                type="email"
                required
                value={auth.email}
                onChange={(event) => setAuth({ ...auth, email: event.target.value })}
                className="mt-1 w-full rounded-lg border px-3 py-2"
              />
            </label>
            <label className="block text-sm font-medium">
              パスワード（8文字以上）
              <input
                type="password"
                required
                minLength={8}
                value={auth.password}
                onChange={(event) => setAuth({ ...auth, password: event.target.value })}
                className="mt-1 w-full rounded-lg border px-3 py-2"
              />
            </label>
            <button className="w-full rounded-lg bg-red-500 py-2 font-bold text-white hover:bg-red-600">
              {mode === 'login' ? 'ログイン' : '登録する'}
            </button>
          </form>
          {message && <p className="mt-4 text-sm text-red-600">{message}</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-amber-50 px-4 py-10 text-slate-800">
      <section className="mx-auto max-w-lg space-y-5">
        <header className="rounded-2xl bg-white p-5 shadow">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">ログイン中</p>
              <h1 className="text-2xl font-bold">{settings?.avatar_icon} {settings?.nickname}</h1>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
            <button onClick={logout} className="rounded-lg border px-3 py-2 text-sm">ログアウト</button>
          </div>
        </header>

        <form onSubmit={saveSettings} className="rounded-2xl bg-white p-5 shadow space-y-4">
          <h2 className="text-xl font-bold">タイマー設定</h2>
          <div className="grid grid-cols-2 gap-4">
            <label>ニックネーム
              <input className="mt-1 w-full rounded border px-3 py-2" value={settings.nickname}
                onChange={(e) => setSettings({ ...settings, nickname: e.target.value })} />
            </label>
            <label>アイコン
              <input className="mt-1 w-full rounded border px-3 py-2" value={settings.avatar_icon}
                onChange={(e) => setSettings({ ...settings, avatar_icon: e.target.value })} />
            </label>
            <label>集中（分）
              <input type="number" min="1" max="180" className="mt-1 w-full rounded border px-3 py-2" value={settings.work_minutes}
                onChange={(e) => setSettings({ ...settings, work_minutes: Number(e.target.value) })} />
            </label>
            <label>短い休憩（分）
              <input type="number" min="1" max="60" className="mt-1 w-full rounded border px-3 py-2" value={settings.short_break_minutes}
                onChange={(e) => setSettings({ ...settings, short_break_minutes: Number(e.target.value) })} />
            </label>
            <label>長い休憩（分）
              <input type="number" min="1" max="120" className="mt-1 w-full rounded border px-3 py-2" value={settings.long_break_minutes}
                onChange={(e) => setSettings({ ...settings, long_break_minutes: Number(e.target.value) })} />
            </label>
            <label>テーマ
              <select className="mt-1 w-full rounded border px-3 py-2" value={settings.theme}
                onChange={(e) => setSettings({ ...settings, theme: e.target.value })}>
                <option value="light">ライト</option>
                <option value="dark">ダーク</option>
              </select>
            </label>
          </div>
          <button className="w-full rounded-lg bg-red-500 py-2 font-bold text-white">設定を保存</button>
        </form>

        {message && <p className="text-center text-sm text-slate-600">{message}</p>}
        <button onClick={deleteAccount} className="block mx-auto text-sm text-red-600 underline">アカウントを退会する</button>
      </section>
    </main>
  );
}
