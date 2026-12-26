import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState, PageHeader, StatusBadge } from '@/components/shared/Common';
import { UserAvatar } from '@/components/shared/Brand';
import { cn, formatDateTime, formatRelativeTime } from '@/lib/utils';

export function MessagingView({ role }: { role: 'patient' | 'doctor' }) {
  const { currentUser, data, sendMessage, markConversationRead } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  const conversations = useMemo(() => {
    if (!currentUser) return [];
    return data.conversations.filter((c) =>
      role === 'patient' ? c.patientId === currentUser.id : c.doctorId === currentUser.id
    );
  }, [data.conversations, currentUser, role]);

  const activeConvId = selectedId ?? conversations[0]?.id ?? null;
  const activeConv = conversations.find((c) => c.id === activeConvId) ?? null;

  const threadMessages = useMemo(
    () =>
      activeConv
        ? data.messages.filter((m) => m.conversationId === activeConv.id)
        : [],
    [data.messages, activeConv]
  );

  useEffect(() => {
    if (activeConv) {
      markConversationRead(activeConv.id, role);
    }
  }, [activeConv?.id, role, markConversationRead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;
    sendMessage(activeConv.id, draft);
    setDraft('');
  };

  return (
    <div>
      <PageHeader
        title="Messages"
        description="Private conversations limited to authorized consultation participants."
        breadcrumbs={[
          { label: role === 'patient' ? 'Patient Portal' : 'Doctor Portal', href: `/${role}` },
          { label: 'Messages' },
        ]}
      />

      {conversations.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description={
            role === 'patient'
              ? 'Once a doctor accepts your consultation request, a private message thread opens here.'
              : 'Accept a patient consultation request to start messaging.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl border border-[#D8E4E6] bg-white shadow-card overflow-hidden min-h-[540px]">
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E1EBED] flex flex-col">
            <div className="px-4 py-3 border-b border-[#E7EFF0]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#597073]">
                Conversations ({conversations.length})
              </p>
            </div>
            <div className="divide-y divide-[#EAF1F2] overflow-y-auto max-h-[260px] lg:max-h-[490px]">
              {conversations.map((conv) => {
                const peerName = role === 'patient' ? conv.doctorName : conv.patientName;
                const unread = role === 'patient' ? conv.unreadByPatient : conv.unreadByDoctor;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => setSelectedId(conv.id)}
                    className={cn(
                      'w-full text-left px-4 py-3.5 flex items-start gap-3 hover:bg-[#F4F8F8] transition-colors',
                      activeConv?.id === conv.id && 'bg-[#EDF6F8]'
                    )}
                  >
                    <UserAvatar name={peerName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#122628] truncate">
                          {peerName}
                        </span>
                        {unread > 0 && (
                          <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#0E6A79] px-1.5 text-[10px] font-bold text-white">
                            {unread}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#597073] truncate mt-0.5">
                        {conv.lastMessage || 'No messages yet'}
                      </p>
                      <p className="text-[10px] text-[#809699] mt-1">
                        {formatRelativeTime(conv.lastMessageAt)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col">
            {activeConv ? (
              <>
                <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E7EFF0] bg-[#F6FAFB]">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      name={role === 'patient' ? activeConv.doctorName : activeConv.patientName}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#122628] truncate">
                        {role === 'patient' ? activeConv.doctorName : activeConv.patientName}
                      </p>
                      <p className="text-[11px] text-[#667D80]">
                        Authorized participant thread
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={activeConv.status} />
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F7FAFA] max-h-[400px]">
                  {threadMessages.length === 0 ? (
                    <p className="text-center text-xs text-[#667D80] py-10">
                      Send a message below to begin the conversation.
                    </p>
                  ) : (
                    threadMessages.map((msg) => {
                      const mine = msg.senderId === currentUser?.id;
                      return (
                        <div
                          key={msg.id}
                          className={cn('flex flex-col', mine ? 'items-end' : 'items-start')}
                        >
                          <div
                            className={cn(
                              'max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed',
                              mine
                                ? 'bg-[#0E6A79] text-white'
                                : 'bg-white border border-[#D3E0E3] text-[#122628]'
                            )}
                          >
                            {msg.text}
                          </div>
                          <span className="mt-1 text-[10px] text-[#809699]">
                            {formatDateTime(msg.createdAt)}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={endRef} />
                </div>

                <form
                  onSubmit={handleSend}
                  className="flex items-center gap-2 border-t border-[#E7EFF0] p-3.5 bg-white"
                >
                  <Input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message..."
                    disabled={activeConv.status !== 'active'}
                  />
                  <Button type="submit" disabled={!draft.trim() || activeConv.status !== 'active'}>
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </Button>
                </form>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
