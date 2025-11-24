"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FiArrowRight, FiArrowDown, FiCheckCircle, FiEdit, FiArchive, FiPlay, FiStopCircle, FiPower, FiMessageSquare, FiUsers, FiStar, FiTrendingUp, FiUserX, FiAlertTriangle, FiX } from "react-icons/fi";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { useTranslation } from "@/contexts/TranslationContext";

const getStatusLabels = (t: (key: string) => string) => ({
  draft: t('managePolls.status.draft'),
  live: t('managePolls.status.live'),
  ended: t('managePolls.status.ended'),
  archived: t('managePolls.status.archived'),
});

// Labels localized below via TranslationContext

const POLL_STATUS_ORDER = ["draft", "live", "ended", "archived"];

const USER_LEVEL_LIMITS: Record<string, number> = {
  bronze: 1,
  silver: 3,
  gold: 10,
  platinum: 30,
};

export default function ManagePollsPage() {
  const { data: session } = useSession();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [polls, setPolls] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ poll: any; nextStatus: string } | null>(null);
  const [showLiveConfirm, setShowLiveConfirm] = useState(false);
  const [pendingLivePoll, setPendingLivePoll] = useState(null);

  const STATUS_LABELS = getStatusLabels(t);
  const STATUS_ACTIONS = {
    draft: { next: "live", label: t('managePolls.makeLive'), icon: <FiPlay /> },
    live: { next: "ended", label: t('managePolls.endPoll'), icon: <FiStopCircle /> },
    ended: { next: "archived", label: t('managePolls.archivePoll'), icon: <FiArchive /> },
  };

  const userLevel = session?.user?.userLevel?.toLowerCase() || "bronze";
  const liveLimit = USER_LEVEL_LIMITS[userLevel] || 1;
  const liveCount = polls.filter((p) => p.status === "live").length;

  useEffect(() => {
    fetchPolls();
  }, []);

  const fetchPolls = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/polls/my-polls");
      if (!res.ok) throw new Error("Failed to fetch polls");
      const data = await res.json();
      setPolls(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (poll: any, nextStatus: string) => {
    if (nextStatus === "live") {
      setPendingLivePoll(poll);
      setShowLiveConfirm(true);
      return;
    }
    // Show confirmation for ending polls
    if (nextStatus === "ended") {
      setPendingAction({ poll, nextStatus });
      setShowConfirmation(true);
      return;
    }

    // For other status changes, proceed immediately
    await performStatusChange(poll, nextStatus);
  };

  const performStatusChange = async (poll: any, nextStatus: string) => {
    setUpdating(poll.id);
    try {
      // Use secureHash if available, otherwise use userPollNumber
      const pollIdentifier = poll.secureHash || poll.userPollNumber;
      const res = await fetch(`/api/polls/${pollIdentifier}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error("Failed to update poll status");
      await fetchPolls();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setUpdating(null);
    }
  };

  const confirmAction = async () => {
    if (pendingAction) {
      await performStatusChange(pendingAction.poll, pendingAction.nextStatus);
      setShowConfirmation(false);
      setPendingAction(null);
    }
  };

  const cancelAction = () => {
    setShowConfirmation(false);
    setPendingAction(null);
  };

  const grouped = POLL_STATUS_ORDER.reduce((acc, status) => {
    acc[status] = polls.filter((p) => p.status === status);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="page-container max-w-7xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6" style={{ color: colors.text.primary }}>{t('managePolls.title')}</h1>
      
      {/* Confirmation Dialog for Ending Polls */}
      {showConfirmation && pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}>
          <div className="rounded-xl shadow-xl p-6 w-full max-w-md border relative" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border }}>
            <div className="flex items-center mb-4">
              <FiAlertTriangle className="text-2xl mr-2" style={{ color: colors.status.error }} />
              <span className="font-bold text-lg" style={{ color: colors.text.primary }}>{t('managePolls.endPollConfirmation')}</span>
            </div>
            <p className="mb-4 text-sm" style={{ color: colors.text.secondary }}>
              {t('managePolls.endPollQuestion', { title: pendingAction.poll.title })}
            </p>
            <div className="mb-4 p-3 rounded" style={{ backgroundColor: colors.status.error + '10', borderColor: colors.status.error + '20', borderWidth: '1px' }}>
              <div className="flex items-center gap-2 mb-2">
                <FiAlertTriangle className="w-4 h-4" style={{ color: colors.status.error }} />
                <span className="font-medium text-xs" style={{ color: colors.status.error }}>{t('managePolls.endPollWarning')}</span>
              </div>
              <ul className="space-y-1 text-xs" style={{ color: colors.text.secondary }}>
                <li>• {t('managePolls.endPollDetails1')}</li>
                <li>• {t('managePolls.endPollDetails2')}</li>
              </ul>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={cancelAction}
                className="px-4 py-2 rounded"
                style={{ backgroundColor: colors.interactive.button.secondary, color: colors.text.primary }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.interactive.hover.secondary}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.interactive.button.secondary}
              >
                {t('managePolls.cancel')}
              </button>
              <button
                onClick={confirmAction}
                disabled={updating === pendingAction.poll.id}
                className="px-4 py-2 rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: colors.status.error, color: colors.text.inverse }}
                onMouseEnter={(e) => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = colors.status.error + 'DD')}
                onMouseLeave={(e) => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = colors.status.error)}
              >
                {updating === pendingAction.poll.id ? t('managePolls.ending') : t('managePolls.endPoll')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Making Poll Live */}
      {showLiveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}>
          <div className="rounded-xl shadow-xl p-6 w-full max-w-md border relative" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border }}>
            <div className="flex items-center mb-4">
              <FiAlertTriangle className="text-2xl mr-2" style={{ color: colors.status.warning }} />
              <span className="font-bold text-lg" style={{ color: colors.text.primary }}>{t('managePolls.makeLiveConfirmation')}</span>
            </div>
            <p className="mb-4 text-sm" style={{ color: colors.text.secondary }}>
              {t('managePolls.makeLiveWarning')}
            </p>
            <div className="flex justify-end gap-2">
              <button
                className="px-4 py-2 rounded"
                style={{ backgroundColor: colors.interactive.button.secondary, color: colors.text.primary }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.interactive.hover.secondary}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.interactive.button.secondary}
                onClick={() => {
                  setShowLiveConfirm(false);
                  setPendingLivePoll(null);
                }}
              >
                {t('managePolls.cancel')}
              </button>
              <button
                className="px-4 py-2 rounded font-semibold"
                style={{ backgroundColor: colors.status.success, color: colors.text.inverse }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.status.success + 'DD'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.status.success}
                onClick={async () => {
                  if (pendingLivePoll) {
                    await performStatusChange(pendingLivePoll, 'live');
                  }
                  setShowLiveConfirm(false);
                  setPendingLivePoll(null);
                }}
              >
                {t('managePolls.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div style={{ color: colors.text.secondary }}>{t('managePolls.loading')}</div>
      ) : error ? (
        <div style={{ color: colors.status.error }}>{error}</div>
      ) : (
        <div className="space-y-8">
          {POLL_STATUS_ORDER.map((status) => (
            <div key={status}>
              <h2 className="text-xl font-semibold mb-3 flex items-center gap-2 justify-between" style={{ color: colors.text.primary }}>
                <div className="flex items-center gap-2">
                  <span className="uppercase">{STATUS_LABELS[status as keyof typeof STATUS_LABELS]}</span>
                  {status === "archived" && <FiArchive className="ml-2" />}
                </div>
                {status === "live" && (
                  <div className="text-sm font-normal" style={{ color: colors.text.secondary }}>
                    <span className="font-semibold">{userLevel.charAt(0).toUpperCase() + userLevel.slice(1)} {t('managePolls.livePolls')}</span> {liveCount} / {liveLimit}
                  </div>
                )}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {grouped[status].length === 0 ? (
                  <div className="italic" style={{ color: colors.text.tertiary }}>{t('managePolls.noPolls', { status: STATUS_LABELS[status as keyof typeof STATUS_LABELS] })}</div>
                ) : (
                  grouped[status].map((poll) => (
                    <div key={poll.id} className="rounded-lg p-4 flex flex-col gap-2 border relative" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border }}>
                      {/* Action buttons - moved to top right */}
                      {status === "draft" && (
                        <div className="absolute top-2 right-2 flex items-center gap-2">
                          {/* Anonymous Badge */}
                          {poll.isAnonymous && (
                            <div 
                              className="text-xs px-2 py-1 rounded-full font-medium cursor-help"
                              style={{ backgroundColor: colors.text.tertiary, color: colors.text.inverse }}
                              title={t('managePolls.anonymousPoll')}
                            >
                              <FiUserX className="w-4 h-4" />
                            </div>
                          )}
                          {/* Edit Button */}
                          <Link
                            href={`/edit-poll/${poll.secureHash}`}
                            className="p-2 rounded-full transition-colors"
                            style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.brand.primary + 'DD'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.brand.primary}
                            title={t('managePolls.editPoll')}
                          >
                            <FiEdit className="w-4 h-4" />
                          </Link>
                          {/* Make Live Button */}
                          <button
                            onClick={() => handleStatusChange(poll, "live")}
                            disabled={updating === poll.id}
                            className="p-2 rounded-full transition-colors"
                            style={{ backgroundColor: colors.text.primary, color: colors.text.inverse }}
                            onMouseEnter={(e) => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = colors.text.tertiary)}
                            onMouseLeave={(e) => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = colors.text.primary)}
                            title={t('managePolls.makeLive')}
                          >
                            <FiPower className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2">
                        {status === "draft" ? (
                          <span className="font-medium truncate" style={{ color: colors.brand.primary }}>{poll.title}</span>
                        ) : status === "live" ? (
                          <Link href={`/polls/${poll.secureHash}`} className="font-medium truncate transition-colors cursor-pointer" style={{ color: colors.text.primary }}
                            onMouseEnter={(e) => e.currentTarget.style.color = colors.brand.primary}
                            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.primary}>
                            {poll.title}
                          </Link>
                        ) : status === "ended" ? (
                          <Link href={`/polls/${poll.secureHash}`} className="font-medium truncate transition-colors cursor-pointer" style={{ color: colors.text.primary, opacity: 0.7 }}
                            onMouseEnter={(e) => e.currentTarget.style.color = colors.brand.primary}
                            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.primary}>
                            {poll.title}
                          </Link>
                        ) : status === "archived" ? (
                          <span className="font-medium truncate" style={{ color: colors.text.tertiary }}>{poll.title}</span>
                        ) : (
                          <span className="font-medium truncate" style={{ color: colors.text.primary }}>{poll.title}</span>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between text-xs" style={{ color: colors.text.tertiary }}>
                        <span>
                          {new Date(poll.createdAt).toLocaleDateString()}
                        </span>
                        {status !== 'archived' && poll.endDate && (
                          <span>
                            {status === 'ended' ? t('managePolls.ended') : t('managePolls.ends')} {new Date(poll.endDate).toLocaleDateString()}
                          </span>
                        )}
                        {status === 'archived' && (
                          <span className="text-right">
                            {poll.endDate && (
                              <>
                                {t('managePolls.ended')} {new Date(poll.endDate).toLocaleDateString()}<br />
                              </>
                            )}
                            {(poll.archivedOn) && (
                              <>
                                {t('managePolls.archivedOn')} {new Date(poll.archivedOn).toLocaleDateString()}
                              </>
                            )}
                          </span>
                        )}
                      </div>

                      {/* Poll stats - only show for live, ended, and archived polls */}
                      {(status === "live" || status === "ended" || status === "archived") && (
                        <div className="text-xs flex items-center gap-1" style={{ color: colors.text.tertiary }}>
                          <FiMessageSquare className="w-3 h-3" title={t('managePolls.comments')} />
                          <span>{poll.totalComments || 0}</span>
                          <span>•</span>
                          <FiTrendingUp className="w-3 h-3" title={t('managePolls.totalVotes')} />
                          <span>{poll.totalVotes || 0}</span>
                          <span>•</span>
                          <div className="flex items-center gap-0.5" title={t('managePolls.qualityScore', { score: poll.qualityScore || 0 })}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <FiStar 
                                key={star} 
                                className="w-3 h-3"
                                style={{ 
                                  color: star <= (poll.qualityScore || 0) ? colors.text.primary : colors.text.tertiary,
                                  opacity: star <= (poll.qualityScore || 0) ? 0.5 : 1
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action buttons for other statuses - keep at bottom right */}
                      {status === "live" && (
                        <div className="absolute bottom-2 right-2 flex items-center gap-2">
                          {/* Anonymous Badge */}
                          {poll.isAnonymous && (
                            <div 
                              className="text-xs px-2 py-1 rounded-full font-medium cursor-help"
                              style={{ backgroundColor: colors.text.tertiary, color: colors.text.inverse }}
                              title={t('managePolls.anonymousPoll')}
                            >
                              <FiUserX className="w-4 h-4" />
                            </div>
                          )}
                          <button
                            onClick={() => handleStatusChange(poll, "ended")}
                            disabled={updating === poll.id}
                            className="p-2 rounded-full transition-colors"
                            style={{ backgroundColor: colors.status.error, color: colors.text.inverse }}
                            onMouseEnter={(e) => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = colors.status.error + 'DD')}
                            onMouseLeave={(e) => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = colors.status.error)}
                            title={t('managePolls.endPoll')}
                          >
                            <FiPower className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      
                      {status === "ended" && (
                        <div className="absolute bottom-2 right-2 flex items-center gap-2">
                          {/* Anonymous Badge */}
                          {poll.isAnonymous && (
                            <div 
                              className="text-xs px-2 py-1 rounded-full font-medium cursor-help"
                              style={{ backgroundColor: colors.text.tertiary, color: colors.text.inverse }}
                              title={t('managePolls.anonymousPoll')}
                            >
                              <FiUserX className="w-4 h-4" />
                            </div>
                          )}
                          <button
                            onClick={() => handleStatusChange(poll, "archived")}
                            disabled={updating === poll.id}
                            className="p-2 rounded-full transition-colors"
                            style={{ backgroundColor: colors.text.tertiary, color: colors.text.inverse }}
                            onMouseEnter={(e) => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = colors.text.secondary)}
                            onMouseLeave={(e) => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = colors.text.tertiary)}
                            title={t('managePolls.archivePoll')}
                          >
                            <FiArchive className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      
                      {/* No action button for archived polls */}
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
} 