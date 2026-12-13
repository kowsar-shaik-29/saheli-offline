import React, { useState } from 'react';
import { CheckCircle2, Circle, Edit3, HelpCircle, Plus } from 'lucide-react';
import { StorageQuotaError } from '../../database/indexedDb';
import { useLanguage } from '../../hooks/useLanguage';
import { DoctorQuestion } from '../../types';
import { validateDoctorQuestion } from './appointmentValidation';

interface DoctorQuestionsSectionProps {
  appointmentId: string;
  questions: DoctorQuestion[];
  onAddQuestion: (appointmentId: string, text: string) => Promise<void>;
  onUpdateQuestion: (
    id: string,
    patch: { questionText?: string; discussed?: boolean }
  ) => Promise<void>;
}

export const DoctorQuestionsSection: React.FC<DoctorQuestionsSectionProps> = ({
  appointmentId,
  questions,
  onAddQuestion,
  onUpdateQuestion,
}) => {
  const { t } = useLanguage();
  const copy = t.appointments;

  const [newQuestion, setNewQuestion] = useState('');
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const unansweredCount = questions.filter((q) => !q.discussed).length;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    const err = validateDoctorQuestion(newQuestion, copy.errors);
    if (err) {
      setQuestionError(err);
      return;
    }
    setQuestionError(null);
    setIsBusy(true);
    try {
      await onAddQuestion(appointmentId, newQuestion.trim());
      setNewQuestion('');
    } catch (storageErr) {
      setQuestionError(
        storageErr instanceof StorageQuotaError
          ? t.storageErrors.quotaExceeded
          : t.storageErrors.saveFailed
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (isBusy) return;
    const err = validateDoctorQuestion(editDraft, copy.errors);
    if (err) {
      setQuestionError(err);
      return;
    }
    setQuestionError(null);
    setIsBusy(true);
    try {
      await onUpdateQuestion(id, { questionText: editDraft.trim() });
      setEditingId(null);
      setEditDraft('');
    } catch (storageErr) {
      setQuestionError(
        storageErr instanceof StorageQuotaError
          ? t.storageErrors.quotaExceeded
          : t.storageErrors.saveFailed
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleToggleDiscussed = async (q: DoctorQuestion) => {
    if (isBusy) return;
    setQuestionError(null);
    setIsBusy(true);
    try {
      await onUpdateQuestion(q.id, { discussed: !q.discussed });
    } catch (storageErr) {
      setQuestionError(
        storageErr instanceof StorageQuotaError
          ? t.storageErrors.quotaExceeded
          : t.storageErrors.saveFailed
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="mt-4 rounded-2xl border border-rosebrand-100 bg-surface-pink/50 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
          <HelpCircle className="h-4 w-4 text-rosebrand-600" aria-hidden="true" />
          <span>{copy.questionsTitle}</span>
        </div>
        {unansweredCount > 0 && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
            {unansweredCount} {copy.unansweredPreservedLabel}
          </span>
        )}
      </div>

      <form onSubmit={handleAdd} className="mb-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`q-input-${appointmentId}`} className="sr-only">
          {copy.questionPlaceholder}
        </label>
        <input
          id={`q-input-${appointmentId}`}
          type="text"
          value={newQuestion}
          onChange={(e) => {
            setNewQuestion(e.target.value);
            if (questionError) setQuestionError(null);
          }}
          placeholder={copy.questionPlaceholder}
          className="flex-1 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
        />
        <button
          type="submit"
          disabled={isBusy}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-rosebrand-600 px-4 py-2 text-xs font-bold text-white hover:bg-rosebrand-700 disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.addQuestionCta}</span>
        </button>
      </form>

      {questionError && (
        <p role="alert" className="mb-2 text-xs font-medium text-red-600">
          {questionError}
        </p>
      )}

      {questions.length === 0 ? (
        <p className="text-xs text-gray-500">{copy.questionsEmpty}</p>
      ) : (
        <ul className="space-y-2">
          {questions.map((q) => {
            const isEditingThis = editingId === q.id;
            return (
              <li
                key={q.id}
                className="rounded-2xl border border-rosebrand-100 bg-white px-3.5 py-2.5 text-xs"
              >
                {isEditingThis ? (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      aria-label={t.accessibility.editQuestion}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      className="flex-1 rounded-full border border-gray-200 px-3 py-1.5 text-xs focus:border-rosebrand-500 focus:outline-none"
                    />
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(q.id)}
                        className="rounded-full bg-rosebrand-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        {copy.saveQuestionCta}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-full border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600"
                      >
                        {copy.cancelCta}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-start gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleDiscussed(q)}
                        aria-label={
                          q.discussed
                            ? copy.markUnansweredCta
                            : copy.markDiscussedCta
                        }
                        className="mt-0.5 shrink-0"
                      >
                        {q.discussed ? (
                          <CheckCircle2
                            className="h-4 w-4 text-emerald-600"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="h-4 w-4 text-rosebrand-500"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                      <span
                        className={
                          q.discussed
                            ? 'text-gray-500 line-through'
                            : 'font-medium text-gray-900'
                        }
                      >
                        {q.questionText}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${q.discussed
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-900'
                          }`}
                      >
                        {q.discussed
                          ? copy.discussedBadge
                          : copy.unansweredBadge}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(q.id);
                          setEditDraft(q.questionText);
                        }}
                        aria-label={`${copy.editCta} question`}
                        className="rounded-full p-1 text-gray-500 hover:bg-rosebrand-50 hover:text-rosebrand-700"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

