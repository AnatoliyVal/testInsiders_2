import { type FormEvent, useState } from 'react';
import { useRoomMembers } from '@/hooks/useRoomMembers.ts';
import type { RoomMember, RoomMemberRole } from '@/types';

const ROLE_OPTIONS: { value: RoomMemberRole; label: string }[] = [
  { value: 'admin', label: 'Admin' },
  { value: 'user', label: 'User' },
];

const ROLE_BADGE: Record<RoomMemberRole, string> = {
  admin: 'bg-indigo-100 text-indigo-700',
  user: 'bg-gray-100 text-gray-600',
};

interface MemberRowProps {
  member: RoomMember;
  isSelf: boolean;
  onRemove: (userId: string) => Promise<void>;
}

const MemberRow = ({ member, isSelf, onRemove }: MemberRowProps) => {
  const [confirm, setConfirm] = useState(false);
  const [removing, setRemoving] = useState(false);

  const handleRemove = async () => {
    setRemoving(true);
    await onRemove(member.userId);
  };

  const initials = member.displayName
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-0">
      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
        <span className="text-xs font-semibold text-indigo-600">{initials}</span>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">
          {member.displayName}
          {isSelf && <span className="ml-1.5 text-xs text-gray-400">(you)</span>}
        </p>
        <p className="text-xs text-gray-400 truncate">{member.email}</p>
      </div>

      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ROLE_BADGE[member.role]}`}>
        {member.role}
      </span>

      {!isSelf && (
        <div className="shrink-0">
          {confirm ? (
            <div className="flex items-center gap-1">
              <button
                onClick={handleRemove}
                disabled={removing}
                className="text-xs text-red-600 hover:text-red-700 font-medium px-1.5 py-0.5 rounded hover:bg-red-50 transition-colors"
              >
                {removing ? '...' : 'Remove'}
              </button>
              <button
                onClick={() => setConfirm(false)}
                className="text-xs text-gray-400 hover:text-gray-600 px-1.5 py-0.5 rounded hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirm(true)}
              className="p-1 text-gray-300 hover:text-red-400 transition-colors rounded"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

interface RoomMembersManagerProps {
  roomId: string;
  currentUserId: string;
}

const Index = ({ roomId, currentUserId }: RoomMembersManagerProps) => {
  const { members, isLoading, error, addMember, removeMemberById } = useRoomMembers(roomId);

  const [email, setEmail] = useState('');
  const [role, setRole] = useState<RoomMemberRole>('user');
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setAddError(null);
    setIsAdding(true);
    try {
      await addMember(email.trim().toLowerCase(), role);
      setEmail('');
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Помилка додавання.');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <button
        onClick={() => setIsExpanded(p => !p)}
        className="w-full flex items-center justify-between px-5 py-4 text-left"
      >
        <div className="flex items-center gap-2.5">
          <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <span className="text-sm font-semibold text-gray-900">
            Members
            {!isLoading && (
              <span className="ml-1.5 text-xs font-normal text-gray-400">({members.length})</span>
            )}
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isExpanded && (
        <div className="px-5 pb-5 space-y-4 border-t border-gray-50">
          <div className="pt-3">
            {isLoading ? (
              <div className="space-y-2.5 animate-pulse">
                {[1, 2].map(i => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-200" />
                    <div className="flex-1 space-y-1">
                      <div className="h-3.5 bg-gray-200 rounded w-32" />
                      <div className="h-3 bg-gray-200 rounded w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <p className="text-xs text-red-500">{error}</p>
            ) : (
              <div>
                {members.map(m => (
                  <MemberRow
                    key={m.id}
                    member={m}
                    isSelf={m.userId === currentUserId}
                    onRemove={removeMemberById}
                  />
                ))}
                {members.length === 0 && (
                  <p className="text-xs text-gray-400 py-2">No members yet.</p>
                )}
              </div>
            )}
          </div>

          <form onSubmit={handleAdd} className="space-y-3 pt-2 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Invite member
            </p>

            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="email@company.com"
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
              />
              <select
                value={role}
                onChange={e => setRole(e.target.value as RoomMemberRole)}
                className="px-2.5 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                {ROLE_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            {addError && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
                {addError}
              </p>
            )}

            <button
              type="submit"
              disabled={isAdding || !email.trim()}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAdding ? (
                <><span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" /> Adding...</>
              ) : (
                <><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg> Add Member</>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Index;
