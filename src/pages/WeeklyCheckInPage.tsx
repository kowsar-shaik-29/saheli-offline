import React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, History } from 'lucide-react';
import { WeeklyCheckInInput } from '../database/indexedDb';
import { useLanguage } from '../hooks/useLanguage';
import { useSaheliData } from '../hooks/useSaheliData';
import { MainLayout } from '../layouts/MainLayout';
import { NoPregnancyProfileCard } from '../modules/pregnancy/NoPregnancyProfileCard';
import { WeeklyCheckInForm } from '../modules/pregnancy/WeeklyCheckInForm';

export const WeeklyCheckInPage: React.FC = () => {
  const {
    state,
    weeklyCheckIns,
    loading,
    addWeeklyCheckIn,
    editWeeklyCheckIn,
  } = useSaheliData();
  const { t } = useLanguage();
  const copy = t.weeklyCheckIn;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const pregnancyProfile = state.pregnancyProfile;
  const editingRecord = editId
    ? weeklyCheckIns.find((item) => item.id === editId)
    : undefined;

  const handleSubmit = async (input: WeeklyCheckInInput) => {
    if (editingRecord) {
      await editWeeklyCheckIn(editingRecord.id, input);
      navigate('/pregnancy/check-ins');
    } else {
      await addWeeklyCheckIn(input);
      navigate('/pregnancy/check-ins');
    }
  };

  return (
    <MainLayout>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/pregnancy"
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:border-rosebrand-200 hover:text-rosebrand-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.backToPregnancyCta}</span>
          </Link>

          {pregnancyProfile && (
            <Link
              to="/pregnancy/check-ins"
              className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-rosebrand-50 px-4 py-2 text-xs font-semibold text-rosebrand-700 transition-colors hover:bg-rosebrand-100"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.viewHistoryCta}</span>
            </Link>
          )}
        </div>

        {loading ? (
          <div className="rounded-3xl border border-rosebrand-100 bg-white p-8 text-center text-sm text-gray-500 shadow-card">
            {t.status.loading}
          </div>
        ) : !pregnancyProfile ? (
          <NoPregnancyProfileCard />
        ) : (
          <WeeklyCheckInForm
            key={editingRecord?.id ?? 'new'}
            pregnancyProfile={pregnancyProfile}
            existingCheckIns={weeklyCheckIns}
            initialCheckIn={editingRecord}
            onSubmitCheckIn={handleSubmit}
            onCancel={() =>
              navigate(
                editingRecord ? '/pregnancy/check-ins' : '/pregnancy'
              )
            }
          />
        )}
      </div>
    </MainLayout>
  );
};

