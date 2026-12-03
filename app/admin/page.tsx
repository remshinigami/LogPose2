'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Container, Section, Card, CardContent, CardHeader } from '@/components/layout/Container';
import { useApp } from '@/app/providers';
import { getTranslation, formatDate, Locale } from '@/lib/i18n';
import { getRoleBadgeColor, getRoleDisplayName } from '@/lib/utils';

interface AdminUser {
  id: number;
  username: string;
  role: string;
  reputation: number;
  banned: number;
  ban_reason: string | null;
  created_at: number;
}

interface IPLog {
  id: number;
  user_id: number;
  username: string;
  ip_address: string;
  action: string;
  details: string | null;
  created_at: number;
}

interface Stats {
  totalUsers: number;
  totalThreads: number;
  totalIndexEntries: number;
}

export default function AdminPage() {
  const { locale, t, user } = useApp();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'ipLogs'>('dashboard');
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalThreads: 0, totalIndexEntries: 0 });
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [ipLogs, setIpLogs] = useState<IPLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [banReason, setBanReason] = useState('');
  const [banUserId, setBanUserId] = useState<number | null>(null);
  const [showBanModal, setShowBanModal] = useState(false);
  const [roleUserId, setRoleUserId] = useState<number | null>(null);
  const [newRole, setNewRole] = useState('');
  const [showRoleModal, setShowRoleModal] = useState(false);

  const roles = ['user', 'pirate', 'marine', 'dasher', 'admin'];

  useEffect(() => {
    if (user?.role !== 'admin') return;
    loadDashboard();
  }, [user]);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, ipLogsRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/users'),
        fetch('/api/admin/ip-logs'),
      ]);

      const statsData = await statsRes.json();
      const usersData = await usersRes.json();
      const ipLogsData = await ipLogsRes.json();

      if (statsData.stats) setStats(statsData.stats);
      if (usersData.users) setUsers(usersData.users);
      if (ipLogsData.logs) setIpLogs(ipLogsData.logs);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBan = async (userId: number, banned: boolean) => {
    setActionLoading(userId);
    try {
      const res = await fetch('/api/admin/users/ban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, banned, reason: banned ? banReason : null }),
      });

      const data = await res.json();
      if (res.ok) {
        loadDashboard();
        setShowBanModal(false);
        setBanReason('');
      } else {
        alert(data.error || 'Failed to ban/unban user');
      }
    } catch {
      alert('Failed to ban/unban user');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRoleChange = async (userId: number, role: string) => {
    setActionLoading(userId);
    try {
      const res = await fetch('/api/admin/users/role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role }),
      });

      const data = await res.json();
      if (res.ok) {
        loadDashboard();
        setShowRoleModal(false);
      } else {
        alert(data.error || 'Failed to change role');
      }
    } catch {
      alert('Failed to change role');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeletePost = async (threadId: number) => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      const res = await fetch('/api/admin/posts/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId }),
      });
      if (res.ok) {
        loadDashboard();
      } else {
        alert('Failed to delete post');
      }
    } catch {
      alert('Failed to delete post');
    }
  };

  // Access denied view
  if (!user || user.role !== 'admin') {
    return (
      <Container>
        <Section>
          <Card>
            <CardContent className="p-12 text-center">
              <h2 className="font-display font-bold text-2xl text-clay-dark mb-2">Access Denied</h2>
              <p className="text-clay-dark/70 mb-4">Admin access required.</p>
              <Link href="/" className="btn-primary inline-block">Home</Link>
            </CardContent>
          </Card>
        </Section>
      </Container>
    );
  }

  // Admin content
  return (
    <div className="min-h-screen">
      <Section>
        <Container>
          <div className="mb-8">
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-clay-dark">
              {t('admin.title')}
            </h1>
            <p className="text-clay-dark/70 mt-1">{t('admin.dashboard')}</p>
          </div>

          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2 mb-8 border-b border-clay-dark">
            {[
              { id: 'dashboard', label: t('admin.dashboard') },
              { id: 'users', label: t('admin.users') },
              { id: 'ipLogs', label: t('admin.ipLogs') },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-clay-md font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-ocean to-tangerine text-white shadow-clay'
                    : 'text-clay-dark hover:bg-clay-dark hover:text-ocean'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-clay-xl bg-ocean/10 flex items-center justify-center">
                    <svg className="w-8 h-8 text-ocean" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <div className="font-display font-bold text-4xl text-clay-dark">{stats.totalUsers}</div>
                  <div className="text-clay-dark/70">{t('admin.totalUsers')}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-clay-xl bg-tangerine/10 flex items-center justify-center">
                    <svg className="w-8 h-8 text-tangerine" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <div className="font-display font-bold text-4xl text-clay-dark">{stats.totalThreads}</div>
                  <div className="text-clay-dark/70">{t('admin.totalThreads')}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-clay-xl bg-straw/10 flex items-center justify-center">
                    <svg className="w-8 h-8 text-straw" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <div className="font-display font-bold text-4xl text-clay-dark">{stats.totalIndexEntries}</div>
                  <div className="text-clay-dark/70">{t('admin.totalIndexEntries')}</div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-clay-dark bg-clay-dark/30">
                        <th className="p-4 text-left font-semibold text-clay-dark">User</th>
                        <th className="p-4 text-left font-semibold text-clay-dark">Role</th>
                        <th className="p-4 text-left font-semibold text-clay-dark">Reputation</th>
                        <th className="p-4 text-left font-semibold text-clay-dark">Status</th>
                        <th className="p-4 text-left font-semibold text-clay-dark">Joined</th>
                        <th className="p-4 text-left font-semibold text-clay-dark">{t('common.actions')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center">
                            <div className="animate-pulse flex justify-center">
                              <div className="w-8 h-8 border-4 border-ocean border-t-transparent rounded-full" />
                            </div>
                          </td>
                        </tr>
                      ) : users.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-clay-dark/70">No users found</td>
                        </tr>
                      ) : (
                        users.map((u) => (
                          <tr key={u.id} className="border-b border-clay-dark/50 hover:bg-clay-dark/30">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-ocean to-tangerine flex items-center justify-center text-white font-medium">
                                  {u.username.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-medium text-clay-dark">{u.username}</div>
                                  <div className="text-sm text-clay-dark/60">ID: {u.id}</div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(u.role)}`}>
                                {getRoleDisplayName(u.role)}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className="font-semibold" style={{ color: u.reputation >= 0 ? 'green' : 'red' }}>
                                {u.reputation}
                              </span>
                            </td>
                            <td className="p-4">
                              {u.banned ? (
                                <span className="badge-danger">Banned</span>
                              ) : (
                                <span className="badge-success">Active</span>
                              )}
                            </td>
                            <td className="p-4 text-clay-dark/70">{formatDate(u.created_at, locale)}</td>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                {u.id !== user.id && !u.banned && (
                                  <button
                                    onClick={() => { setBanUserId(u.id); setShowBanModal(true); }}
                                    className="btn-danger text-sm px-3 py-1"
                                    disabled={actionLoading === u.id}
                                  >
                                    {t('admin.ban')}
                                  </button>
                                )}
                                {u.id !== user.id && u.banned && (
                                  <button
                                    onClick={() => handleBan(u.id, false)}
                                    className="btn-success text-sm px-3 py-1"
                                    disabled={actionLoading === u.id}
                                  >
                                    {t('admin.unban')}
                                  </button>
                                )}
                                {u.id !== user.id && (
                                  <button
                                    onClick={() => { setRoleUserId(u.id); setNewRole(u.role); setShowRoleModal(true); }}
                                    className="btn-secondary text-sm px-3 py-1"
                                    disabled={actionLoading === u.id}
                                  >
                                    {t('admin.changeRole')}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* IP Logs Tab */}
          {activeTab === 'ipLogs' && (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-clay-dark bg-clay-dark/30">
                        <th className="p-4 text-left font-semibold text-clay-dark">User</th>
                        <th className="p-4 text-left font-semibold text-clay-dark">IP Address</th>
                        <th className="p-4 text-left font-semibold text-clay-dark">Action</th>
                        <th className="p-4 text-left font-semibold text-clay-dark">Details</th>
                        <th className="p-4 text-left font-semibold text-clay-dark">Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan={5} className="p-12 text-center">
                            <div className="animate-pulse flex justify-center">
                              <div className="w-8 h-8 border-4 border-ocean border-t-transparent rounded-full" />
                            </div>
                          </td>
                        </tr>
                      ) : ipLogs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-12 text-center text-clay-dark/70">No IP logs found</td>
                        </tr>
                      ) : (
                        ipLogs.map((log) => (
                          <tr key={log.id} className="border-b border-clay-dark/50 hover:bg-clay-dark/30">
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-ocean to-tangerine flex items-center justify-center text-white text-sm font-medium">
                                  {log.username.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-clay-dark">{log.username}</span>
                              </div>
                            </td>
                            <td className="p-4 font-mono text-sm text-clay-dark">{log.ip_address}</td>
                            <td className="p-4">
                              <span className="badge-primary">{log.action}</span>
                            </td>
                            <td className="p-4 text-clay-dark/70 text-sm">{log.details || '-'}</td>
                            <td className="p-4 text-clay-dark/70">{formatDate(log.created_at, locale)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Ban Modal */}
          {showBanModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
              <Card className="w-full max-w-md mx-4 animate-scale-in">
                <CardHeader>
                  <h2 className="font-display font-semibold text-xl text-clay-dark">Ban User</h2>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <p className="text-clay-dark/70">Enter a reason for banning this user:</p>
                  <textarea
                    value={banReason}
                    onChange={(e) => setBanReason(e.target.value)}
                    className="input min-h-[100px] resize-y"
                    placeholder="Reason for ban..."
                    rows={4}
                    required
                  />
                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={() => { setShowBanModal(false); setBanReason(''); }}
                      className="btn-secondary flex-1"
                    >
                      {t('common.cancel')}
                    </button>
                    <button
                      onClick={() => banUserId && handleBan(banUserId, true)}
                      className="btn-danger flex-1"
                      disabled={actionLoading !== null || !banReason.trim()}
                    >
                      {actionLoading ? t('common.loading') : t('admin.ban')}
                    </button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Role Change Modal */}
          {showRoleModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
              <Card className="w-full max-w-md mx-4 animate-scale-in">
                <CardHeader>
                  <h2 className="font-display font-semibold text-xl text-clay-dark">{t('admin.changeRole')}</h2>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="input"
                  >
                    {roles.map((r) => (
                      <option key={r} value={r}>{getRoleDisplayName(r)}</option>
                    ))}
                  </select>
                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={() => { setShowRoleModal(false); setRoleUserId(null); }}
                      className="btn-secondary flex-1"
                    >
                      {t('common.cancel')}
                    </button>
                    <button
                      onClick={() => roleUserId && handleRoleChange(roleUserId, newRole)}
                      className="btn-primary flex-1"
                      disabled={actionLoading !== null}
                    >
                      {actionLoading ? t('common.loading') : t('admin.changeRole')}
                    </button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </Container>
      </Section>
    </div>
  );
}

function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}