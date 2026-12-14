import React, { useMemo, useState } from 'react';
import { FileHeart, Plus, Search, Tag } from 'lucide-react';
import { DemoDataBanner } from '../../components/DemoDataBanner';
import { SectionCard } from '../../components/SectionCard';
import { useSaheliData } from '../../hooks/useSaheliData';
import { HealthRecordItem } from '../../types';
import { formatFriendlyDate } from '../../utils/dateUtils';
import { getTodayIsoDate } from '../pregnancy/pregnancyCalculations';

const CATEGORIES: HealthRecordItem['category'][] = [
  'Checkup Note',
  'Personal Log',
  'Wellness Summary',
  'Measurement',
];

export const HealthRecordsPanel: React.FC = () => {
  const { state, addRecord, t } = useSaheliData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] =
    useState<HealthRecordItem['category']>('Personal Log');
  const [summary, setSummary] = useState('');

  const categoryLabels: Record<HealthRecordItem['category'], string> = {
    'Checkup Note': t.healthRecords.categoryCheckupNote,
    'Personal Log': t.healthRecords.categoryPersonalLog,
    'Wellness Summary': t.healthRecords.categoryWellnessSummary,
    Measurement: t.healthRecords.categoryMeasurement,
  };

  const filteredRecords = useMemo(() => {
    return state.records.filter((rec) => {
      const matchesCategory =
        selectedCategory === 'All' || rec.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        rec.title.toLowerCase().includes(q) ||
        rec.summary.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [state.records, searchQuery, selectedCategory]);

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !summary.trim()) return;

    addRecord({
      title: title.trim(),
      category,
      date: getTodayIsoDate(),
      summary: summary.trim(),
      tags: ['Local Entry', category],
    });

    setTitle('');
    setSummary('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-rosebrand-100 bg-white p-6 shadow-card">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rosebrand-50 text-rosebrand-600">
            <FileHeart className="h-6 w-6" aria-hidden="true" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-gray-900 sm:text-2xl">
                {t.healthRecords.title}
              </h1>
              <DemoDataBanner />
            </div>

            <p className="mt-0.5 text-xs text-gray-500">
              {t.healthRecords.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-full bg-rosebrand-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rosebrand-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>
            {showForm
              ? t.healthRecords.closeForm
              : t.healthRecords.addSampleNote}
          </span>
        </button>
      </div>

      {showForm && (
        <SectionCard
          title={t.healthRecords.newNoteTitle}
          subtitle={t.healthRecords.newNoteSubtitle}
        >
          <form onSubmit={handleAddRecord} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="rec-title"
                  className="mb-1 block text-xs font-semibold text-gray-700"
                >
                  {t.healthRecords.entryTitle}
                </label>

                <input
                  id="rec-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.healthRecords.titlePlaceholder}
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
                />
              </div>

              <div>
                <label
                  htmlFor="rec-cat"
                  className="mb-1 block text-xs font-semibold text-gray-700"
                >
                  {t.healthRecords.category}
                </label>

                <select
                  id="rec-cat"
                  value={category}
                  onChange={(e) =>
                    setCategory(
                      e.target.value as HealthRecordItem['category'],
                    )
                  }
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {categoryLabels[c]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="rec-summary"
                className="mb-1 block text-xs font-semibold text-gray-700"
              >
                {t.healthRecords.summaryLabel} (
                {t.healthRecords.summaryWarning})
              </label>

              <textarea
                id="rec-summary"
                rows={3}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={t.healthRecords.summaryPlaceholder}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                {t.healthRecords.cancel}
              </button>

              <button
                type="submit"
                className="rounded-full bg-rosebrand-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rosebrand-700"
              >
                {t.healthRecords.saveOffline}
              </button>
            </div>
          </form>
        </SectionCard>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.healthRecords.searchPlaceholder}
            aria-label={t.healthRecords.searchLabel}
            className="w-full rounded-full border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-rosebrand-500 focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', ...CATEGORIES].map((cat, index) => {
            const selectedValue =
              index === 0 ? 'All' : CATEGORIES[index - 1];

            const label =
              index === 0
                ? t.healthRecords.categoryAll
                : categoryLabels[CATEGORIES[index - 1]];

            const active = selectedCategory === selectedValue;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(selectedValue)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${active
                  ? 'bg-rosebrand-600 text-white'
                  : 'border border-gray-200 bg-white text-gray-600 hover:border-rosebrand-200 hover:text-rosebrand-700'
                  }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredRecords.map((record) => (
          <article
            key={record.id}
            className="rounded-3xl border border-rosebrand-100 bg-white p-5 shadow-card"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="rounded-full bg-rosebrand-50 px-3 py-1 text-[11px] font-semibold text-rosebrand-700">
                {categoryLabels[record.category]}
              </span>

              <span className="text-xs font-medium text-gray-400">
                {formatFriendlyDate(record.date)}
              </span>
            </div>

            <h2 className="mt-3 text-base font-bold text-gray-900">
              {record.title}
            </h2>

            <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
              {record.summary}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-gray-100 pt-3">
              <Tag
                className="h-3.5 w-3.5 text-gray-400"
                aria-hidden="true"
              />

              {record.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-600"
                >
                  {tag === 'Local Entry'
                    ? t.healthRecords.localEntryTag
                    : (categoryLabels[
                        tag as HealthRecordItem['category']
                      ] ?? tag)}
                </span>
              ))}
            </div>
          </article>
        ))}

        {filteredRecords.length === 0 && (
          <div className="col-span-full rounded-3xl border border-dashed border-rosebrand-200 bg-white p-8 text-center text-sm text-gray-500">
            {t.healthRecords.emptyState}
          </div>
        )}
      </div>
    </div>
  );
};