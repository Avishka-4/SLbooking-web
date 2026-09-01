'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  Shield,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/app/lib/apiClient';

type UserRow = {
  id: string;
  email: string;
  role: 'user' | 'admin';
  is_verified: boolean;
  created_at: string;
  name: string | null;
  phone: string | null;
  location: string | null;
  avatar_url: string | null;
  listing_count: number;
};

type UserResponse = {
  data: UserRow[];
  meta: { page: number; limit: number; total: number; pages: number };
};

const PAGE_SIZE = 20;

export default function UsersSection() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [meta, setMeta] = useState<UserResponse['meta']>({ page: 1, limit: PAGE_SIZE, total: 0, pages: 0 });
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const requestId = useRef(0);

  const loadUsers = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setLoadError('');
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
      if (query) params.set('q', query);
      const response = await api.get<UserResponse>(`/api/admin/users?${params.toString()}`);
      if (currentRequest !== requestId.current) return;
      setUsers(response.data ?? []);
      setMeta(response.meta);
    } catch (error) {
      if (currentRequest !== requestId.current) return;
      setUsers([]);
      setLoadError(error instanceof Error ? error.message : 'Failed to load users');
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [page, query]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!deleteTarget) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleting) setDeleteTarget(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [deleteTarget, deleting]);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setQuery(searchInput.trim());
  };

  const clearSearch = () => {
    setSearchInput('');
    setQuery('');
    setPage(1);
  };

  const deleteUser = async () => {
    if (!deleteTarget || deleteTarget.role === 'admin' || deleting) return;
    setDeleting(true);
    try {
      await api.delete<{ success: true }>(`/api/admin/users?id=${encodeURIComponent(deleteTarget.id)}`);
      const deletedName = deleteTarget.name || deleteTarget.email;
      setDeleteTarget(null);
      toast.success(`${deletedName}'s account was deleted.`);

      if (users.length === 1 && page > 1) {
        setPage(previous => previous - 1);
      } else {
        await loadUsers();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete user account');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="m-0 text-2xl font-extrabold text-slate-900">User accounts</h2>
          <p className="mt-1 text-sm text-slate-500">Review registered accounts and permanently remove user access.</p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
          <span className="font-bold text-slate-900">{meta.total.toLocaleString()}</span> registered
        </div>
      </div>

      <form onSubmit={submitSearch} className="flex max-w-xl gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchInput}
            onChange={event => setSearchInput(event.target.value)}
            placeholder="Search by name or email"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          />
          {searchInput && (
            <button type="button" onClick={clearSearch} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button type="submit" className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700">
          Search
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-72 items-center justify-center gap-3 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-500" /> Loading users…
          </div>
        ) : loadError ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3 p-6 text-center">
            <AlertTriangle className="h-8 w-8 text-amber-500" />
            <p className="text-sm text-slate-600">{loadError}</p>
            <button onClick={() => void loadUsers()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Try again</button>
          </div>
        ) : users.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3 p-6 text-center">
            <UserRound className="h-10 w-10 text-slate-300" />
            <p className="font-semibold text-slate-700">{query ? 'No matching users' : 'No users found'}</p>
            {query && <button onClick={clearSearch} className="text-sm font-semibold text-emerald-600 hover:text-emerald-700">Clear search</button>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[820px] w-full border-collapse text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Contact</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Listings</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(user => {
                  const protectedAccount = user.role === 'admin';
                  return (
                    <tr key={user.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {user.avatar_url ? (
                            <img src={user.avatar_url} alt="" className="h-10 w-10 rounded-full object-cover" />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                              {(user.name || user.email).slice(0, 1).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="max-w-56 truncate text-sm font-semibold text-slate-900">{user.name || 'Unnamed user'}</p>
                            {user.location && <p className="max-w-56 truncate text-xs text-slate-400">{user.location}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="max-w-60 truncate text-sm text-slate-700">{user.email}</p>
                        {user.phone && <p className="mt-0.5 text-xs text-slate-400">{user.phone}</p>}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${protectedAccount ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                            {protectedAccount && <Shield className="h-3 w-3" />}{protectedAccount ? 'Admin' : 'User'}
                          </span>
                          {user.is_verified && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle className="h-3 w-3" /> Verified
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-slate-700">{Number(user.listing_count ?? 0).toLocaleString()}</td>
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => setDeleteTarget(user)}
                          disabled={protectedAccount}
                          title={protectedAccount ? 'Admin accounts are protected' : `Delete ${user.name || user.email}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !loadError && meta.total > 0 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
            <span>Page {page} of {Math.max(meta.pages, 1)}</span>
            <div className="flex gap-2">
              <button aria-label="Previous page" onClick={() => setPage(value => Math.max(1, value - 1))} disabled={page <= 1} className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button aria-label="Next page" onClick={() => setPage(value => value + 1)} disabled={page >= meta.pages} className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          onMouseDown={event => {
            if (event.target === event.currentTarget && !deleting) setDeleteTarget(null);
          }}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="delete-user-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <button onClick={() => setDeleteTarget(null)} disabled={deleting} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40">
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 id="delete-user-title" className="text-xl font-bold text-slate-900">Delete this user account?</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              <span className="font-semibold text-slate-900">{deleteTarget.name || deleteTarget.email}</span> will immediately lose login access. Their listings, stories, conversations, and other owned content will be removed. Payment records are retained anonymously.
            </p>
            <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">This action cannot be undone.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setDeleteTarget(null)} disabled={deleting} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                Cancel
              </button>
              <button onClick={() => void deleteUser()} disabled={deleting} className="inline-flex min-w-36 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60">
                {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                {deleting ? 'Deleting…' : 'Delete account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
