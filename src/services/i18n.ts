import {
  AppointmentStatus,
  AppointmentType,
  CheckInEnergyLevel,
  CheckInMood,
  CheckInSleepQuality,
  CheckInSymptom,
  DoseActionStatus,
  LanguageCode,
  MedicineFrequency,
  MenstrualSummary,
} from '../types';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
];

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  nav: {
    welcome: string;
    dashboard: string;
    pregnancy: string;
    menstrual: string;
    medicines: string;
    appointments: string;
    report: string;
    records: string;
    assistant: string;
    settings: string;
  };
  accessibility: {
    desktopNavigation: string;
    mobileNavigation: string;
    languageSelection: string;
    languageSwitcher: string;
    editQuestion: string;
    sendMessage: string;
    assistantInput: string;
    assistantPlaceholder: string;
    previousWeek: string;
    nextWeek: string;
    decreaseWater: string;
    increaseWater: string;
    pregnancyTimelineProgress: string;
    timelineFilter: string;
    pregnancyWeeks: string;
    dateRangeFilter: string;
  };
  healthRecords: {
    title: string;
    subtitle: string;
    closeForm: string;
    addSampleNote: string;
    newNoteTitle: string;
    newNoteSubtitle: string;
    entryTitle: string;
    titlePlaceholder: string;
    category: string;
    categoryAll: string;
    categoryCheckupNote: string;
    categoryPersonalLog: string;
    categoryWellnessSummary: string;
    categoryMeasurement: string;
    localEntryTag: string;
    summaryLabel: string;
    summaryWarning: string;
    summaryPlaceholder: string;
    cancel: string;
    saveOffline: string;
    searchPlaceholder: string;
    searchLabel: string;
    emptyState: string;
  };
  menstrualTracker: {
    trackerTitle: string;
    cycleDay: string;
    phase: string;
    lastCycleStart: string;
    estimatedNextStart: string;
    averageCycleLength: string;
    days: string;
    period: string;
    calendarProgress: string;
    dayOf: string;
    flowTitle: string;
    flowSubtitle: string;
    flow: Record<MenstrualSummary['flowIntensity'], string>;
    wellnessTitle: string;
    wellnessSubtitle: string;
    wellnessTags: Record<string, string>;
    phaseReferenceTitle: string;
    phaseReferenceSubtitle: string;
    phases: Record<
      MenstrualSummary['currentPhase'],
      { label: string; range: string; description: string }
    >;
  };
  status: {
    loading: string;
    online: string;
    offline: string;
    compactOnline: string;
    compactOffline: string;
    offlineReady: string;
    localOnly: string;
    demoBadge: string;
  };
  welcomePage: {
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    startButton: string;
    explorePregnancy: string;
    exploreMenstrual: string;
    chooseLanguage: string;
    featureOfflineTitle: string;
    featureOfflineDesc: string;
    featurePrivateTitle: string;
    featurePrivateDesc: string;
    featureBilingualTitle: string;
    featureBilingualDesc: string;
  };
  dashboard: {
    greeting: string;
    subtitle: string;
    pregnancyCardTitle: string;
    menstrualCardTitle: string;
    upcomingReminders: string;
    healthSummary: string;
    quickActions: string;
    openModule: string;
    weekLabel: string;
    trimesterLabel: string;
    cycleDayLabel: string;
    nextEstimated: string;
    hydrationLabel: string;
    savedRecordsLabel: string;
    activeModeLabel: string;
    snapshotSubtitle: string;
    glassesToday: string;
    storedInIndexedDb: string;
    configurableInSettings: string;
    reminderMarkComplete: string;
    quickActionsSubtitle: string;
    logWater: string;
    current: string;
    glasses: string;
    addSampleNote: string;
    openHealthRecords: string;
    updateCycleLog: string;
    cycleDayValue: string;
  };
  pregnancyTracker: {
    loading: string;
    profileCreated: string;
    profileUpdated: string;
    greeting: string;
    week: string;
    weekShort: string;
    dayShort: string;
    trimester: string;
    trimesterOf: string;
    datingMethod: string;
    datingMethodClinician: string;
    datingMethodLmp: string;
    gestationalAge: string;
    clinicianEdd: string;
    lmp: string;
    weeks: string;
    days: string;
    updatedFor: string;
    currentTrimester: string;
    trimesterRanges: {
      first: string;
      second: string;
      third: string;
    };
    estimatedDueDate: string;
    clinicianProvided: string;
    lmpEstimate: string;
    lmp280Reference: string;
    daysPastDue: string;
    daysRemaining: string;
    daysPastDueDate: string;
    daysLeft: string;
    source: string;
    estimatedDays: string;
    timelinePercentage: string;
    editProfile: string;
    continueCheckIn: string;
    symptomHistory: string;
    savedProfile: string;
    dueDateSource: string;
    clinicianProvidedDate: string;
    lmp280Estimate: string;
    edit: string;
    fullName: string;
    dateOfBirth: string;
    lastMenstrualPeriod: string;
    bloodGroup: string;
    notSpecified: string;
    emergencyContact: string;
    lmpVsClinician: string;
    clinician: string;
    noClinicianDate: string;
    notes: string;
    informationalDisclaimer: string;
    hydrationTitle: string;
    savedLocallyIndexedDb: string;
    glasses: string;
    hydrationInstruction: string;
    moodTitle: string;
    privateReflection: string;
    moodLabel: string;
    moodPlaceholder: string;
    savedLocally: string;
    saveNote: string;
    feelingCalmToday: string;
  };
  pregnancyProfile: {
    createWelcome: string;
    editWelcome: string;
    createTitle: string;
    editTitle: string;
    intro: string;
    createDetailsTitle: string;
    editDetailsTitle: string;
    detailsSubtitle: string;
    fillDemo: string;
    validationSummary: string;
    fullName: string;
    fullNamePlaceholder: string;
    dateOfBirth: string;
    lmp: string;
    lmpHelp: string;
    bloodGroup: string;
    optional: string;
    bloodGroupUnknown: string;
    clinicianDueDate: string;
    clinicianHelp: string;
    emergencyName: string;
    emergencyNamePlaceholder: string;
    emergencyPhone: string;
    emergencyPhonePlaceholder: string;
    additionalNotes: string;
    additionalNotesPlaceholder: string;
    demoNote: string;
    previewTitle: string;
    previewDatingMethod: string;
    estimatedGestationalAge: string;
    weeksDays: string;
    estimatedTrimester: string;
    trimesterValue: string;
    dueDateClinician: string;
    dueDateLmp: string;
    disclaimer: string;
    cancel: string;
    saveCta: string;
    updateCta: string;
    validation: {
      fullNameRequired: string;
      fullNameMin: string;
      dobRequired: string;
      dobInvalid: string;
      dobFuture: string;
      lmpRequired: string;
      lmpInvalid: string;
      lmpFuture: string;
      lmpAfterDob: string;
      bloodGroupInvalid: string;
      phoneInvalid: string;
      dueDateInvalid: string;
      dueDateAfterLmp: string;
    };
  };
  weeklyInfo: {
    subtitle: string;
    statusCurrent: string;
    statusCompleted: string;
    statusUpcoming: string;
    placeholderBadge: string;
    educationalOverview: string;
    bodyChanges: string;
    pregnancyInfo: string;
    questionsTitle: string;
    disclaimer: string;
  };
  assistant: {
    title: string;
    shortTitle: string;
    subtitle: string;
    subtitleShort: string;
    onDeviceBadge: string;
    infoNotice: string;
    guideName: string;
    welcome: string;
    fallback: string;
    topics: {
      offlineHow: { label: string; response: string };
      hydration: { label: string; response: string };
      cyclePhases: { label: string; response: string };
      clinicPrep: { label: string; response: string };
    };
  };
  trimesterOverview: {
    title: string;
    subtitle: string;
    currentBadge: string;
    milestoneNote: string;
    cards: {
      first: { title: string; weeks: string; summary: string };
      second: { title: string; weeks: string; summary: string };
      third: { title: string; weeks: string; summary: string };
    };
  };
  pregnancyTimeline: {
    title: string;
    subtitle: string;
    currentWeekCta: string;
    completed: string;
    current: string;
    upcoming: string;
    filterAll: string;
    filterT1: string;
    filterT2: string;
    filterT3: string;
    weekShort: string;
    now: string;
    soon: string;
    weekAria: string;
  };
  pregnancyOverview: {
    daysLeft: string;
    daysLeftPastDue: string;
    weeksDays: string;
    dueDateClinician: string;
    dueDateLmp: string;
    timelineProgress: string;
    glasses: string;
    setUpProfile: string;
  };
  disclaimer: {
    title: string;
    body: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageTitle: string;
    languageDesc: string;
    modeTitle: string;
    modeDesc: string;
    offlineTitle: string;
    resetDemo: string;
    resetDone: string;
    modePregnancyHint: string;
    modeMenstrualHint: string;
    offlineDiagnosticsSubtitle: string;
    connectivity: string;
    localDatabase: string;
    serviceWorker: string;
    serviceWorkerCached: string;
    serviceWorkerSupported: string;
    serviceWorkerOffline: string;
    serviceWorkerUnsupported: string;
    storageNoteTitle: string;
    storageEncryptedNote: string;
    storagePlaintextNote: string;
  };
  weeklyCheckIn: {
    pageTitle: string;
    editTitle: string;
    pageSubtitle: string;
    historyTitle: string;
    historySubtitle: string;
    loadingHistory: string;
    latestCardTitle: string;
    latestCardSubtitle: string;
    noProfileTitle: string;
    noProfileBody: string;
    createProfileCta: string;
    emptyHistoryTitle: string;
    emptyHistoryBody: string;
    logFirstCta: string;
    logNewCta: string;
    viewHistoryCta: string;
    backToPregnancyCta: string;
    checkInDateLabel: string;
    pregnancyWeekLabel: string;
    weekUnit: string;
    moodLabel: string;
    energyLabel: string;
    sleepLabel: string;
    symptomsLabel: string;
    symptomsHint: string;
    symptomDescriptionLabel: string;
    symptomDescriptionPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveCta: string;
    updateCta: string;
    cancelCta: string;
    editCta: string;
    deleteCta: string;
    confirmDeleteTitle: string;
    confirmDeleteCta: string;
    savedSuccess: string;
    updatedSuccess: string;
    deletedSuccess: string;
    lastCheckInDateLabel: string;
    recordedWeekLabel: string;
    disclaimer: string;
    validationSummary: string;
    errors: {
      invalidDate: string;
      futureDate: string;
      moodRequired: string;
      energyRequired: string;
      sleepRequired: string;
      symptomsRequired: string;
      duplicateDate: string;
    };
    moods: Record<CheckInMood, string>;
    energyLevels: Record<CheckInEnergyLevel, string>;
    sleepQualities: Record<CheckInSleepQuality, string>;
    symptoms: Record<CheckInSymptom, string>;
  };
  symptomTrends: {
    pageTitle: string;
    pageSubtitle: string;
    linkLabel: string;
    filters: {
      all: string;
      w4: string;
      w8: string;
      w12: string;
    };
    includedCountLabel: string;
    safetyTitle: string;
    safetyBody: string;
    emptyTitle: string;
    emptyBody: string;
    emptyHowTo: string;
    filteredEmptyTitle: string;
    filteredEmptyBody: string;
    showAllCta: string;
    insufficientTitle: string;
    insufficientBody: string;
    symptomFreqTitle: string;
    symptomFreqSubtitle: string;
    mostFrequentLabel: string;
    noSymptomsRecorded: string;
    moodTrendsTitle: string;
    moodTrendsSubtitle: string;
    moodTimelineLabel: string;
    energyTrendsTitle: string;
    energyTrendsSubtitle: string;
    energyTimelineLabel: string;
    sleepHistoryTitle: string;
    sleepHistorySubtitle: string;
    sleepTimelineLabel: string;
    checkInsUnit: string;
  };
  medicines: {
    pageTitle: string;
    pageSubtitle: string;
    addTitle: string;
    editTitle: string;
    addCta: string;
    saveCta: string;
    updateCta: string;
    cancelCta: string;
    editCta: string;
    discontinueCta: string;
    confirmDiscontinueTitle: string;
    confirmDiscontinueBody: string;
    confirmDiscontinueCta: string;
    safetyTitle: string;
    safetyBody: string;
    userRecordedBadge: string;
    notificationTitle: string;
    notificationLimitation: string;
    notificationEnableCta: string;
    notificationGranted: string;
    notificationDenied: string;
    notificationUnsupported: string;
    notificationDefault: string;
    upcomingTitle: string;
    upcomingSubtitle: string;
    upcomingEmpty: string;
    dashboardCardTitle: string;
    dashboardCardSubtitle: string;
    openMedicinesCta: string;
    activeTab: string;
    discontinuedTab: string;
    activeEmpty: string;
    discontinuedEmpty: string;
    doseHistoryTitle: string;
    doseHistorySubtitle: string;
    doseHistoryEmpty: string;
    nameLabel: string;
    namePlaceholder: string;
    dosageLabel: string;
    dosagePlaceholder: string;
    frequencyLabel: string;
    reminderTimesLabel: string;
    addTimeCta: string;
    removeTimeAria: string;
    startDateLabel: string;
    endDateLabel: string;
    clinicianLabel: string;
    clinicianPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    statusActive: string;
    statusDiscontinued: string;
    dueUnloggedBadge: string;
    upcomingBadge: string;
    todayLabel: string;
    tomorrowLabel: string;
    recordedAtLabel: string;
    logPrnDoseCta: string;
    validationSummary: string;
    errors: {
      nameRequired: string;
      dosageRequired: string;
      frequencyRequired: string;
      reminderTimeRequired: string;
      reminderTimeInvalid: string;
      startDateInvalid: string;
      endDateInvalid: string;
      endDateBeforeStart: string;
      duplicateActiveMedicine: string;
    };
    frequencies: Record<MedicineFrequency, string>;
    doseActions: Record<DoseActionStatus, string>;
  };
  appointments: {
    pageTitle: string;
    pageSubtitle: string;
    addTitle: string;
    editTitle: string;
    addCta: string;
    saveCta: string;
    updateCta: string;
    cancelCta: string;
    editCta: string;
    markCompletedCta: string;
    cancelAppointmentCta: string;
    confirmCancelTitle: string;
    confirmCancelBody: string;
    confirmCancelCta: string;
    safetyTitle: string;
    safetyBody: string;
    userEnteredBadge: string;
    upcomingTitle: string;
    upcomingSubtitle: string;
    upcomingEmpty: string;
    pastTitle: string;
    pastSubtitle: string;
    pastEmpty: string;
    datePassedStillUpcoming: string;
    dashboardCardTitle: string;
    dashboardCardSubtitle: string;
    dashboardEmpty: string;
    openAppointmentsCta: string;
    reminderToday: string;
    reminderTomorrow: string;
    reminderInDays: string;
    reminderPastDue: string;
    titleLabel: string;
    titlePlaceholder: string;
    clinicianLabel: string;
    clinicianPlaceholder: string;
    clinicLabel: string;
    clinicPlaceholder: string;
    dateLabel: string;
    timeLabel: string;
    locationLabel: string;
    locationPlaceholder: string;
    typeLabel: string;
    contactLabel: string;
    contactPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    questionsTitle: string;
    questionsToggleCta: string;
    questionPlaceholder: string;
    addQuestionCta: string;
    saveQuestionCta: string;
    discussedBadge: string;
    unansweredBadge: string;
    markDiscussedCta: string;
    markUnansweredCta: string;
    unansweredPreservedLabel: string;
    questionsEmpty: string;
    consultationTitle: string;
    consultationToggleCta: string;
    consultationNotice: string;
    summaryLabel: string;
    summaryPlaceholder: string;
    observationsLabel: string;
    observationsPlaceholder: string;
    recommendationsLabel: string;
    recommendationsPlaceholder: string;
    followUpLabel: string;
    followUpPlaceholder: string;
    nextDateLabel: string;
    saveConsultationCta: string;
    consultationSaved: string;
    validationSummary: string;
    errors: {
      titleRequired: string;
      clinicianRequired: string;
      clinicRequired: string;
      dateInvalid: string;
      timeInvalid: string;
      locationRequired: string;
      typeInvalid: string;
      duplicateAppointment: string;
      nextDateInvalid: string;
      nextDateBeforeVisit: string;
      notesEmpty: string;
      questionRequired: string;
    };
    types: Record<AppointmentType, string>;
    statuses: Record<AppointmentStatus, string>;
  };
  healthReport: {
    pageTitle: string;
    pageSubtitle: string;
    navCta: string;
    backToPregnancyCta: string;
    reportDocumentTitle: string;
    generatedDateLabel: string;
    reportingPeriodLabel: string;
    allRecordsPeriod: string;
    customPeriodRange: string;
    refreshCta: string;
    printPdfCta: string;
    exportJsonCta: string;
    plainExportWarning: string;
    exportSuccess: string;
    printHint: string;
    localPrivacyNote: string;
    nonDiagnosticTitle: string;
    nonDiagnosticBody: string;
    userEnteredLabel: string;
    userEnteredPrescriptionBadge: string;
    userEnteredConsultationBadge: string;
    filterTitle: string;
    presets: {
      all: string;
      w4: string;
      w8: string;
      w12: string;
      custom: string;
    };
    fromDateLabel: string;
    toDateLabel: string;
    errors: {
      invalidCustomDates: string;
      customEndBeforeStart: string;
    };
    emptyAllTitle: string;
    emptyAllBody: string;
    sectionA: string;
    sectionB: string;
    sectionC: string;
    sectionD: string;
    sectionE: string;
    sectionF: string;
    sectionG: string;
    sectionH: string;
    profileUnavailable: string;
    fullNameLabel: string;
    dobLabel: string;
    bloodGroupLabel: string;
    emergencyContactLabel: string;
    lmpDateLabel: string;
    lmpEddLabel: string;
    clinicianEddLabel: string;
    activeDatingMethodLabel: string;
    datingMethodLmp: string;
    datingMethodClinician: string;
    notProvidedLabel: string;
    profileNotesLabel: string;
    gestationalAgeLabel: string;
    weeksDaysFormat: string;
    trimesterLabel: string;
    trimester1: string;
    trimester2: string;
    trimester3: string;
    activeEddLabel: string;
    daysRemainingLabel: string;
    daysPastDueLabel: string;
    calculationDisclaimer: string;
    checkInsEmpty: string;
    dateCol: string;
    weekCol: string;
    moodCol: string;
    energyCol: string;
    sleepCol: string;
    symptomsCol: string;
    notesCol: string;
    trendsEmpty: string;
    includedCheckInsLabel: string;
    symptomFreqHeading: string;
    moodDistHeading: string;
    energyDistHeading: string;
    sleepDistHeading: string;
    medicinesEmpty: string;
    medicineCol: string;
    dosageCol: string;
    frequencyCol: string;
    datesCol: string;
    statusCol: string;
    doseLogsEmpty: string;
    doseScheduledCol: string;
    doseSnapshotCol: string;
    doseActionCol: string;
    doseRecordedAtCol: string;
    appointmentsEmpty: string;
    upcomingAppointmentsHeading: string;
    pastAppointmentsHeading: string;
    clinicianClinicLabel: string;
    locationLabel: string;
    consultationNotesHeading: string;
    summaryFieldLabel: string;
    observationsFieldLabel: string;
    recommendationsFieldLabel: string;
    followUpFieldLabel: string;
    nextVisitFieldLabel: string;
    questionsEmpty: string;
    unansweredHeading: string;
    discussedHeading: string;
    questionAppointmentLabel: string;
  };
  storageErrors: {
    quotaExceeded: string;
    saveFailed: string;
    loadFailed: string;
    localFallbackActive: string;
    dismiss: string;
  };
  security: {
    sectionTitle: string;
    sectionSubtitle: string;
    encryptionStatusLabel: string;
    statusEncrypted: string;
    statusDisabled: string;
    statusMigrating: string;
    lockStatusLabel: string;
    statusLocked: string;
    statusUnlocked: string;
    statusNotApplicable: string;
    lastBackupLabel: string;
    neverBackedUp: string;
    autoLockLabel: string;
    autoLockOptions: {
      m1: string;
      m5: string;
      m10: string;
      m15: string;
      m30: string;
      never: string;
    };
    enableEncryptionCta: string;
    setupTitle: string;
    setupSubtitle: string;
    createPassphraseLabel: string;
    confirmPassphraseLabel: string;
    passphrasePlaceholder: string;
    passphraseHint: string;
    submitEnableCta: string;
    cancelCta: string;
    migratingStatus: string;
    migrationSuccess: string;
    migrationInterruptedTitle: string;
    migrationInterruptedBody: string;
    retryMigrationCta: string;
    unlockTitle: string;
    unlockSubtitle: string;
    unlockPassphraseLabel: string;
    unlockCta: string;
    unlockingStatus: string;
    lockNowCta: string;
    lockedSidebarName: string;
    lockedWelcomeNotice: string;
    privacyExplainTitle: string;
    privacyExplainBody: string;
    memoryCaveat: string;
    backupTitle: string;
    backupSubtitle: string;
    backupPassphraseLabel: string;
    backupPassphraseConfirmLabel: string;
    exportEncryptedCta: string;
    exportPlaintextJsonCta: string;
    exportPlaintextWarning: string;
    exportBackupSuccess: string;
    restoreTitle: string;
    restoreSubtitle: string;
    backupFileLabel: string;
    importPassphraseLabel: string;
    decryptPreviewCta: string;
    previewTitle: string;
    previewExportedAt: string;
    previewProfile: string;
    previewNone: string;
    previewCheckIns: string;
    previewMedicines: string;
    previewDoseLogs: string;
    previewAppointments: string;
    previewQuestions: string;
    previewRecords: string;
    replaceWarning: string;
    confirmReplaceLabel: string;
    confirmRestoreCta: string;
    cancelRestoreCta: string;
    restoreSuccess: string;
    clearAllTitle: string;
    clearAllDesc: string;
    clearAllDetails: string;
    clearAllCta: string;
    clearAllConfirmTitle: string;
    clearAllConfirmBody: string;
    clearAllConfirmCta: string;
    clearAllSuccess: string;
    clearAllFailed: string;
    errors: {
      passphraseMinLength: string;
      passphraseMismatch: string;
      wrongPassphrase: string;
      cryptoUnsupported: string;
      migrationFailed: string;
      backupPassphraseRequired: string;
      invalidBackupFile: string;
      wrongBackupPassphrase: string;
      confirmReplaceRequired: string;
      selectFileFirst: string;
    };
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    appName: 'SAHELI OFFLINE',
    tagline: 'Private Women’s Health Companion',
    nav: {
      welcome: 'Welcome',
      dashboard: 'Dashboard',
      pregnancy: 'Pregnancy',
      menstrual: 'Menstrual',
      medicines: 'Medicines',
      appointments: 'Visits',
      report: 'Report',
      records: 'Records',
      assistant: 'Assistant',
      settings: 'Settings',
    },
    accessibility: {
      desktopNavigation: 'Desktop navigation',
      mobileNavigation: 'Mobile bottom navigation',
      languageSelection: 'Language selection',
      languageSwitcher: 'Language switcher',
      editQuestion: 'Edit question text',
      sendMessage: 'Send message',
      assistantInput: 'Ask an informational question',
      assistantPlaceholder: 'Ask about offline mode, hydration, or cycle tracking...',
      previousWeek: 'Previous week',
      nextWeek: 'Next week',
      decreaseWater: 'Decrease water glasses',
      increaseWater: 'Increase water glasses',
      pregnancyTimelineProgress: 'Estimated pregnancy timeline percentage',
      timelineFilter: 'Filter timeline by trimester',
      pregnancyWeeks: 'Pregnancy weeks 1 to 40',
      dateRangeFilter: 'Date range filter',
    },
    healthRecords: {
      title: 'Local Health Records',
      subtitle: 'Sample wellness logs are stored offline in this browser. Use fictional notes only.',
      closeForm: 'Close form',
      addSampleNote: 'Add sample note',
      newNoteTitle: 'New offline wellness note',
      newNoteSubtitle: 'Saved locally on this device (demo storage).',
      entryTitle: 'Entry title',
      titlePlaceholder: 'e.g., Morning walk and rest note',
      category: 'Category',
      categoryAll: 'All',
      categoryCheckupNote: 'Checkup note',
      categoryPersonalLog: 'Personal log',
      categoryWellnessSummary: 'Wellness summary',
      categoryMeasurement: 'Measurement',
      localEntryTag: 'Local Entry',
      summaryLabel: 'Summary note',
      summaryWarning: 'Do not enter real patient identifiers.',
      summaryPlaceholder: 'Write a brief personal or sample wellness log…',
      cancel: 'Cancel',
      saveOffline: 'Save offline',
      searchPlaceholder: 'Search local records…',
      searchLabel: 'Search local records',
      emptyState: 'No matching local records found.',
    },
    menstrualTracker: {
      trackerTitle: 'Menstrual wellness tracker',
      cycleDay: 'Cycle day',
      phase: 'phase',
      lastCycleStart: 'Last cycle start (demo)',
      estimatedNextStart: 'Estimated next start',
      averageCycleLength: 'Average cycle length',
      days: 'days',
      period: 'period',
      calendarProgress: 'Cycle calendar progress',
      dayOf: 'Day {day} of {total}',
      flowTitle: 'Flow intensity log',
      flowSubtitle: 'Tap to update today’s local entry',
      flow: { None: 'None', Light: 'Light', Moderate: 'Moderate', Heavy: 'Heavy' },
      wellnessTitle: 'Personal wellness tags',
      wellnessSubtitle: 'Select notes for your offline log',
      wellnessTags: {
        mildFatigue: 'Mild fatigue',
        hydrationFocus: 'Hydration focus',
        lowerBackAche: 'Lower back ache',
        balancedEnergy: 'Balanced energy',
        restNeeded: 'Rest needed',
        lightCramps: 'Light cramps',
      },
      phaseReferenceTitle: 'Cycle phases reference',
      phaseReferenceSubtitle: 'Informational calendar guide (not a medical assessment)',
      phases: {
        Menstrual: { label: 'Menstrual', range: 'Days 1–5', description: 'Period days; focus on rest, comfort, and personal flow notes.' },
        Follicular: { label: 'Follicular', range: 'Days 6–13', description: 'Post-period phase leading up to mid-cycle.' },
        Ovulatory: { label: 'Ovulatory', range: 'Days 14–16', description: 'Mid-cycle window tracked for calendar awareness.' },
        Luteal: { label: 'Luteal', range: 'Days 17–28', description: 'Pre-menstrual phase; note mood, sleep, and energy patterns.' },
      },
    },
    status: {
      loading: 'Loading…',
      online: 'Online • Synced Locally',
      offline: 'Offline Mode • Working Locally',
      compactOnline: 'Online',
      compactOffline: 'Offline',
      offlineReady: 'Offline Ready',
      localOnly: 'Saved on this device',
      demoBadge: 'Fictional Demo Data',
    },
    welcomePage: {
      badge: 'Offline-First PWA • Phase 1',
      heroTitle: 'Caring support for pregnancy and cycle wellness — even without internet.',
      heroSubtitle:
        'SAHELI OFFLINE keeps your personal wellness notes, pregnancy milestones, and cycle calendar right on your device in English, Hindi, and Kannada.',
      startButton: 'Open Dashboard',
      explorePregnancy: 'Pregnancy Care',
      exploreMenstrual: 'Menstrual Health',
      chooseLanguage: 'Choose Preferred Language',
      featureOfflineTitle: 'Works Without Internet',
      featureOfflineDesc:
        'Cached via Service Worker so core pages open reliably even when connectivity drops.',
      featurePrivateTitle: 'Local Device Storage',
      featurePrivateDesc:
        'Demo logs and personal notes are stored locally in IndexedDB on your device.',
      featureBilingualTitle: 'Multilingual Interface',
      featureBilingualDesc:
        'Switch smoothly between English, Hindi, and Kannada anytime.',
    },
    dashboard: {
      greeting: 'Namaste, Asha',
      subtitle: 'Your personal offline wellness overview (Fictional Demo Profile)',
      pregnancyCardTitle: 'Pregnancy Mode',
      menstrualCardTitle: 'Menstrual Health',
      upcomingReminders: 'Upcoming Reminders',
      healthSummary: 'Health Summary',
      quickActions: 'Quick Actions',
      openModule: 'Open Tracker',
      weekLabel: 'Week',
      trimesterLabel: 'Trimester',
      cycleDayLabel: 'Cycle Day',
      nextEstimated: 'Est. Next Cycle',
      hydrationLabel: 'Daily Hydration',
      savedRecordsLabel: 'Local Records',
      activeModeLabel: 'Primary Focus',
      snapshotSubtitle: 'Local device snapshot (demo)',
      glassesToday: 'glasses today',
      storedInIndexedDb: 'Stored in IndexedDB',
      configurableInSettings: 'Configurable in Settings',
      reminderMarkComplete: 'Tap a reminder to mark it complete',
      quickActionsSubtitle: 'Fast offline shortcuts',
      logWater: 'Log +1 glass of water',
      current: 'Now',
      glasses: 'glasses',
      addSampleNote: 'Add sample note',
      openHealthRecords: 'Open health records',
      updateCycleLog: 'Update cycle log',
      cycleDayValue: 'Day',
    },
    pregnancyTracker: {
      loading: 'Loading your local pregnancy profile...',
      profileCreated:
        'Pregnancy profile created and saved locally in IndexedDB.',
      profileUpdated:
        'Pregnancy profile updated locally in IndexedDB.',
      greeting: 'Namaste',
      week: 'Week',
      weekShort: 'w',
      dayShort: 'd',
      trimester: 'Trimester',
      trimesterOf: 'of 3',
      datingMethod: 'Dating method',
      datingMethodClinician: 'Clinician-provided due date',
      datingMethodLmp: 'LMP estimate (+280 days)',
      gestationalAge: 'Gestational Age',
      clinicianEdd: 'Clinician EDD',
      lmp: 'LMP',
      weeks: 'weeks',
      days: 'days',
      updatedFor: 'Updated for',
      currentTrimester: 'Current Trimester',
      trimesterRanges: {
        first: 'Weeks 1–13',
        second: 'Weeks 14–27',
        third: 'Weeks 28–40',
      },
      estimatedDueDate: 'Estimated Due Date',
      clinicianProvided: 'Clinician-Provided',
      lmpEstimate: 'LMP Estimate',
      lmp280Reference: 'LMP (+280d) reference',
      daysPastDue: 'Days Past Estimated Due Date',
      daysRemaining: 'Estimated Days Remaining',
      daysPastDueDate: 'days past due date',
      daysLeft: 'days left',
      source: 'Source',
      estimatedDays: 'estimated days',
      timelinePercentage:
        'Estimated Timeline Percentage (Elapsed Days / 280)',
      editProfile: 'Edit Pregnancy Profile',
      continueCheckIn: 'Continue to Weekly Check-In',
      symptomHistory: 'Symptom History & Trends',
      savedProfile: 'Saved Pregnancy Profile',
      dueDateSource: 'Source of active due date',
      clinicianProvidedDate: 'Clinician-provided date',
      lmp280Estimate: 'LMP + 280 days estimate',
      edit: 'Edit',
      fullName: 'Full Name',
      dateOfBirth: 'Date of Birth',
      lastMenstrualPeriod: 'Last Menstrual Period (LMP)',
      bloodGroup: 'Blood Group',
      notSpecified: 'Not specified',
      emergencyContact: 'Emergency Contact',
      lmpVsClinician: 'LMP Estimate vs Clinician Date',
      clinician: 'Clinician',
      noClinicianDate: 'No clinician date entered',
      notes: 'Notes',
      informationalDisclaimer:
        'All week, trimester, and due date calculations shown here are informational estimates (not clinical confirmation or medical diagnosis).',
      hydrationTitle: 'Daily Hydration Log',
      savedLocallyIndexedDb: 'Saved locally in IndexedDB',
      glasses: 'glasses',
      hydrationInstruction:
        'Tap + or − to update today’s hydration count offline.',
      moodTitle: 'Personal Mood & Comfort Note',
      privateReflection: 'Private reflection stored on this device',
      moodLabel: 'Personal mood note',
      moodPlaceholder: 'How are you feeling today?',
      savedLocally: 'Saved locally on device.',
      saveNote: 'Save Note',
      feelingCalmToday: 'Feeling calm today',
    },
    pregnancyProfile: {
      createWelcome: 'Welcome to Pregnancy Mode',
      editWelcome: 'Edit Pregnancy Profile',
      createTitle: 'Create Your Pregnancy Profile',
      editTitle: 'Update Your Pregnancy Profile',
      intro:
        'Enter your details below to calculate an LMP-based gestational week, trimester, and estimated due date locally on your device. Please use fictional demo information only.',
      createDetailsTitle: 'Pregnancy Profile Details',
      editDetailsTitle: 'Update Saved Profile Details',
      detailsSubtitle:
        'Fields marked with * are required. Everything stays offline in IndexedDB.',
      fillDemo: 'Fill Demo Data',
      validationSummary: 'Please fix the highlighted fields below:',
      fullName: 'Full Name',
      fullNamePlaceholder: 'e.g., Asha Devi (Demo)',
      dateOfBirth: 'Date of Birth',
      lmp: 'Last Menstrual Period (LMP)',
      lmpHelp:
        'First day of your last menstrual period (used to estimate +280 days).',
      bloodGroup: 'Blood Group',
      optional: '(Optional)',
      bloodGroupUnknown: 'Prefer not to specify / Unknown',
      clinicianDueDate: 'Clinician-Provided Due Date',
      clinicianHelp:
        'Stored separately from your LMP estimate if provided by your clinic.',
      emergencyName: 'Emergency Contact Name',
      emergencyNamePlaceholder: 'e.g., Family member or friend',
      emergencyPhone: 'Emergency Contact Phone',
      emergencyPhonePlaceholder: 'e.g., +91 9876543210',
      additionalNotes: 'Additional Pregnancy Notes',
      additionalNotesPlaceholder:
        'Personal questions for your next visit or comfort notes...',
      demoNote: 'Fictional demo profile for offline exploration.',
      previewTitle:
        'Informational Estimate Preview (Not Medical Confirmation)',
      previewDatingMethod: 'Dating method',
      estimatedGestationalAge: 'Estimated Gestational Age',
      weeksDays: '{weeks} weeks, {days} days',
      estimatedTrimester: 'Estimated Trimester',
      trimesterValue: 'Trimester {trimester}',
      dueDateClinician: 'Due Date (Clinician Entry)',
      dueDateLmp: 'Est. Due Date (LMP + 280d)',
      disclaimer:
        'Calculations from LMP (+280 days) are informational estimates only and do not replace clinical dating or professional medical guidance.',
      cancel: 'Cancel',
      saveCta: 'Save Pregnancy Profile',
      updateCta: 'Update Pregnancy Profile',
      validation: {
        fullNameRequired: 'Full name is required.',
        fullNameMin:
          'Please enter at least 2 characters for the name.',
        dobRequired: 'Date of birth is required.',
        dobInvalid: 'Please enter a valid date of birth.',
        dobFuture: 'Date of birth cannot be in the future.',
        lmpRequired: 'Last menstrual period (LMP) date is required.',
        lmpInvalid: 'Please enter a valid LMP date.',
        lmpFuture: 'LMP date cannot be in the future.',
        lmpAfterDob:
          'LMP date must be after the date of birth.',
        bloodGroupInvalid: 'Please select a valid blood group.',
        phoneInvalid:
          'Please enter a valid phone number (10 to 15 digits, e.g., +91 9876543210).',
        dueDateInvalid: 'Please enter a valid due date.',
        dueDateAfterLmp:
          'Clinician-provided due date must be after the LMP date.',
      },
    },
    weeklyInfo: {
      subtitle: 'Trimester {trimester} • {status}',
      statusCurrent: 'Current Week',
      statusCompleted: 'Completed Week',
      statusUpcoming: 'Upcoming Week',
      placeholderBadge: 'Placeholder Content',
      educationalOverview: 'Educational Overview',
      bodyChanges: 'General Body Changes',
      pregnancyInfo: 'General Pregnancy Information',
      questionsTitle:
        'Questions to Discuss With a Healthcare Professional',
      disclaimer:
        'Fictional placeholder educational notes for general reference only. Not a medical diagnosis, prescription, or clinical confirmation.',
    },
    assistant: {
      title: 'Offline Wellness Assistant',
      shortTitle: 'Offline Assistant',
      subtitle: 'Local Phase 1 informational helper • No external AI API',
      subtitleShort: 'General wellness info',
      onDeviceBadge: '100% On-Device',
      infoNotice:
        'General informational responses only. Does not generate medical diagnoses, suggest medicines, or replace qualified clinical care.',
      guideName: 'Saheli Local Guide',
      welcome:
        'Namaste! I am your offline wellness companion preview. Ask a general question about using SAHELI OFFLINE, tracking hydration, or organizing cycle and check-in notes. (No external AI API is connected; I do not provide medical diagnoses or medicine advice.)',
      fallback:
        'I am running locally in Phase 1 offline mode without external AI APIs. I cannot diagnose symptoms or recommend medicines. You can ask about offline storage, hydration tracking, cycle calendar phases, or preparing questions for a qualified healthcare professional.',
      topics: {
        offlineHow: {
          label: 'How does Saheli work offline?',
          response:
            'SAHELI OFFLINE caches its app pages using a Service Worker and saves your demo profile, hydration logs, cycle entries, and wellness notes locally in IndexedDB. Once loaded, core pages remain accessible without internet connectivity.',
        },
        hydration: {
          label: 'General daily hydration habits',
          response:
            'Keeping a regular water bottle nearby and logging glasses throughout the day helps track daily hydration habits. For personal fluid intake targets—especially during pregnancy—please check with your local healthcare provider.',
        },
        cyclePhases: {
          label: 'Understanding menstrual cycle phases',
          response:
            'A typical menstrual calendar is often described across four phases: Menstrual (days of bleeding), Follicular (between period and mid-cycle), Ovulatory (mid-cycle window), and Luteal (pre-menstrual days). Tracking dates locally helps you notice your own patterns.',
        },
        clinicPrep: {
          label: 'Preparing questions for a clinic visit',
          response:
            'Before a routine check-in, it can help to write down your last cycle date or current pregnancy week, any comfort notes you recorded, and 2–3 questions you want to discuss with a qualified healthcare professional.',
        },
      },
    },
    trimesterOverview: {
      title: 'Trimester Overview',
      subtitle: 'Current trimester highlighted using: {method}',
      currentBadge: 'Current',
      milestoneNote: 'Current Milestone Note',
      cards: {
        first: {
          title: 'First Trimester',
          weeks: 'Weeks 1–13',
          summary:
            'Before 14 completed weeks. Focuses on establishing LMP-based estimates, routine antenatal registration, and daily rest.',
        },
        second: {
          title: 'Second Trimester',
          weeks: 'Weeks 14–27',
          summary:
            'From 14 weeks up to before 28 weeks. Focuses on steady hydration habits, posture comfort, and scheduled clinic visits.',
        },
        third: {
          title: 'Third Trimester',
          weeks: 'Weeks 28–40',
          summary:
            '28 completed weeks onwards. Focuses on regular check-in planning, emergency contact readiness, and comfort breaks.',
        },
      },
    },
    pregnancyTimeline: {
      title: 'Pregnancy Timeline (Weeks 1–40)',
      subtitle:
        'Currently at Week {week} • Tap any week to view placeholder notes',
      currentWeekCta: 'Current Week ({week})',
      completed: 'Completed',
      current: 'Current Week',
      upcoming: 'Upcoming',
      filterAll: 'All (1–40)',
      filterT1: 'T1 (1–13)',
      filterT2: 'T2 (14–27)',
      filterT3: 'T3 (28–40)',
      weekShort: 'W{week}',
      now: 'Now',
      soon: 'Soon',
      weekAria: 'Week {week}, {status}',
    },
    pregnancyOverview: {
      daysLeft: '{days} days left',
      daysLeftPastDue: '0 days left ({days}d past due)',
      weeksDays: 'w {days}d / 40w',
      dueDateClinician: 'Due Date (Clinician)',
      dueDateLmp: 'Est. Due Date (LMP)',
      timelineProgress: 'Estimated Timeline Progress',
      glasses: 'glasses',
      setUpProfile: 'Set Up Profile',
    },
    disclaimer: {
      title: 'Informational Demo Notice',
      body: 'This Phase 1 preview uses clearly labelled fictional demo data. It does not provide medical diagnoses, prescriptions, or doctor-approved medical advice. Always consult a qualified healthcare professional for medical guidance.',
    },
    settings: {
      title: 'App Settings',
      subtitle: 'Manage language, focus mode, offline status, and demo storage.',
      languageTitle: 'App Language',
      languageDesc: 'Select your preferred interface language.',
      modeTitle: 'Primary Wellness Focus',
      modeDesc: 'Choose which tracker is highlighted first on your dashboard.',
      offlineTitle: 'Offline & Storage Status',
      resetDemo: 'Reset Fictional Demo Data',
      resetDone: 'Demo data restored locally.',
      modePregnancyHint: 'Highlight the pregnancy tracker on your dashboard.',
      modeMenstrualHint: 'Highlight the menstrual tracker on your dashboard.',
      offlineDiagnosticsSubtitle: 'PWA service worker and local storage diagnostics.',
      connectivity: 'Connectivity',
      localDatabase: 'Local database',
      serviceWorker: 'Service worker',
      serviceWorkerCached: 'Cached and ready',
      serviceWorkerSupported: 'Supported (build to cache)',
      serviceWorkerOffline: 'Offline',
      serviceWorkerUnsupported: 'Not supported',
      storageNoteTitle: 'Storage note:',
      storageEncryptedNote:
        'AES-GCM-256 encryption protects saved health records in IndexedDB or the localStorage fallback. Record identifiers, timestamps, and lock settings remain readable so the app can work offline.',
      storagePlaintextNote:
        'Encryption is off. Records are stored without encryption in browser storage. Enable passphrase encryption before entering sensitive information.',
    },
    weeklyCheckIn: {
      pageTitle: 'Weekly Pregnancy Check-In',
      editTitle: 'Edit Weekly Check-In',
      pageSubtitle:
        'Log your personal mood, energy, sleep, and daily notes locally on your device.',
      historyTitle: 'Weekly Check-In History',
      historySubtitle: 'Chronological offline log (newest entry first).',
      loadingHistory: 'Loading weekly check-ins...',
      latestCardTitle: 'Latest Weekly Check-In',
      latestCardSubtitle: 'Saved locally in IndexedDB',
      noProfileTitle: 'Pregnancy Profile Needed First',
      noProfileBody:
        'Please create your pregnancy profile first so weekly check-ins can record your estimated pregnancy week.',
      createProfileCta: 'Create Pregnancy Profile',
      emptyHistoryTitle: 'No Weekly Check-Ins Yet',
      emptyHistoryBody:
        'Start logging your weekly mood, energy, sleep quality, and personal comfort notes offline.',
      logFirstCta: 'Log First Check-In',
      logNewCta: 'Log New Check-In',
      viewHistoryCta: 'View Check-In History',
      backToPregnancyCta: 'Back to Pregnancy Dashboard',
      checkInDateLabel: 'Check-in Date',
      pregnancyWeekLabel: 'Calculated Pregnancy Week',
      weekUnit: 'Week',
      moodLabel: 'Mood',
      energyLabel: 'Energy Level',
      sleepLabel: 'Sleep Quality',
      symptomsLabel: 'Symptoms',
      symptomsHint:
        'Select all that apply, or choose None to clear other selections.',
      symptomDescriptionLabel: 'Symptom Details (Optional)',
      symptomDescriptionPlaceholder:
        'Describe timing or comfort notes in your own words...',
      notesLabel: 'Personal Notes (Optional)',
      notesPlaceholder:
        'Questions for your next check-in or personal reminders...',
      saveCta: 'Save Weekly Check-In',
      updateCta: 'Update Weekly Check-In',
      cancelCta: 'Cancel',
      editCta: 'Edit',
      deleteCta: 'Delete',
      confirmDeleteTitle: 'Delete this check-in entry?',
      confirmDeleteCta: 'Confirm Delete',
      savedSuccess: 'Weekly check-in saved locally.',
      updatedSuccess: 'Weekly check-in updated locally.',
      deletedSuccess: 'Weekly check-in deleted.',
      lastCheckInDateLabel: 'Last Check-In Date',
      recordedWeekLabel: 'Recorded Week',
      disclaimer:
        'Personal wellness tracking tool only — does not provide medical diagnosis, clinical interpretation, or medicine recommendations.',
      validationSummary: 'Please fix the highlighted fields:',
      errors: {
        invalidDate: 'Please enter a valid check-in date.',
        futureDate: 'Check-in date cannot be in the future.',
        moodRequired: 'Please select how you are feeling (mood).',
        energyRequired: 'Please select your energy level.',
        sleepRequired: 'Please select your sleep quality.',
        symptomsRequired: 'Please select at least one symptom or choose None.',
        duplicateDate:
          'A check-in already exists for this date. Edit the existing entry in your history instead.',
      },
      moods: {
        happy: 'Happy',
        calm: 'Calm',
        anxious: 'Anxious',
        sad: 'Sad',
        irritated: 'Irritated',
        other: 'Other',
      },
      energyLevels: {
        very_low: 'Very low',
        low: 'Low',
        moderate: 'Moderate',
        high: 'High',
      },
      sleepQualities: {
        poor: 'Poor',
        fair: 'Fair',
        good: 'Good',
        very_good: 'Very good',
      },
      symptoms: {
        nausea: 'Nausea',
        fatigue: 'Fatigue',
        headache: 'Headache',
        back_discomfort: 'Back discomfort',
        heartburn: 'Heartburn',
        swelling: 'Swelling',
        other: 'Other',
        none: 'None',
      },
    },
    symptomTrends: {
      pageTitle: 'Symptom History & Trends',
      pageSubtitle:
        'Personal overview of your saved weekly check-ins stored locally on your device.',
      linkLabel: 'Symptom History & Trends',
      filters: {
        all: 'All records',
        w4: 'Last 4 weeks',
        w8: 'Last 8 weeks',
        w12: 'Last 12 weeks',
      },
      includedCountLabel: 'Check-ins included',
      safetyTitle: 'Personal History Visualization Only',
      safetyBody:
        'Recorded patterns are personal self-logs and are not medical conclusions, diagnoses, pregnancy outcome predictions, or medicine recommendations. Please discuss any questions with a qualified healthcare professional.',
      emptyTitle: 'No Weekly Check-Ins Recorded Yet',
      emptyBody:
        'Trends appear here once you save weekly check-ins from your actual personal logs.',
      emptyHowTo:
        'Tap "Log First Check-In" below, choose your check-in date, mood, energy level, sleep quality, and symptoms, then save locally.',
      filteredEmptyTitle: 'No Check-Ins in Selected Time Range',
      filteredEmptyBody:
        'No saved check-ins match this filter window. Try selecting a wider date range.',
      showAllCta: 'Show All Records',
      insufficientTitle: 'Insufficient Records for Multi-Date Trends',
      insufficientBody:
        'Only 1 check-in is available in this range. Below is your recorded data—log at least 2 check-ins on different dates to view changes over time.',
      symptomFreqTitle: 'Symptom Frequency',
      symptomFreqSubtitle:
        'Counts and percentage of included check-ins ("None" is excluded)',
      mostFrequentLabel: 'Most Frequently Recorded',
      noSymptomsRecorded:
        'No symptoms recorded in the included check-ins ("None" selected).',
      moodTrendsTitle: 'Mood Distribution & Changes',
      moodTrendsSubtitle:
        'Self-reported mood counts and changes across check-in dates',
      moodTimelineLabel: 'Mood across check-in dates',
      energyTrendsTitle: 'Energy Level Trends',
      energyTrendsSubtitle:
        'Self-reported energy distribution and changes over time',
      energyTimelineLabel: 'Energy across check-in dates',
      sleepHistoryTitle: 'Sleep Quality History',
      sleepHistorySubtitle:
        'Sleep quality distribution and chronological log',
      sleepTimelineLabel: 'Chronological sleep log',
      checkInsUnit: 'check-ins',
    },
    medicines: {
      pageTitle: 'Prescribed Medicine Tracker',
      pageSubtitle:
        'Record medicines exactly as written on an existing healthcare professional’s prescription.',
      addTitle: 'Add Prescribed Medicine',
      editTitle: 'Edit Medicine Entry',
      addCta: 'Add Medicine',
      saveCta: 'Save Medicine Entry',
      updateCta: 'Update Medicine Entry',
      cancelCta: 'Cancel',
      editCta: 'Edit',
      discontinueCta: 'Discontinue',
      confirmDiscontinueTitle: 'Discontinue this medicine?',
      confirmDiscontinueBody:
        'This marks the medicine as discontinued while preserving the entry and all past dose logs.',
      confirmDiscontinueCta: 'Confirm Discontinue',
      safetyTitle: 'User-Recorded Prescription Information Only',
      safetyBody:
        'Saheli never prescribes medicines, suggests dosages, or calculates doses. Enter details strictly from an existing prescription provided by your healthcare professional. Doses are never marked taken automatically.',
      userRecordedBadge: 'User-Recorded Prescription',
      notificationTitle: 'Offline Reminders & Browser Notifications',
      notificationLimitation:
        'Reminders are stored offline on this device. Browser notifications only work while the browser supports them and the app/browser remains active—delivery is NOT guaranteed when the app or device is closed.',
      notificationEnableCta: 'Enable In-Browser Alerts',
      notificationGranted: 'In-browser alerts enabled (while app is open)',
      notificationDenied:
        'Browser notifications blocked in browser settings; in-app schedule still works offline.',
      notificationUnsupported:
        'Browser Notification API unavailable here; in-app reminder list works offline.',
      notificationDefault: 'In-browser alerts not yet enabled.',
      upcomingTitle: 'Upcoming & Due Medicine Reminders',
      upcomingSubtitle:
        'Scheduled times from your saved prescriptions (today & tomorrow)',
      upcomingEmpty:
        'No scheduled reminders for today or tomorrow yet. Add a prescribed medicine with reminder times to track doses.',
      dashboardCardTitle: 'Prescribed Medicine Reminders',
      dashboardCardSubtitle: 'User-recorded schedule (offline)',
      openMedicinesCta: 'Manage Medicines',
      activeTab: 'Active',
      discontinuedTab: 'Discontinued',
      activeEmpty: 'No active prescribed medicines recorded.',
      discontinuedEmpty: 'No discontinued medicines.',
      doseHistoryTitle: 'Chronological Dose History',
      doseHistorySubtitle:
        'Preserved audit trail of taken, skipped, and missed doses',
      doseHistoryEmpty: 'No dose actions recorded yet.',
      nameLabel: 'Medicine Name (from prescription)',
      namePlaceholder: 'Enter exact name from your prescription',
      dosageLabel: 'Dosage Instructions (exactly as prescribed)',
      dosagePlaceholder: 'Enter exact dosage text from prescription',
      frequencyLabel: 'Prescribed Frequency',
      reminderTimesLabel: 'Daily Reminder Times',
      addTimeCta: 'Add Time',
      removeTimeAria: 'Remove reminder time',
      startDateLabel: 'Start Date',
      endDateLabel: 'End Date (Optional)',
      clinicianLabel: 'Prescribing Healthcare Professional (Optional)',
      clinicianPlaceholder: 'e.g., Clinic or clinician name',
      notesLabel: 'Prescription Notes (Optional)',
      notesPlaceholder: 'Additional instructions from your prescription...',
      statusActive: 'Active',
      statusDiscontinued: 'Discontinued',
      dueUnloggedBadge: 'Due • Not logged',
      upcomingBadge: 'Upcoming',
      todayLabel: 'Today',
      tomorrowLabel: 'Tomorrow',
      recordedAtLabel: 'Recorded at',
      logPrnDoseCta: 'Log As-Needed Dose',
      validationSummary: 'Please fix the following before saving:',
      errors: {
        nameRequired: 'Medicine name from your prescription is required.',
        dosageRequired:
          'Dosage instructions (as written on your prescription) are required.',
        frequencyRequired: 'Please select a prescribed frequency.',
        reminderTimeRequired:
          'Please add at least one reminder time for a scheduled medicine.',
        reminderTimeInvalid:
          'Reminder times must use valid 24-hour HH:MM format.',
        startDateInvalid: 'Please enter a valid start date.',
        endDateInvalid: 'Please enter a valid end date.',
        endDateBeforeStart: 'End date cannot be earlier than the start date.',
        duplicateActiveMedicine:
          'An active medicine entry with the same name, dosage, and start date already exists.',
      },
      frequencies: {
        once_daily: 'Once daily',
        twice_daily: 'Twice daily',
        three_times_daily: 'Three times daily',
        as_needed: 'As needed (PRN)',
        custom: 'Custom schedule',
      },
      doseActions: {
        taken: 'Taken',
        skipped: 'Skipped',
        missed: 'Missed',
      },
    },
    appointments: {
      pageTitle: 'Doctor Visits & Appointments',
      pageSubtitle:
        'Organize upcoming visits, questions to ask, and your personal consultation notes offline.',
      addTitle: 'Schedule New Appointment',
      editTitle: 'Edit Appointment',
      addCta: 'Add Appointment',
      saveCta: 'Save Appointment',
      updateCta: 'Update Appointment',
      cancelCta: 'Cancel',
      editCta: 'Edit',
      markCompletedCta: 'Mark Completed',
      cancelAppointmentCta: 'Cancel Visit',
      confirmCancelTitle: 'Cancel this appointment?',
      confirmCancelBody:
        'This marks the visit as cancelled and moves it to Past Appointments while preserving your questions and notes.',
      confirmCancelCta: 'Confirm Cancel',
      safetyTitle: 'User-Entered Visit Notes Only',
      safetyBody:
        'All appointment details, observations, and follow-up notes are entered by you for personal organization—not verified clinician documentation, diagnoses, or treatment recommendations. Visits are never marked completed automatically.',
      userEnteredBadge: 'User-Entered Record',
      upcomingTitle: 'Upcoming Appointments',
      upcomingSubtitle: 'Sorted chronologically (nearest visit first)',
      upcomingEmpty: 'No upcoming appointments scheduled.',
      pastTitle: 'Past Appointments',
      pastSubtitle: 'Completed and cancelled visits (preserved locally)',
      pastEmpty: 'No past or cancelled appointments yet.',
      datePassedStillUpcoming: 'Date passed • Still marked Upcoming',
      dashboardCardTitle: 'Next Appointment Summary',
      dashboardCardSubtitle: 'Upcoming visit reminder & history',
      dashboardEmpty: 'No upcoming doctor appointments scheduled yet.',
      openAppointmentsCta: 'Appointment History',
      reminderToday: 'Today',
      reminderTomorrow: 'Tomorrow',
      reminderInDays: 'days away',
      reminderPastDue: 'Date passed (needs status update)',
      titleLabel: 'Appointment Title',
      titlePlaceholder: 'e.g., Routine Check-In Visit (Demo)',
      clinicianLabel: 'Clinician Name',
      clinicianPlaceholder: 'e.g., Dr. Kavita (Demo)',
      clinicLabel: 'Hospital or Clinic Name',
      clinicPlaceholder: 'e.g., Community Health Clinic (Demo)',
      dateLabel: 'Appointment Date',
      timeLabel: 'Appointment Time',
      locationLabel: 'Location',
      locationPlaceholder: 'e.g., Room 204 / Ground Floor',
      typeLabel: 'Appointment Type',
      contactLabel: 'Contact Information (Optional)',
      contactPlaceholder: 'e.g., Clinic desk phone',
      notesLabel: 'Personal Notes (Optional)',
      notesPlaceholder: 'Items or reports to bring along...',
      questionsTitle: 'Questions for the Doctor',
      questionsToggleCta: 'Questions',
      questionPlaceholder: 'Write a question you want to ask...',
      addQuestionCta: 'Add Question',
      saveQuestionCta: 'Save',
      discussedBadge: 'Discussed',
      unansweredBadge: 'Unanswered',
      markDiscussedCta: 'Mark Discussed',
      markUnansweredCta: 'Keep Unanswered',
      unansweredPreservedLabel: 'unanswered preserved',
      questionsEmpty: 'No questions added for this appointment yet.',
      consultationTitle: 'Consultation Notes',
      consultationToggleCta: 'Consultation Notes',
      consultationNotice:
        'User-entered post-visit summary only — not verified clinician documentation.',
      summaryLabel: 'Consultation Summary',
      summaryPlaceholder: 'Brief summary of what was discussed...',
      observationsLabel: 'Clinician-Provided Observations (User-Entered)',
      observationsPlaceholder:
        'Observations shared with you during the visit...',
      recommendationsLabel: 'Recommendations Entered by User',
      recommendationsPlaceholder:
        'General advice or next steps you noted down...',
      followUpLabel: 'Follow-Up Instructions',
      followUpPlaceholder: 'Tests or preparation noted for next visit...',
      nextDateLabel: 'Next Appointment Date (Optional)',
      saveConsultationCta: 'Save Consultation Notes',
      consultationSaved: 'Consultation notes saved locally.',
      validationSummary: 'Please fix the following before saving:',
      errors: {
        titleRequired: 'Appointment title is required.',
        clinicianRequired: 'Clinician name is required.',
        clinicRequired: 'Hospital or clinic name is required.',
        dateInvalid: 'Please enter a valid appointment date.',
        timeInvalid: 'Please enter a valid appointment time (HH:MM).',
        locationRequired: 'Location is required.',
        typeInvalid: 'Please select a valid appointment type.',
        duplicateAppointment:
          'An active appointment with this title, date, and time already exists.',
        nextDateInvalid: 'Please enter a valid next appointment date.',
        nextDateBeforeVisit:
          'Next appointment date cannot be earlier than the current appointment date.',
        notesEmpty:
          'Please enter at least one consultation note field before saving.',
        questionRequired: 'Please enter a question (at least 2 characters).',
      },
      types: {
        routine_anc: 'Routine ANC Check-In',
        ultrasound_scan: 'Scan / Ultrasound Visit',
        lab_visit: 'Lab / Screening Visit',
        consultation: 'General Consultation',
        follow_up: 'Follow-Up Visit',
        other: 'Other',
      },
      statuses: {
        upcoming: 'Upcoming',
        completed: 'Completed',
        cancelled: 'Cancelled',
      },
    },
    healthReport: {
      pageTitle: 'Pregnancy Health Report',
      pageSubtitle:
        'Generate an offline printable summary and local JSON backup using only your saved records.',
      navCta: 'Health Report',
      backToPregnancyCta: 'Back to Pregnancy',
      reportDocumentTitle: 'Saheli Offline — Pregnancy Health Summary',
      generatedDateLabel: 'Report generated on',
      reportingPeriodLabel: 'Reporting period',
      allRecordsPeriod: 'All available records',
      customPeriodRange: '{start} to {end}',
      refreshCta: 'Refresh Latest Data',
      printPdfCta: 'Print / Save PDF',
      exportJsonCta: 'Export JSON Backup',
      plainExportWarning:
        'This report or JSON file may contain sensitive health information and is not encrypted by Saheli Offline. Continue only if you trust where the file will be saved.',
      exportSuccess: 'Local JSON backup downloaded.',
      printHint:
        'Tip: In the browser print dialog, choose "Save as PDF" to keep an offline PDF copy.',
      localPrivacyNote:
        'Generated completely offline on your device. No records are uploaded.',
      nonDiagnosticTitle: 'Personal Record Summary — Not a Medical Diagnosis',
      nonDiagnosticBody:
        'This report presents only user-entered records saved locally in Saheli Offline. It does not generate diagnoses, predict pregnancy outcomes, or recommend treatments or medicines. Unavailable sections are left unmarked and are never treated as negative results.',
      userEnteredLabel: 'User-entered information',
      userEnteredPrescriptionBadge: 'User-entered prescription info',
      userEnteredConsultationBadge:
        'User-recorded visit notes (not clinician-verified)',
      filterTitle: 'Date-Range Filter',
      presets: {
        all: 'All available records',
        w4: 'Last 4 weeks',
        w8: 'Last 8 weeks',
        w12: 'Last 12 weeks',
        custom: 'Custom date range',
      },
      fromDateLabel: 'From date',
      toDateLabel: 'To date',
      errors: {
        invalidCustomDates: 'Please enter valid From and To dates.',
        customEndBeforeStart: 'To date cannot be earlier than From date.',
      },
      emptyAllTitle: 'No saved pregnancy or visit records found',
      emptyAllBody:
        'Create a pregnancy profile, record weekly check-ins, log prescriptions, or add doctor visits first. This report never invents missing health records.',
      sectionA: 'A. Pregnancy Profile',
      sectionB: 'B. Pregnancy Progress',
      sectionC: 'C. Weekly Check-In History',
      sectionD: 'D. Symptom Trends',
      sectionE: 'E. Prescription Records',
      sectionF: 'F. Medicine Dose History',
      sectionG: 'G. Doctor Appointments',
      sectionH: 'H. Questions for Healthcare Professional',
      profileUnavailable:
        'Pregnancy profile is not available yet. No profile details were generated.',
      fullNameLabel: 'Full name',
      dobLabel: 'Date of birth',
      bloodGroupLabel: 'Blood group',
      emergencyContactLabel: 'Emergency contact',
      lmpDateLabel: 'Last menstrual period (LMP)',
      lmpEddLabel: 'LMP-estimated due date',
      clinicianEddLabel: 'Clinician-provided due date',
      activeDatingMethodLabel: 'Active dating method',
      datingMethodLmp: 'Estimated from LMP (+280 days)',
      datingMethodClinician: 'Clinician-provided due date',
      notProvidedLabel: 'Not provided',
      profileNotesLabel: 'Profile notes',
      gestationalAgeLabel: 'Current gestational age',
      weeksDaysFormat: '{weeks}w {days}d',
      trimesterLabel: 'Current trimester',
      trimester1: 'First trimester (0–13w)',
      trimester2: 'Second trimester (14–27w)',
      trimester3: 'Third trimester (28w+)',
      activeEddLabel: 'Active estimated due date',
      daysRemainingLabel: 'Estimated days remaining',
      daysPastDueLabel: 'Days past estimated due date',
      calculationDisclaimer:
        'Estimated dates and gestational age depend on the active dating method shown above and are informational estimates, not medical confirmation.',
      checkInsEmpty: 'No weekly check-ins recorded in this reporting period.',
      dateCol: 'Date',
      weekCol: 'Recorded Week',
      moodCol: 'Mood',
      energyCol: 'Energy',
      sleepCol: 'Sleep',
      symptomsCol: 'Symptoms',
      notesCol: 'User Notes',
      trendsEmpty:
        'No check-ins in this reporting period, so symptom trends are unavailable.',
      includedCheckInsLabel: 'Check-ins included',
      symptomFreqHeading: 'Recorded Symptoms (excluding "None")',
      moodDistHeading: 'Mood Distribution',
      energyDistHeading: 'Energy Level Distribution',
      sleepDistHeading: 'Sleep Quality Distribution',
      medicinesEmpty:
        'No user-recorded prescription entries found for this reporting period.',
      medicineCol: 'Medicine',
      dosageCol: 'Verbatim Dosage',
      frequencyCol: 'Frequency',
      datesCol: 'Start / End',
      statusCol: 'Status',
      doseLogsEmpty:
        'No medicine dose records found for this reporting period.',
      doseScheduledCol: 'Scheduled',
      doseSnapshotCol: 'Recorded Snapshot',
      doseActionCol: 'Action',
      doseRecordedAtCol: 'Recorded Time',
      appointmentsEmpty:
        'No doctor appointments recorded in this reporting period.',
      upcomingAppointmentsHeading: 'Upcoming Appointments',
      pastAppointmentsHeading: 'Past & Completed Appointments',
      clinicianClinicLabel: 'Clinician & clinic',
      locationLabel: 'Location',
      consultationNotesHeading: 'Consultation Notes',
      summaryFieldLabel: 'Summary',
      observationsFieldLabel: 'Clinician observations (user-entered)',
      recommendationsFieldLabel: 'Recommendations (user-entered)',
      followUpFieldLabel: 'Follow-up instructions',
      nextVisitFieldLabel: 'Next appointment date',
      questionsEmpty:
        'No healthcare questions recorded for this reporting period.',
      unansweredHeading: 'Unanswered / Pending Questions',
      discussedHeading: 'Questions Already Marked Discussed',
      questionAppointmentLabel: 'Appointment',
    },
    storageErrors: {
      quotaExceeded:
        'Device storage is full. Please free space on this device and try saving again. Your unsaved changes are still on screen.',
      saveFailed:
        'Could not commit your changes to local storage. Nothing was overwritten—please retry.',
      loadFailed:
        'Could not load saved local records cleanly from device storage.',
      localFallbackActive:
        'IndexedDB is unavailable in this browser session. Using localStorage fallback until IndexedDB is available again.',
      dismiss: 'Dismiss',
    },
    security: {
      sectionTitle: 'Privacy & Security',
      sectionSubtitle:
        'Optional local AES-GCM-256 encryption, app lock, encrypted backups, and complete data wipe.',
      encryptionStatusLabel: 'Local Encryption',
      statusEncrypted: 'Encrypted (AES-GCM-256)',
      statusDisabled: 'Not Enabled (Plaintext Storage)',
      statusMigrating: 'Migration In Progress (Resume Required)',
      lockStatusLabel: 'Lock Status',
      statusLocked: 'Locked',
      statusUnlocked: 'Unlocked',
      statusNotApplicable: 'Off (No Passphrase Set)',
      lastBackupLabel: 'Last Encrypted Backup',
      neverBackedUp: 'No encrypted backup exported yet',
      autoLockLabel: 'Auto-Lock After Inactivity',
      autoLockOptions: {
        m1: '1 minute',
        m5: '5 minutes',
        m10: '10 minutes',
        m15: '15 minutes',
        m30: '30 minutes',
        never: 'Off (Manual lock only)',
      },
      enableEncryptionCta: 'Set Up Passphrase Encryption',
      setupTitle: 'Create Local Vault Passphrase',
      setupSubtitle:
        'Encrypts all saved pregnancy profiles, check-ins, prescriptions, dose logs, appointments, and health records locally on your device using Web Crypto PBKDF2 + AES-GCM-256.',
      createPassphraseLabel: 'New Passphrase (minimum 8 characters)',
      confirmPassphraseLabel: 'Confirm Passphrase',
      passphrasePlaceholder: 'Enter a strong passphrase you will remember',
      passphraseHint:
        'Your passphrase is never stored anywhere. If forgotten, encrypted records cannot be recovered.',
      submitEnableCta: 'Encrypt Existing Records & Lock Vault',
      cancelCta: 'Cancel',
      migratingStatus: 'Encrypting and verifying local records...',
      migrationSuccess: 'Local health records are now encrypted with AES-GCM-256.',
      migrationInterruptedTitle: 'Unfinished Encryption Migration Detected',
      migrationInterruptedBody:
        'A previous encryption setup was interrupted before completion. Your existing records are preserved—enter your passphrase or resume to complete verification.',
      retryMigrationCta: 'Resume Encryption Migration',
      unlockTitle: 'Saheli Offline is Locked',
      unlockSubtitle:
        'Enter your passphrase to derive the local decryption key in memory. No data is transmitted over the network.',
      unlockPassphraseLabel: 'Vault Passphrase',
      unlockCta: 'Unlock Local Records',
      unlockingStatus: 'Deriving key and verifying records...',
      lockNowCta: 'Lock App',
      lockedSidebarName: 'Locked Vault',
      lockedWelcomeNotice: 'Unlock the app to access your local health modules.',
      privacyExplainTitle: 'How Local Encryption & Privacy Work',
      privacyExplainBody:
        'When enabled, sensitive health records are encrypted at rest inside browser storage with PBKDF2-SHA256 key derivation (310,000 iterations) and unique per-record random IVs. Random record IDs, timestamps, and non-sensitive lock settings remain readable so the app can unlock offline.',
      memoryCaveat:
        'Note: Decrypted records stay in browser memory while unlocked and are cleared when locked or refreshed; however, JavaScript runtime memory cannot be guaranteed to zeroize immediately across every browser engine.',
      backupTitle: 'Encrypted Backup & Restore',
      backupSubtitle:
        'Create a passphrase-protected encrypted backup file or restore from an existing backup offline.',
      backupPassphraseLabel: 'Backup Passphrase (minimum 8 characters)',
      backupPassphraseConfirmLabel: 'Confirm Backup Passphrase',
      exportEncryptedCta: 'Export Encrypted Backup',
      exportPlaintextJsonCta: 'Export Plaintext JSON (Unencrypted)',
      exportPlaintextWarning:
        'Plaintext JSON exports are readable by anyone on this device. Prefer an Encrypted Backup when possible.',
      exportBackupSuccess: 'Encrypted backup file downloaded locally.',
      restoreTitle: 'Restore from Encrypted Backup',
      restoreSubtitle:
        'Decrypt and preview backup contents before choosing to replace current records.',
      backupFileLabel: 'Select Encrypted Backup File (.json)',
      importPassphraseLabel: 'Backup File Passphrase',
      decryptPreviewCta: 'Decrypt & Preview Backup',
      previewTitle: 'Backup Preview Ready — Confirm Before Replacing Data',
      previewExportedAt: 'Exported on',
      previewProfile: 'Pregnancy Profile',
      previewNone: 'None',
      previewCheckIns: 'Weekly Check-Ins',
      previewMedicines: 'Prescribed Medicines',
      previewDoseLogs: 'Dose History Logs',
      previewAppointments: 'Doctor Appointments',
      previewQuestions: 'Doctor Questions',
      previewRecords: 'Health Records',
      replaceWarning:
        'Restoring will replace all current records in local storage with the records previewed above.',
      confirmReplaceLabel:
        'I understand this replaces my current local records and want to restore this backup.',
      confirmRestoreCta: 'Confirm & Restore Backup',
      cancelRestoreCta: 'Cancel Import',
      restoreSuccess: 'Backup verified and restored locally.',
      clearAllTitle: 'Clear All User Data',
      clearAllDesc:
        'Permanently delete all user health records, profiles, medicines, appointments, and encryption settings from this device while keeping the offline PWA installed.',
      clearAllDetails:
        'Deletes: Pregnancy profile, weekly check-ins, symptom history, prescribed medicines, dose logs, appointments, doctor questions, health records, localStorage fallback data, and encryption metadata.',
      clearAllCta: 'Clear All User Data',
      clearAllConfirmTitle: 'Permanently Clear All User Data?',
      clearAllConfirmBody:
        'This removes every saved health record and encryption setting from IndexedDB and localStorage on this device. Installed offline app shell files stay intact. This cannot be undone unless you have an encrypted backup.',
      clearAllConfirmCta: 'Yes, Clear All User Data',
      clearAllSuccess: 'All user health records and encryption metadata were cleared.',
      clearAllFailed: 'Failed to clear local data completely. Please retry.',
      errors: {
        passphraseMinLength: 'Passphrase must be at least 8 characters long.',
        passphraseMismatch: 'Passphrases do not match.',
        wrongPassphrase: 'Incorrect passphrase. Please try again.',
        cryptoUnsupported:
          'Web Crypto API is not available in this browser environment.',
        migrationFailed:
          'Encryption migration did not complete. Your source records were preserved safely.',
        backupPassphraseRequired:
          'Enter a backup passphrase of at least 8 characters.',
        invalidBackupFile:
          'Backup file is invalid, corrupted, or incompatible with this version.',
        wrongBackupPassphrase:
          'Could not decrypt backup. Verify the backup passphrase and ensure the file is intact.',
        confirmReplaceRequired:
          'Please check the confirmation box before replacing existing records.',
        selectFileFirst: 'Please select a backup file first.',
      },
    },
  },
  hi: {
    appName: 'सहेली ऑफ़लाइन',
    tagline: 'निजी महिला स्वास्थ्य साथी',
    nav: {
      welcome: 'स्वागत',
      dashboard: 'डैशबोर्ड',
      pregnancy: 'गर्भावस्था',
      menstrual: 'मासिक धर्म',
      medicines: 'दवाइयाँ',
      appointments: 'मुलाक़ातें',
      report: 'रिपोर्ट',
      records: 'रिकॉर्ड',
      assistant: 'सहायक',
      settings: 'सेटिंग्स',
    },
    accessibility: {
      desktopNavigation: 'डेस्कटॉप नेविगेशन',
      mobileNavigation: 'मोबाइल निचला नेविगेशन',
      languageSelection: 'भाषा चुनें',
      languageSwitcher: 'भाषा बदलें',
      editQuestion: 'प्रश्न का पाठ संपादित करें',
      sendMessage: 'संदेश भेजें',
      assistantInput: 'जानकारी के लिए प्रश्न पूछें',
      assistantPlaceholder: 'ऑफ़लाइन मोड, पानी की आदतों या चक्र ट्रैकिंग के बारे में पूछें…',
      previousWeek: 'पिछला सप्ताह',
      nextWeek: 'अगला सप्ताह',
      decreaseWater: 'पानी के गिलास कम करें',
      increaseWater: 'पानी के गिलास बढ़ाएँ',
      pregnancyTimelineProgress: 'गर्भावस्था समयरेखा की अनुमानित प्रगति',
      timelineFilter: 'त्रैमासिक के अनुसार समयरेखा फ़िल्टर करें',
      pregnancyWeeks: 'गर्भावस्था के सप्ताह 1 से 40',
      dateRangeFilter: 'तिथि सीमा फ़िल्टर',
    },
    healthRecords: {
      title: 'स्थानीय स्वास्थ्य रिकॉर्ड',
      subtitle: 'नमूना स्वास्थ्य लॉग इस ब्राउज़र में ऑफ़लाइन सहेजे जाते हैं। केवल काल्पनिक नोट लिखें।',
      closeForm: 'फ़ॉर्म बंद करें',
      addSampleNote: 'नमूना नोट जोड़ें',
      newNoteTitle: 'नया ऑफ़लाइन स्वास्थ्य नोट',
      newNoteSubtitle: 'इस डिवाइस पर स्थानीय रूप से सहेजा गया (डेमो स्टोरेज)।',
      entryTitle: 'प्रविष्टि का शीर्षक',
      titlePlaceholder: 'जैसे, सुबह की सैर और आराम का नोट',
      category: 'श्रेणी',
      categoryAll: 'सभी',
      categoryCheckupNote: 'जाँच नोट',
      categoryPersonalLog: 'व्यक्तिगत लॉग',
      categoryWellnessSummary: 'स्वास्थ्य सारांश',
      categoryMeasurement: 'माप',
      localEntryTag: 'स्थानीय प्रविष्टि',
      summaryLabel: 'सारांश नोट',
      summaryWarning: 'वास्तविक मरीज़ की पहचान संबंधी जानकारी न लिखें।',
      summaryPlaceholder: 'एक छोटा व्यक्तिगत या नमूना स्वास्थ्य लॉग लिखें…',
      cancel: 'रद्द करें',
      saveOffline: 'ऑफ़लाइन सहेजें',
      searchPlaceholder: 'स्थानीय रिकॉर्ड खोजें…',
      searchLabel: 'स्थानीय रिकॉर्ड खोजें',
      emptyState: 'मेल खाते स्थानीय रिकॉर्ड नहीं मिले।',
    },
    menstrualTracker: {
      trackerTitle: 'मासिक धर्म स्वास्थ्य ट्रैकर',
      cycleDay: 'चक्र दिवस',
      phase: 'चरण',
      lastCycleStart: 'पिछले चक्र की शुरुआत (डेमो)',
      estimatedNextStart: 'अगली शुरुआत का अनुमान',
      averageCycleLength: 'औसत चक्र अवधि',
      days: 'दिन',
      period: 'मासिक धर्म',
      calendarProgress: 'चक्र कैलेंडर प्रगति',
      dayOf: 'दिन {day}, कुल {total} में से',
      flowTitle: 'रक्तस्राव की तीव्रता लॉग',
      flowSubtitle: 'आज की स्थानीय प्रविष्टि बदलने के लिए टैप करें',
      flow: { None: 'नहीं', Light: 'हल्का', Moderate: 'मध्यम', Heavy: 'अधिक' },
      wellnessTitle: 'व्यक्तिगत स्वास्थ्य टैग',
      wellnessSubtitle: 'ऑफ़लाइन लॉग के लिए नोट चुनें',
      wellnessTags: {
        mildFatigue: 'हल्की थकान',
        hydrationFocus: 'पानी पर ध्यान',
        lowerBackAche: 'पीठ के निचले हिस्से में दर्द',
        balancedEnergy: 'संतुलित ऊर्जा',
        restNeeded: 'आराम की ज़रूरत',
        lightCramps: 'हल्की ऐंठन',
      },
      phaseReferenceTitle: 'चक्र चरण संदर्भ',
      phaseReferenceSubtitle: 'जानकारी के लिए कैलेंडर मार्गदर्शिका (चिकित्सकीय आकलन नहीं)',
      phases: {
        Menstrual: { label: 'मासिक धर्म', range: 'दिन 1–5', description: 'मासिक धर्म के दिन; आराम, सहजता और व्यक्तिगत प्रवाह नोट्स पर ध्यान दें।' },
        Follicular: { label: 'फॉलिक्युलर', range: 'दिन 6–13', description: 'मासिक धर्म के बाद से चक्र के मध्य तक का चरण।' },
        Ovulatory: { label: 'ओव्यूलेशन', range: 'दिन 14–16', description: 'कैलेंडर जागरूकता के लिए चक्र के मध्य की अवधि।' },
        Luteal: { label: 'ल्यूटियल', range: 'दिन 17–28', description: 'मासिक धर्म से पहले का चरण; मूड, नींद और ऊर्जा के पैटर्न नोट करें।' },
      },
    },
    status: {
      loading: 'लोड हो रहा है…',
      online: 'ऑनलाइन • डिवाइस में सहेजा गया',
      offline: 'ऑफ़लाइन मोड • लोकल कार्यशील',
      compactOnline: 'ऑनलाइन',
      compactOffline: 'ऑफ़लाइन',
      offlineReady: 'ऑफ़लाइन तैयार',
      localOnly: 'आपके डिवाइस पर सहेजा गया',
      demoBadge: 'काल्पनिक डेमो डेटा',
    },
    welcomePage: {
      badge: 'ऑफ़लाइन-फर्स्ट PWA • चरण 1',
      heroTitle: 'गर्भावस्था और मासिक स्वास्थ्य की देखभाल — बिना इंटरनेट के भी।',
      heroSubtitle:
        'सहेली ऑफ़लाइन आपके व्यक्तिगत स्वास्थ्य नोट्स, गर्भावस्था के सप्ताह और पीरियड कैलेंडर को अंग्रेजी, हिंदी और कन्नड़ में आपके डिवाइस पर सुरक्षित रखता है।',
      startButton: 'डैशबोर्ड खोलें',
      explorePregnancy: 'गर्भावस्था देखभाल',
      exploreMenstrual: 'मासिक स्वास्थ्य',
      chooseLanguage: 'अपनी भाषा चुनें',
      featureOfflineTitle: 'बिना इंटरनेट के काम करे',
      featureOfflineDesc:
        'सर्विस वर्कर कैशिंग के साथ नेटवर्क न होने पर भी मुख्य पेज खुलते हैं।',
      featurePrivateTitle: 'डिवाइस पर स्थानीय स्टोरेज',
      featurePrivateDesc:
        'डेमो लॉग और नोट्स आपके डिवाइस के IndexedDB में सहेजे जाते हैं।',
      featureBilingualTitle: 'बहुभाषी इंटरफ़ेस',
      featureBilingualDesc:
        'कभी भी अंग्रेजी, हिंदी और कन्नड़ के बीच आसानी से बदलें।',
    },
    dashboard: {
      greeting: 'नमस्ते, आशा',
      subtitle: 'आपका व्यक्तिगत ऑफ़लाइन स्वास्थ्य सारांश (काल्पनिक डेमो प्रोफ़ाइल)',
      pregnancyCardTitle: 'गर्भावस्था मोड',
      menstrualCardTitle: 'मासिक धर्म स्वास्थ्य',
      upcomingReminders: 'आगामी रिमाइंडर',
      healthSummary: 'स्वास्थ्य सारांश',
      quickActions: 'त्वरित कार्य',
      openModule: 'ट्रैकर खोलें',
      weekLabel: 'सप्ताह',
      trimesterLabel: 'तिमाही',
      cycleDayLabel: 'चक्र दिवस',
      nextEstimated: 'अनुमानित अगला चक्र',
      hydrationLabel: 'दैनिक जल सेवन',
      savedRecordsLabel: 'स्थानीय रिकॉर्ड',
      activeModeLabel: 'मुख्य फोकस',
      snapshotSubtitle: 'डिवाइस पर स्थानीय सारांश (डेमो)',
      glassesToday: 'गिलास आज',
      storedInIndexedDb: 'IndexedDB में सहेजा गया',
      configurableInSettings: 'सेटिंग्स में बदला जा सकता है',
      reminderMarkComplete: 'पूरा करने के लिए रिमाइंडर पर टैप करें',
      quickActionsSubtitle: 'तेज़ ऑफ़लाइन शॉर्टकट',
      logWater: '1 गिलास पानी दर्ज करें',
      current: 'अभी',
      glasses: 'गिलास',
      addSampleNote: 'नमूना नोट जोड़ें',
      openHealthRecords: 'स्वास्थ्य रिकॉर्ड खोलें',
      updateCycleLog: 'चक्र लॉग अपडेट करें',
      cycleDayValue: 'दिन',
    },
    pregnancyTracker: {
      loading: 'आपकी स्थानीय गर्भावस्था प्रोफ़ाइल लोड हो रही है...',
      profileCreated:
        'गर्भावस्था प्रोफ़ाइल बनाई गई और IndexedDB में स्थानीय रूप से सहेजी गई।',
      profileUpdated:
        'गर्भावस्था प्रोफ़ाइल IndexedDB में स्थानीय रूप से अपडेट की गई।',
      greeting: 'नमस्ते',
      week: 'सप्ताह',
      weekShort: 'सप्ताह',
      dayShort: 'दिन',
      trimester: 'तिमाही',
      trimesterOf: 'में से 3',
      datingMethod: 'गणना विधि',
      datingMethodClinician: 'चिकित्सक द्वारा दी गई नियत तिथि',
      datingMethodLmp: 'LMP अनुमान (+280 दिन)',
      gestationalAge: 'गर्भकालीन आयु',
      clinicianEdd: 'चिकित्सक EDD',
      lmp: 'LMP',
      weeks: 'सप्ताह',
      days: 'दिन',
      updatedFor: 'अद्यतन तिथि',
      currentTrimester: 'वर्तमान तिमाही',
      trimesterRanges: {
        first: 'सप्ताह 1–13',
        second: 'सप्ताह 14–27',
        third: 'सप्ताह 28–40',
      },
      estimatedDueDate: 'अनुमानित नियत तिथि',
      clinicianProvided: 'चिकित्सक द्वारा दी गई',
      lmpEstimate: 'LMP अनुमान',
      lmp280Reference: 'LMP (+280 दिन) संदर्भ',
      daysPastDue: 'अनुमानित नियत तिथि के बाद के दिन',
      daysRemaining: 'अनुमानित शेष दिन',
      daysPastDueDate: 'दिन नियत तिथि के बाद',
      daysLeft: 'दिन शेष',
      source: 'स्रोत',
      estimatedDays: 'अनुमानित दिन',
      timelinePercentage:
        'अनुमानित समयरेखा प्रतिशत (बीते दिन / 280)',
      editProfile: 'गर्भावस्था प्रोफ़ाइल संपादित करें',
      continueCheckIn: 'साप्ताहिक जांच पर जाएं',
      symptomHistory: 'लक्षण इतिहास और रुझान',
      savedProfile: 'सहेजी गई गर्भावस्था प्रोफ़ाइल',
      dueDateSource: 'सक्रिय नियत तिथि का स्रोत',
      clinicianProvidedDate: 'चिकित्सक द्वारा दी गई तिथि',
      lmp280Estimate: 'LMP + 280 दिन का अनुमान',
      edit: 'संपादित करें',
      fullName: 'पूरा नाम',
      dateOfBirth: 'जन्म तिथि',
      lastMenstrualPeriod: 'अंतिम मासिक धर्म (LMP)',
      bloodGroup: 'रक्त समूह',
      notSpecified: 'निर्दिष्ट नहीं',
      emergencyContact: 'आपातकालीन संपर्क',
      lmpVsClinician: 'LMP अनुमान बनाम चिकित्सक तिथि',
      clinician: 'चिकित्सक',
      noClinicianDate: 'कोई चिकित्सक तिथि दर्ज नहीं है',
      notes: 'टिप्पणियाँ',
      informationalDisclaimer:
        'यहाँ दिखाए गए सभी सप्ताह, तिमाही और नियत तिथि की गणनाएं केवल सूचनात्मक अनुमान हैं (चिकित्सकीय पुष्टि या चिकित्सा निदान नहीं)।',
      hydrationTitle: 'दैनिक जल सेवन लॉग',
      savedLocallyIndexedDb:
        'IndexedDB में स्थानीय रूप से सहेजा गया',
      glasses: 'गिलास',
      hydrationInstruction:
        'आज का जल सेवन ऑफ़लाइन अपडेट करने के लिए + या − दबाएं।',
      moodTitle: 'व्यक्तिगत मनोदशा और आराम नोट',
      privateReflection: 'इस डिवाइस पर सहेजी गई निजी टिप्पणी',
      moodLabel: 'व्यक्तिगत मनोदशा नोट',
      moodPlaceholder: 'आज आप कैसा महसूस कर रही हैं?',
      savedLocally: 'डिवाइस पर स्थानीय रूप से सहेजा गया।',
      saveNote: 'नोट सहेजें',
      feelingCalmToday: 'आज शांत महसूस हो रहा है',
    },
    pregnancyProfile: {
      createWelcome: 'गर्भावस्था मोड में आपका स्वागत है',
      editWelcome: 'गर्भावस्था प्रोफ़ाइल संपादित करें',
      createTitle: 'अपनी गर्भावस्था प्रोफ़ाइल बनाएं',
      editTitle: 'अपनी गर्भावस्था प्रोफ़ाइल अपडेट करें',
      intro:
        'अपने डिवाइस पर LMP के आधार पर गर्भकालीन सप्ताह, तिमाही और अनुमानित नियत तिथि की गणना के लिए नीचे अपनी जानकारी दर्ज करें। कृपया केवल काल्पनिक डेमो जानकारी का उपयोग करें।',
      createDetailsTitle: 'गर्भावस्था प्रोफ़ाइल विवरण',
      editDetailsTitle: 'सहेजी गई प्रोफ़ाइल विवरण अपडेट करें',
      detailsSubtitle:
        '* चिह्नित फ़ील्ड आवश्यक हैं। सब कुछ IndexedDB में ऑफ़लाइन रहता है।',
      fillDemo: 'डेमो डेटा भरें',
      validationSummary: 'कृपया नीचे चिह्नित फ़ील्ड ठीक करें:',
      fullName: 'पूरा नाम',
      fullNamePlaceholder: 'जैसे, आशा देवी (डेमो)',
      dateOfBirth: 'जन्म तिथि',
      lmp: 'अंतिम मासिक धर्म (LMP)',
      lmpHelp:
        'आपके अंतिम मासिक धर्म का पहला दिन (अनुमानित +280 दिन के लिए उपयोग होता है)।',
      bloodGroup: 'रक्त समूह',
      optional: '(वैकल्पिक)',
      bloodGroupUnknown: 'बताना नहीं चाहती / अज्ञात',
      clinicianDueDate: 'चिकित्सक द्वारा दी गई नियत तिथि',
      clinicianHelp:
        'यदि आपके क्लिनिक ने दी है तो यह आपके LMP अनुमान से अलग सहेजी जाती है।',
      emergencyName: 'आपातकालीन संपर्क का नाम',
      emergencyNamePlaceholder: 'जैसे, परिवार का सदस्य या मित्र',
      emergencyPhone: 'आपातकालीन संपर्क फ़ोन',
      emergencyPhonePlaceholder: 'जैसे, +91 9876543210',
      additionalNotes: 'अतिरिक्त गर्भावस्था टिप्पणियाँ',
      additionalNotesPlaceholder:
        'अगली मुलाक़ात के लिए व्यक्तिगत प्रश्न या आराम संबंधी टिप्पणियाँ...',
      demoNote: 'ऑफ़लाइन अन्वेषण के लिए काल्पनिक डेमो प्रोफ़ाइल।',
      previewTitle:
        'सूचनात्मक अनुमान पूर्वावलोकन (चिकित्सकीय पुष्टि नहीं)',
      previewDatingMethod: 'गणना विधि',
      estimatedGestationalAge: 'अनुमानित गर्भकालीन आयु',
      weeksDays: '{weeks} सप्ताह, {days} दिन',
      estimatedTrimester: 'अनुमानित तिमाही',
      trimesterValue: 'तिमाही {trimester}',
      dueDateClinician: 'नियत तिथि (चिकित्सक प्रविष्टि)',
      dueDateLmp: 'अनुमानित नियत तिथि (LMP + 280 दिन)',
      disclaimer:
        'LMP (+280 दिन) से की गई गणनाएं केवल सूचनात्मक अनुमान हैं और चिकित्सकीय दिनांक निर्धारण या पेशेवर चिकित्सा मार्गदर्शन का विकल्प नहीं हैं।',
      cancel: 'रद्द करें',
      saveCta: 'गर्भावस्था प्रोफ़ाइल सहेजें',
      updateCta: 'गर्भावस्था प्रोफ़ाइल अपडेट करें',
      validation: {
        fullNameRequired: 'पूरा नाम आवश्यक है।',
        fullNameMin:
          'कृपया नाम में कम से कम 2 अक्षर दर्ज करें।',
        dobRequired: 'जन्म तिथि आवश्यक है।',
        dobInvalid: 'कृपया मान्य जन्म तिथि दर्ज करें।',
        dobFuture: 'जन्म तिथि भविष्य में नहीं हो सकती।',
        lmpRequired:
          'अंतिम मासिक धर्म (LMP) तिथि आवश्यक है।',
        lmpInvalid: 'कृपया मान्य LMP तिथि दर्ज करें।',
        lmpFuture: 'LMP तिथि भविष्य में नहीं हो सकती।',
        lmpAfterDob: 'LMP तिथि जन्म तिथि के बाद होनी चाहिए।',
        bloodGroupInvalid: 'कृपया मान्य रक्त समूह चुनें।',
        phoneInvalid:
          'कृपया मान्य फ़ोन नंबर दर्ज करें (10 से 15 अंक, जैसे +91 9876543210)।',
        dueDateInvalid: 'कृपया मान्य नियत तिथि दर्ज करें।',
        dueDateAfterLmp:
          'चिकित्सक द्वारा दी गई नियत तिथि LMP तिथि के बाद होनी चाहिए।',
      },
    },
    weeklyInfo: {
      subtitle: 'तिमाही {trimester} • {status}',
      statusCurrent: 'वर्तमान सप्ताह',
      statusCompleted: 'पूरा हो चुका सप्ताह',
      statusUpcoming: 'आगामी सप्ताह',
      placeholderBadge: 'प्लेसहोल्डर सामग्री',
      educationalOverview: 'शैक्षिक अवलोकन',
      bodyChanges: 'सामान्य शारीरिक बदलाव',
      pregnancyInfo: 'सामान्य गर्भावस्था जानकारी',
      questionsTitle: 'स्वास्थ्य विशेषज्ञ से चर्चा के लिए प्रश्न',
      disclaimer:
        'केवल सामान्य संदर्भ के लिए काल्पनिक प्लेसहोल्डर शैक्षिक टिप्पणियाँ। यह चिकित्सा निदान, नुस्खा या चिकित्सकीय पुष्टि नहीं है।',
    },
    assistant: {
      title: 'ऑफ़लाइन स्वास्थ्य सहायक',
      shortTitle: 'ऑफ़लाइन सहायक',
      subtitle:
        'स्थानीय चरण 1 सूचनात्मक सहायक • कोई बाहरी AI API नहीं',
      subtitleShort: 'सामान्य स्वास्थ्य जानकारी',
      onDeviceBadge: '100% डिवाइस पर',
      infoNotice:
        'केवल सामान्य सूचनात्मक उत्तर। यह चिकित्सा निदान नहीं देता, दवाओं का सुझाव नहीं देता और योग्य नैदानिक देखभाल का विकल्प नहीं है।',
      guideName: 'सहेली स्थानीय मार्गदर्शक',
      welcome:
        'नमस्ते! मैं आपकी ऑफ़लाइन स्वास्थ्य साथी पूर्वावलोकन हूँ। SAHELI OFFLINE के उपयोग, जल सेवन ट्रैकिंग या चक्र और जांच नोट्स व्यवस्थित करने के बारे में सामान्य प्रश्न पूछें। (कोई बाहरी AI API जुड़ा नहीं है; मैं चिकित्सा निदान या दवा सलाह नहीं देती।)',
      fallback:
        'मैं बाहरी AI API के बिना चरण 1 ऑफ़लाइन मोड में स्थानीय रूप से चल रही हूँ। मैं लक्षणों का निदान या दवाओं की सलाह नहीं दे सकती। आप ऑफ़लाइन स्टोरेज, जल सेवन ट्रैकिंग, चक्र कैलेंडर चरणों या योग्य स्वास्थ्य विशेषज्ञ के लिए प्रश्न तैयार करने के बारे में पूछ सकती हैं।',
      topics: {
        offlineHow: {
          label: 'सहेली ऑफ़लाइन में कैसे काम करती है?',
          response:
            'SAHELI OFFLINE Service Worker का उपयोग करके ऐप पेज कैश करती है और आपकी डेमो प्रोफ़ाइल, जल सेवन लॉग, चक्र प्रविष्टियाँ और स्वास्थ्य नोट्स को IndexedDB में स्थानीय रूप से सहेजती है। एक बार लोड होने पर, मुख्य पेज इंटरनेट कनेक्टिविटी के बिना भी उपलब्ध रहते हैं।',
        },
        hydration: {
          label: 'दैनिक जल सेवन की सामान्य आदतें',
          response:
            'पास में पानी की बोतल रखना और दिन भर गिलास दर्ज करना दैनिक जल सेवन की आदतों को ट्रैक करने में मदद करता है। व्यक्तिगत तरल सेवन लक्ष्यों के लिए—विशेषकर गर्भावस्था के दौरान—कृपया अपने स्थानीय स्वास्थ्य प्रदाता से परामर्श लें।',
        },
        cyclePhases: {
          label: 'मासिक चक्र के चरणों को समझना',
          response:
            'एक सामान्य मासिक कैलेंडर को अक्सर चार चरणों में बताया जाता है: मासिक (रक्तस्राव के दिन), फॉलिकुलर (मासिक धर्म और मध्य-चक्र के बीच), ओव्यूलेटरी (मध्य-चक्र अवधि) और ल्यूटियल (मासिक धर्म से पहले के दिन)। तिथियों को स्थानीय रूप से ट्रैक करना आपको अपने स्वयं के पैटर्न पहचानने में मदद करता है।',
        },
        clinicPrep: {
          label: 'क्लिनिक मुलाक़ात के लिए प्रश्न तैयार करना',
          response:
            'नियमित जांच से पहले, अपनी अंतिम चक्र तिथि या वर्तमान गर्भावस्था सप्ताह, अपनी दर्ज की गई आराम संबंधी टिप्पणियाँ और 2–3 प्रश्न लिख लेना उपयोगी हो सकता है जिन पर आप योग्य स्वास्थ्य विशेषज्ञ से चर्चा करना चाहती हैं।',
        },
      },
    },
    trimesterOverview: {
      title: 'तिमाही अवलोकन',
      subtitle:
        'वर्तमान तिमाही इसके आधार पर हाइलाइट की गई: {method}',
      currentBadge: 'वर्तमान',
      milestoneNote: 'वर्तमान माइलस्टोन नोट',
      cards: {
        first: {
          title: 'पहली तिमाही',
          weeks: 'सप्ताह 1–13',
          summary:
            '14 पूरे सप्ताह से पहले। LMP आधारित अनुमान, नियमित प्रसवपूर्व पंजीकरण और दैनिक आराम पर ध्यान।',
        },
        second: {
          title: 'दूसरी तिमाही',
          weeks: 'सप्ताह 14–27',
          summary:
            '14 सप्ताह से 28 सप्ताह से पहले तक। नियमित जल सेवन, मुद्रा आराम और निर्धारित क्लिनिक मुलाक़ातों पर ध्यान।',
        },
        third: {
          title: 'तीसरी तिमाही',
          weeks: 'सप्ताह 28–40',
          summary:
            '28 पूरे सप्ताह से आगे। नियमित जांच योजना, आपातकालीन संपर्क तैयारी और आराम के अंतराल पर ध्यान।',
        },
      },
    },
    pregnancyTimeline: {
      title: 'गर्भावस्था समयरेखा (सप्ताह 1–40)',
      subtitle:
        'वर्तमान में सप्ताह {week} पर • प्लेसहोल्डर टिप्पणियाँ देखने के लिए किसी भी सप्ताह पर टैप करें',
      currentWeekCta: 'वर्तमान सप्ताह ({week})',
      completed: 'पूर्ण',
      current: 'वर्तमान सप्ताह',
      upcoming: 'आगामी',
      filterAll: 'सभी (1–40)',
      filterT1: 'T1 (1–13)',
      filterT2: 'T2 (14–27)',
      filterT3: 'T3 (28–40)',
      weekShort: 'स{week}',
      now: 'अभी',
      soon: 'जल्द',
      weekAria: 'सप्ताह {week}, {status}',
    },
    pregnancyOverview: {
      daysLeft: '{days} दिन शेष',
      daysLeftPastDue: '0 दिन शेष ({days} दिन देरी)',
      weeksDays: '{days} दिन / 40 सप्ताह',
      dueDateClinician: 'नियत तिथि (चिकित्सक)',
      dueDateLmp: 'अनुमानित नियत तिथि (LMP)',
      timelineProgress: 'अनुमानित समयरेखा प्रगति',
      glasses: 'गिलास',
      setUpProfile: 'प्रोफ़ाइल सेट करें',
    },
    disclaimer: {
      title: 'सूचनात्मक डेमो सूचना',
      body: 'यह चरण 1 पूर्वावलोकन स्पष्ट रूप से चिह्नित काल्पनिक डेमो डेटा का उपयोग करता है। यह चिकित्सा निदान, दवा की सलाह या डॉक्टर द्वारा अनुमोदित सलाह प्रदान नहीं करता है। चिकित्सा मार्गदर्शन के लिए हमेशा योग्य स्वास्थ्य विशेषज्ञ से परामर्श लें।',
    },
    settings: {
      title: 'ऐप सेटिंग्स',
      subtitle: 'भाषा, मुख्य मोड, ऑफ़लाइन स्थिति और डेमो स्टोरेज प्रबंधित करें।',
      languageTitle: 'ऐप की भाषा',
      languageDesc: 'अपनी पसंदीदा इंटरफ़ेस भाषा चुनें।',
      modeTitle: 'मुख्य स्वास्थ्य फोकस',
      modeDesc: 'चुनें कि डैशबोर्ड पर कौन सा ट्रैकर पहले दिखे।',
      offlineTitle: 'ऑफ़लाइन और स्टोरेज स्थिति',
      resetDemo: 'काल्पनिक डेमो डेटा रीसेट करें',
      resetDone: 'डेमो डेटा स्थानीय रूप से पुनर्स्थापित हो गया।',
      modePregnancyHint: 'डैशबोर्ड पर गर्भावस्था ट्रैकर को प्रमुखता से दिखाएँ।',
      modeMenstrualHint: 'डैशबोर्ड पर मासिक धर्म ट्रैकर को प्रमुखता से दिखाएँ।',
      offlineDiagnosticsSubtitle: 'PWA सर्विस वर्कर और स्थानीय स्टोरेज की स्थिति।',
      connectivity: 'कनेक्टिविटी',
      localDatabase: 'स्थानीय डेटाबेस',
      serviceWorker: 'सर्विस वर्कर',
      serviceWorkerCached: 'कैश किया गया और तैयार',
      serviceWorkerSupported: 'समर्थित (कैश के लिए बिल्ड करें)',
      serviceWorkerOffline: 'ऑफ़लाइन',
      serviceWorkerUnsupported: 'समर्थित नहीं',
      storageNoteTitle: 'स्टोरेज सूचना:',
      storageEncryptedNote:
        'AES-GCM-256 एन्क्रिप्शन IndexedDB या localStorage फ़ॉलबैक में सहेजे गए स्वास्थ्य रिकॉर्ड की सुरक्षा करता है। ऑफ़लाइन उपयोग के लिए रिकॉर्ड पहचानकर्ता, समय-मुद्राएँ और लॉक सेटिंग पढ़ने योग्य रहती हैं।',
      storagePlaintextNote:
        'एन्क्रिप्शन बंद है। रिकॉर्ड ब्राउज़र स्टोरेज में बिना एन्क्रिप्शन के रखे जाते हैं। संवेदनशील जानकारी दर्ज करने से पहले पासफ़्रेज़ एन्क्रिप्शन चालू करें।',
    },
    weeklyCheckIn: {
      pageTitle: 'साप्ताहिक गर्भावस्था चेक-इन',
      editTitle: 'साप्ताहिक चेक-इन संपादित करें',
      pageSubtitle:
        'अपना मूड, ऊर्जा, नींद और व्यक्तिगत नोट्स अपने डिवाइस पर ऑफ़लाइन सहेजें।',
      historyTitle: 'साप्ताहिक चेक-इन इतिहास',
      historySubtitle: 'तिथि के अनुसार लॉग (नवीनतम सबसे पहले)।',
      loadingHistory: 'साप्ताहिक चेक-इन लोड हो रहे हैं...',
      latestCardTitle: 'नवीनतम साप्ताहिक चेक-इन',
      latestCardSubtitle: 'IndexedDB में स्थानीय रूप से सहेजा गया',
      noProfileTitle: 'पहले गर्भावस्था प्रोफ़ाइल आवश्यक है',
      noProfileBody:
        'कृपया पहले अपनी गर्भावस्था प्रोफ़ाइल बनाएं ताकि चेक-इन में अनुमानित गर्भावस्था सप्ताह दर्ज हो सके।',
      createProfileCta: 'गर्भावस्था प्रोफ़ाइल बनाएं',
      emptyHistoryTitle: 'अभी कोई साप्ताहिक चेक-इन नहीं है',
      emptyHistoryBody:
        'अपना साप्ताहिक मूड, ऊर्जा, नींद की गुणवत्ता और व्यक्तिगत नोट्स ऑफ़लाइन दर्ज करना शुरू करें।',
      logFirstCta: 'पहला चेक-इन दर्ज करें',
      logNewCta: 'नया चेक-इन दर्ज करें',
      viewHistoryCta: 'चेक-इन इतिहास देखें',
      backToPregnancyCta: 'गर्भावस्था डैशबोर्ड पर लौटें',
      checkInDateLabel: 'चेक-इन की तिथि',
      pregnancyWeekLabel: 'गणित गर्भावस्था सप्ताह',
      weekUnit: 'सप्ताह',
      moodLabel: 'मूड',
      energyLabel: 'ऊर्जा स्तर',
      sleepLabel: 'नींद की गुणवत्ता',
      symptomsLabel: 'लक्षण',
      symptomsHint:
        'लागू होने वाले विकल्प चुनें, या अन्य विकल्प हटाने के लिए "कोई नहीं" चुनें।',
      symptomDescriptionLabel: 'लक्षण विवरण (वैकल्पिक)',
      symptomDescriptionPlaceholder: 'अपने शब्दों में समय या आराम से जुड़े नोट्स लिखें...',
      notesLabel: 'व्यक्तिगत नोट्स (वैकल्पिक)',
      notesPlaceholder: 'अगली जांच के लिए प्रश्न या व्यक्तिगत नोट...',
      saveCta: 'चेक-इन सहेजें',
      updateCta: 'चेक-इन अपडेट करें',
      cancelCta: 'रद्द करें',
      editCta: 'संपादित करें',
      deleteCta: 'हटाएं',
      confirmDeleteTitle: 'क्या इस चेक-इन प्रविष्टि को हटाना है?',
      confirmDeleteCta: 'हटाने की पुष्टि करें',
      savedSuccess: 'साप्ताहिक चेक-इन स्थानीय रूप से सहेजा गया।',
      updatedSuccess: 'साप्ताहिक चेक-इन स्थानीय रूप से अपडेट किया गया।',
      deletedSuccess: 'साप्ताहिक चेक-इन हटाया गया।',
      lastCheckInDateLabel: 'अंतिम चेक-इन तिथि',
      recordedWeekLabel: 'दर्ज सप्ताह',
      disclaimer:
        'यह केवल व्यक्तिगत स्वास्थ्य ट्रैकिंग टूल है — यह चिकित्सा निदान, नैदानिक व्याख्या या दवा की सलाह प्रदान नहीं करता है।',
      validationSummary: 'कृपया चिह्नित फ़ील्ड ठीक करें:',
      errors: {
        invalidDate: 'कृपया मान्य चेक-इन तिथि दर्ज करें।',
        futureDate: 'चेक-इन तिथि भविष्य की नहीं हो सकती।',
        moodRequired: 'कृपया अपना मूड चुनें।',
        energyRequired: 'कृपया अपना ऊर्जा स्तर चुनें।',
        sleepRequired: 'कृपया अपनी नींद की गुणवत्ता चुनें।',
        symptomsRequired: 'कृपया कम से कम एक लक्षण चुनें या "कोई नहीं" चुनें।',
        duplicateDate:
          'इस तिथि के लिए चेक-इन पहले से मौजूद है। कृपया इतिहास से मौजूदा प्रविष्टि संपादित करें।',
      },
      moods: {
        happy: 'खुश',
        calm: 'शांत',
        anxious: 'चिंतित',
        sad: 'उदास',
        irritated: 'चिड़चिड़ा',
        other: 'अन्य',
      },
      energyLevels: {
        very_low: 'बहुत कम',
        low: 'कम',
        moderate: 'मध्यम',
        high: 'अधिक',
      },
      sleepQualities: {
        poor: 'खराब',
        fair: 'ठीक-ठाक',
        good: 'अच्छी',
        very_good: 'बहुत अच्छी',
      },
      symptoms: {
        nausea: 'मतली',
        fatigue: 'थकान',
        headache: 'सिरदर्द',
        back_discomfort: 'पीठ में असुविधा',
        heartburn: 'सीने में जलन',
        swelling: 'सूजन',
        other: 'अन्य',
        none: 'कोई नहीं',
      },
    },
    symptomTrends: {
      pageTitle: 'लक्षण इतिहास और रुझान',
      pageSubtitle:
        'आपके डिवाइस पर स्थानीय रूप से सहेजे गए साप्ताहिक चेक-इन का व्यक्तिगत सारांश।',
      linkLabel: 'लक्षण इतिहास और रुझान',
      filters: {
        all: 'सभी रिकॉर्ड',
        w4: 'पिछले 4 सप्ताह',
        w8: 'पिछले 8 सप्ताह',
        w12: 'पिछले 12 सप्ताह',
      },
      includedCountLabel: 'शामिल चेक-इन',
      safetyTitle: 'केवल व्यक्तिगत इतिहास दृश्य',
      safetyBody:
        'दर्ज किए गए पैटर्न केवल व्यक्तिगत लॉग हैं और ये चिकित्सा निष्कर्ष, निदान, गर्भावस्था परिणाम का अनुमान या दवा की सलाह नहीं हैं। किसी भी प्रश्न के लिए योग्य स्वास्थ्य विशेषज्ञ से परामर्श लें।',
      emptyTitle: 'अभी कोई साप्ताहिक चेक-इन दर्ज नहीं है',
      emptyBody:
        'साप्ताहिक चेक-इन सहेजने के बाद यहाँ आपके वास्तविक लॉग के आधार पर सारांश दिखाई देगा।',
      emptyHowTo:
        'नीचे "पहला चेक-इन दर्ज करें" पर टैप करें, तिथि, मूड, ऊर्जा, नींद और लक्षण चुनकर स्थानीय रूप से सहेजें।',
      filteredEmptyTitle: 'चयनित समय सीमा में कोई चेक-इन नहीं',
      filteredEmptyBody:
        'इस अवधि में कोई सहेजा गया चेक-इन नहीं मिला। कृपया बड़ी समय सीमा चुनें।',
      showAllCta: 'सभी रिकॉर्ड दिखाएं',
      insufficientTitle: 'रुझान तुलना के लिए अपर्याप्त रिकॉर्ड',
      insufficientBody:
        'इस सीमा में केवल 1 चेक-इन उपलब्ध है। नीचे उपलब्ध डेटा दिखाया गया है—समय के साथ बदलाव देखने के लिए अलग तिथियों पर कम से कम 2 चेक-इन दर्ज करें।',
      symptomFreqTitle: 'लक्षणों की आवृत्ति',
      symptomFreqSubtitle:
        'शामिल चेक-इन की संख्या और प्रतिशत ("कोई नहीं" शामिल नहीं)',
      mostFrequentLabel: 'सबसे अधिक दर्ज लक्षण',
      noSymptomsRecorded:
        'शामिल चेक-इन में कोई लक्षण दर्ज नहीं है ("कोई नहीं" चुना गया)।',
      moodTrendsTitle: 'मूड वितरण और बदलाव',
      moodTrendsSubtitle:
        'दर्ज मूड की संख्या और चेक-इन तिथियों में बदलाव',
      moodTimelineLabel: 'चेक-इन तिथियों के अनुसार मूड',
      energyTrendsTitle: 'ऊर्जा स्तर रुझान',
      energyTrendsSubtitle:
        'ऊर्जा स्तर का वितरण और समय के साथ बदलाव',
      energyTimelineLabel: 'चेक-इन तिथियों के अनुसार ऊर्जा',
      sleepHistoryTitle: 'नींद की गुणवत्ता का इतिहास',
      sleepHistorySubtitle:
        'नींद की गुणवत्ता का वितरण और तिथि-वार लॉग',
      sleepTimelineLabel: 'तिथि-वार नींद लॉग',
      checkInsUnit: 'चेक-इन',
    },
    medicines: {
      pageTitle: 'निर्धारित दवा ट्रैकर',
      pageSubtitle:
        'स्वास्थ्य विशेषज्ञ के मौजूदा प्रिस्क्रिप्शन के अनुसार अपनी दवाइयों का विवरण दर्ज करें।',
      addTitle: 'निर्धारित दवा जोड़ें',
      editTitle: 'दवा प्रविष्टि संपादित करें',
      addCta: 'दवा जोड़ें',
      saveCta: 'दवा सहेजें',
      updateCta: 'दवा अपडेट करें',
      cancelCta: 'रद्द करें',
      editCta: 'संपादित करें',
      discontinueCta: 'बंद करें',
      confirmDiscontinueTitle: 'क्या इस दवा को बंद चिह्नित करें?',
      confirmDiscontinueBody:
        'यह दवा को बंद चिह्नित करता है, जबकि इसकी प्रविष्टि और पिछली खुराक के सभी रिकॉर्ड सुरक्षित रहते हैं।',
      confirmDiscontinueCta: 'बंद करने की पुष्टि करें',
      safetyTitle: 'केवल उपयोगकर्ता द्वारा दर्ज प्रिस्क्रिप्शन जानकारी',
      safetyBody:
        'सहेली कभी दवाइयाँ नहीं लिखती, खुराक नहीं सुझाती और मात्रा की गणना नहीं करती। केवल अपने स्वास्थ्य विशेषज्ञ के मौजूदा प्रिस्क्रिप्शन से ही विवरण दर्ज करें। कोई भी खुराक अपने आप ली गई नहीं मानी जाती।',
      userRecordedBadge: 'उपयोगकर्ता-दर्ज प्रिस्क्रिप्शन',
      notificationTitle: 'ऑफ़लाइन रिमाइंडर और ब्राउज़र सूचनाएं',
      notificationLimitation:
        'रिमाइंडर आपके डिवाइस पर ऑफ़लाइन सहेजे जाते हैं। ब्राउज़र सूचनाएं केवल तभी काम करती हैं जब ब्राउज़र समर्थन करे और ऐप/ब्राउज़र खुला हो — ऐप बंद होने पर सूचना की गारंटी नहीं है।',
      notificationEnableCta: 'इन-ब्राउज़र अलर्ट सक्षम करें',
      notificationGranted: 'इन-ब्राउज़र अलर्ट सक्षम हैं (जब ऐप खुला हो)',
      notificationDenied:
        'ब्राउज़र सेटिंग्स में सूचनाएं अवरुद्ध हैं; इन-ऐप सूची ऑफ़लाइन काम करती है।',
      notificationUnsupported:
        'यहाँ ब्राउज़र सूचना API उपलब्ध नहीं है; इन-ऐप रिमाइंडर सूची ऑफ़लाइन काम करती है।',
      notificationDefault: 'इन-ब्राउज़र अलर्ट अभी सक्षम नहीं हैं।',
      upcomingTitle: 'आगामी और देय दवा रिमाइंडर',
      upcomingSubtitle: 'आपके सहेजे गए प्रिस्क्रिप्शन के समय (आज और कल)',
      upcomingEmpty:
        'आज या कल के लिए कोई निर्धारित रिमाइंडर नहीं है। खुराक ट्रैक करने के लिए रिमाइंडर समय के साथ दवा जोड़ें।',
      dashboardCardTitle: 'निर्धारित दवा रिमाइंडर',
      dashboardCardSubtitle: 'उपयोगकर्ता-दर्ज समय सारणी (ऑफ़लाइन)',
      openMedicinesCta: 'दवाइयाँ प्रबंधित करें',
      activeTab: 'सक्रिय',
      discontinuedTab: 'बंद की गई',
      activeEmpty: 'कोई सक्रिय निर्धारित दवा दर्ज नहीं है।',
      discontinuedEmpty: 'कोई बंद की गई दवा नहीं है।',
      doseHistoryTitle: 'खुराक इतिहास (तिथि-वार)',
      doseHistorySubtitle:
        'ली गई, छोड़ी गई और छूटी हुई खुराक का सुरक्षित रिकॉर्ड',
      doseHistoryEmpty: 'अभी कोई खुराक दर्ज नहीं की गई है।',
      nameLabel: 'दवा का नाम (प्रिस्क्रिप्शन से)',
      namePlaceholder: 'प्रिस्क्रिप्शन में लिखा सटीक नाम दर्ज करें',
      dosageLabel: 'खुराक निर्देश (जैसा लिखा गया है)',
      dosagePlaceholder: 'प्रिस्क्रिप्शन के अनुसार सटीक निर्देश लिखें',
      frequencyLabel: 'निर्धारित आवृत्ति',
      reminderTimesLabel: 'दैनिक रिमाइंडर समय',
      addTimeCta: 'समय जोड़ें',
      removeTimeAria: 'रिमाइंडर समय हटाएं',
      startDateLabel: 'प्रारंभ तिथि',
      endDateLabel: 'समाप्ति तिथि (वैकल्पिक)',
      clinicianLabel: 'प्रिस्क्राइब करने वाले स्वास्थ्य विशेषज्ञ (वैकल्पिक)',
      clinicianPlaceholder: 'उदा., क्लिनिक या चिकित्सक का नाम',
      notesLabel: 'प्रिस्क्रिप्शन नोट्स (वैकल्पिक)',
      notesPlaceholder: 'प्रिस्क्रिप्शन के अतिरिक्त निर्देश...',
      statusActive: 'सक्रिय',
      statusDiscontinued: 'बंद',
      dueUnloggedBadge: 'देय • दर्ज नहीं',
      upcomingBadge: 'आगामी',
      todayLabel: 'आज',
      tomorrowLabel: 'कल',
      recordedAtLabel: 'दर्ज समय',
      logPrnDoseCta: 'आवश्यकतानुसार खुराक दर्ज करें',
      validationSummary: 'सहेजने से पहले कृपया निम्न को ठीक करें:',
      errors: {
        nameRequired: 'प्रिस्क्रिप्शन से दवा का नाम आवश्यक है।',
        dosageRequired: 'प्रिस्क्रिप्शन के अनुसार खुराक निर्देश आवश्यक हैं।',
        frequencyRequired: 'कृपया निर्धारित आवृत्ति चुनें।',
        reminderTimeRequired:
          'निर्धारित दवा के लिए कम से कम एक रिमाइंडर समय जोड़ें।',
        reminderTimeInvalid: 'रिमाइंडर समय मान्य HH:MM प्रारूप में होना चाहिए।',
        startDateInvalid: 'कृपया मान्य प्रारंभ तिथि दर्ज करें।',
        endDateInvalid: 'कृपया मान्य समाप्ति तिथि दर्ज करें।',
        endDateBeforeStart: 'समाप्ति तिथि प्रारंभ तिथि से पहले नहीं हो सकती।',
        duplicateActiveMedicine:
          'इसी नाम, खुराक और प्रारंभ तिथि वाली सक्रिय दवा पहले से मौजूद है।',
      },
      frequencies: {
        once_daily: 'दिन में एक बार',
        twice_daily: 'दिन में दो बार',
        three_times_daily: 'दिन में तीन बार',
        as_needed: 'आवश्यकतानुसार (PRN)',
        custom: 'कस्टम समय',
      },
      doseActions: {
        taken: 'ली गई',
        skipped: 'छोड़ी गई',
        missed: 'छूट गई',
      },
    },
    appointments: {
      pageTitle: 'डॉक्टर विज़िट और अपॉइंटमेंट',
      pageSubtitle:
        'आगामी विज़िट, डॉक्टर से पूछने वाले प्रश्न और अपने व्यक्तिगत परामर्श नोट्स ऑफ़लाइन सहेजें।',
      addTitle: 'नया अपॉइंटमेंट जोड़ें',
      editTitle: 'अपॉइंटमेंट संपादित करें',
      addCta: 'अपॉइंटमेंट जोड़ें',
      saveCta: 'अपॉइंटमेंट सहेजें',
      updateCta: 'अपॉइंटमेंट अपडेट करें',
      cancelCta: 'रद्द करें',
      editCta: 'संपादित करें',
      markCompletedCta: 'पूर्ण चिह्नित करें',
      cancelAppointmentCta: 'विज़िट रद्द करें',
      confirmCancelTitle: 'क्या यह अपॉइंटमेंट रद्द करना है?',
      confirmCancelBody:
        'यह विज़िट को रद्द चिह्नित करके पिछले अपॉइंटमेंट में ले जाता है और आपके प्रश्न व नोट्स सुरक्षित रखता है।',
      confirmCancelCta: 'रद्द करने की पुष्टि करें',
      safetyTitle: 'केवल उपयोगकर्ता द्वारा दर्ज विज़िट नोट्स',
      safetyBody:
        'सभी अपॉइंटमेंट विवरण, टिप्पणियाँ और फॉलो-अप नोट्स आपके द्वारा व्यक्तिगत व्यवस्था के लिए दर्ज किए गए हैं — ये चिकित्सक द्वारा सत्यापित दस्तावेज़, निदान या उपचार सलाह नहीं हैं। कोई भी विज़िट अपने आप पूर्ण नहीं मानी जाती।',
      userEnteredBadge: 'उपयोगकर्ता-दर्ज रिकॉर्ड',
      upcomingTitle: 'आगामी अपॉइंटमेंट',
      upcomingSubtitle: 'तिथि और समय के अनुसार (सबसे नजदीकी पहले)',
      upcomingEmpty: 'कोई आगामी अपॉइंटमेंट निर्धारित नहीं है।',
      pastTitle: 'पिछले अपॉइंटमेंट',
      pastSubtitle: 'पूर्ण और रद्द की गई विज़िट (स्थानीय रूप से सुरक्षित)',
      pastEmpty: 'अभी कोई पिछला या रद्द अपॉइंटमेंट नहीं है।',
      datePassedStillUpcoming: 'तिथि बीत चुकी • अभी भी आगामी चिह्नित',
      dashboardCardTitle: 'अगला अपॉइंटमेंट सारांश',
      dashboardCardSubtitle: 'आगामी विज़िट रिमाइंडर और इतिहास',
      dashboardEmpty: 'अभी कोई आगामी डॉक्टर अपॉइंटमेंट दर्ज नहीं है।',
      openAppointmentsCta: 'अपॉइंटमेंट इतिहास',
      reminderToday: 'आज',
      reminderTomorrow: 'कल',
      reminderInDays: 'दिन शेष',
      reminderPastDue: 'तिथि बीत चुकी (स्थिति अपडेट करें)',
      titleLabel: 'अपॉइंटमेंट शीर्षक',
      titlePlaceholder: 'उदा., नियमित जांच विज़िट (डेमो)',
      clinicianLabel: 'चिकित्सक का नाम',
      clinicianPlaceholder: 'उदा., डॉ. कविता (डेमो)',
      clinicLabel: 'अस्पताल या क्लिनिक का नाम',
      clinicPlaceholder: 'उदा., सामुदायिक स्वास्थ्य क्लिनिक (डेमो)',
      dateLabel: 'अपॉइंटमेंट तिथि',
      timeLabel: 'अपॉइंटमेंट समय',
      locationLabel: 'स्थान',
      locationPlaceholder: 'उदा., कमरा 204 / भूतल',
      typeLabel: 'अपॉइंटमेंट प्रकार',
      contactLabel: 'संपर्क जानकारी (वैकल्पिक)',
      contactPlaceholder: 'उदा., क्लिनिक हेल्पडेस्क नंबर',
      notesLabel: 'व्यक्तिगत नोट्स (वैकल्पिक)',
      notesPlaceholder: 'साथ ले जाने वाले रिपोर्ट या सामान...',
      questionsTitle: 'डॉक्टर के लिए प्रश्न',
      questionsToggleCta: 'प्रश्न',
      questionPlaceholder: 'पूछने के लिए अपना प्रश्न लिखें...',
      addQuestionCta: 'प्रश्न जोड़ें',
      saveQuestionCta: 'सहेजें',
      discussedBadge: 'चर्चा हुई',
      unansweredBadge: 'अनुत्तरित',
      markDiscussedCta: 'चर्चा हुई चिह्नित करें',
      markUnansweredCta: 'अनुत्तरित रखें',
      unansweredPreservedLabel: 'अनुत्तरित सुरक्षित',
      questionsEmpty: 'इस अपॉइंटमेंट के लिए अभी कोई प्रश्न नहीं जोड़ा गया है।',
      consultationTitle: 'परामर्श नोट्स',
      consultationToggleCta: 'परामर्श नोट्स',
      consultationNotice:
        'केवल उपयोगकर्ता द्वारा दर्ज विज़िट सारांश — सत्यापित चिकित्सकीय दस्तावेज़ नहीं।',
      summaryLabel: 'परामर्श सारांश',
      summaryPlaceholder: 'विज़िट में हुई चर्चा का संक्षिप्त सारांश...',
      observationsLabel: 'चिकित्सक द्वारा साझा टिप्पणियाँ (उपयोगकर्ता-दर्ज)',
      observationsPlaceholder: 'विज़िट के दौरान आपके साथ साझा किए गए बिंदु...',
      recommendationsLabel: 'उपयोगकर्ता द्वारा दर्ज सुझाव',
      recommendationsPlaceholder: 'सामान्य सलाह या अगले कदम जो आपने नोट किए...',
      followUpLabel: 'फॉलो-अप निर्देश',
      followUpPlaceholder: 'अगली विज़िट से पहले के नोट्स...',
      nextDateLabel: 'अगला अपॉइंटमेंट तिथि (वैकल्पिक)',
      saveConsultationCta: 'परामर्श नोट्स सहेजें',
      consultationSaved: 'परामर्श नोट्स स्थानीय रूप से सहेजे गए।',
      validationSummary: 'सहेजने से पहले कृपया निम्न को ठीक करें:',
      errors: {
        titleRequired: 'अपॉइंटमेंट शीर्षक आवश्यक है।',
        clinicianRequired: 'चिकित्सक का नाम आवश्यक है।',
        clinicRequired: 'अस्पताल या क्लिनिक का नाम आवश्यक है।',
        dateInvalid: 'कृपया मान्य अपॉइंटमेंट तिथि दर्ज करें।',
        timeInvalid: 'कृपया मान्य अपॉइंटमेंट समय (HH:MM) दर्ज करें।',
        locationRequired: 'स्थान आवश्यक है।',
        typeInvalid: 'कृपया मान्य अपॉइंटमेंट प्रकार चुनें।',
        duplicateAppointment:
          'इस शीर्षक, तिथि और समय का एक सक्रिय अपॉइंटमेंट पहले से मौजूद है।',
        nextDateInvalid: 'कृपया अगली अपॉइंटमेंट की मान्य तिथि दर्ज करें।',
        nextDateBeforeVisit:
          'अगली अपॉइंटमेंट तिथि वर्तमान विज़िट तिथि से पहले नहीं हो सकती।',
        notesEmpty: 'सहेजने से पहले कम से कम एक परामर्श नोट फ़ील्ड भरें।',
        questionRequired: 'कृपया प्रश्न दर्ज करें (कम से कम 2 अक्षर)।',
      },
      types: {
        routine_anc: 'नियमित ANC जांच',
        ultrasound_scan: 'स्कैन / अल्ट्रासाउंड विज़िट',
        lab_visit: 'लैब / स्क्रीनिंग विज़िट',
        consultation: 'सामान्य परामर्श',
        follow_up: 'फॉलो-अप विज़िट',
        other: 'अन्य',
      },
      statuses: {
        upcoming: 'आगामी',
        completed: 'पूर्ण',
        cancelled: 'रद्द',
      },
    },
    healthReport: {
      pageTitle: 'गर्भावस्था स्वास्थ्य रिपोर्ट',
      pageSubtitle:
        'केवल आपके सहेजे गए रिकॉर्ड का उपयोग करके ऑफ़लाइन प्रिंट करने योग्य सारांश और स्थानीय JSON बैकअप बनाएं।',
      navCta: 'स्वास्थ्य रिपोर्ट',
      backToPregnancyCta: 'गर्भावस्था पेज पर वापस जाएं',
      reportDocumentTitle: 'सहेली ऑफ़लाइन — गर्भावस्था स्वास्थ्य सारांश',
      generatedDateLabel: 'रिपोर्ट बनाने की तिथि',
      reportingPeriodLabel: 'रिपोर्टिंग अवधि',
      allRecordsPeriod: 'सभी उपलब्ध रिकॉर्ड',
      customPeriodRange: '{start} से {end}',
      refreshCta: 'नवीनतम डेटा रीफ़्रेश करें',
      printPdfCta: 'प्रिंट / PDF सहेजें',
      exportJsonCta: 'JSON बैकअप निर्यात करें',
      plainExportWarning:
        'इस रिपोर्ट या JSON फ़ाइल में संवेदनशील स्वास्थ्य जानकारी हो सकती है और इसे सहेली ऑफ़लाइन एन्क्रिप्ट नहीं करता। आगे तभी बढ़ें जब आपको फ़ाइल के सहेजे जाने के स्थान पर भरोसा हो।',
      exportSuccess: 'स्थानीय JSON बैकअप डाउनलोड हो गया।',
      printHint:
        'सुझाव: ऑफ़लाइन PDF कॉपी सहेजने के लिए ब्राउज़र प्रिंट संवाद में "Save as PDF" चुनें।',
      localPrivacyNote:
        'आपके डिवाइस पर पूरी तरह ऑफ़लाइन तैयार। कोई भी रिकॉर्ड अपलोड नहीं किया जाता।',
      nonDiagnosticTitle: 'व्यक्तिगत रिकॉर्ड सारांश — चिकित्सा निदान नहीं',
      nonDiagnosticBody:
        'यह रिपोर्ट केवल सहेली ऑफ़लाइन में स्थानीय रूप से सहेजे गए उपयोगकर्ता-दर्ज रिकॉर्ड दिखाती है। यह निदान नहीं करती, गर्भावस्था के परिणाम की भविष्यवाणी नहीं करती, और न ही उपचार या दवा की सलाह देती है। अनुपलब्ध अनुभाग खाली दर्शाए जाते हैं और उन्हें नकारात्मक परिणाम नहीं माना जाता।',
      userEnteredLabel: 'उपयोगकर्ता द्वारा दर्ज जानकारी',
      userEnteredPrescriptionBadge: 'उपयोगकर्ता द्वारा दर्ज नुस्खा जानकारी',
      userEnteredConsultationBadge:
        'उपयोगकर्ता द्वारा दर्ज विज़िट नोट्स (चिकित्सक-सत्यापित नहीं)',
      filterTitle: 'तिथि-सीमा फ़िल्टर',
      presets: {
        all: 'सभी उपलब्ध रिकॉर्ड',
        w4: 'पिछले 4 सप्ताह',
        w8: 'पिछले 8 सप्ताह',
        w12: 'पिछले 12 सप्ताह',
        custom: 'कस्टम तिथि सीमा',
      },
      fromDateLabel: 'प्रारंभ तिथि',
      toDateLabel: 'अंतिम तिथि',
      errors: {
        invalidCustomDates: 'कृपया मान्य प्रारंभ और अंतिम तिथियां दर्ज करें।',
        customEndBeforeStart: 'अंतिम तिथि प्रारंभ तिथि से पहले नहीं हो सकती।',
      },
      emptyAllTitle: 'कोई सहेजा गया गर्भावस्था या विज़िट रिकॉर्ड नहीं मिला',
      emptyAllBody:
        'पहले गर्भावस्था प्रोफ़ाइल बनाएं, साप्ताहिक जांच दर्ज करें, नुस्खे जोड़ें या डॉक्टर की मुलाक़ात सहेजें। यह रिपोर्ट कभी भी काल्पनिक स्वास्थ्य रिकॉर्ड नहीं बनाती।',
      sectionA: 'A. गर्भावस्था प्रोफ़ाइल',
      sectionB: 'B. गर्भावस्था प्रगति',
      sectionC: 'C. साप्ताहिक जांच इतिहास',
      sectionD: 'D. लक्षण रुझान',
      sectionE: 'E. नुस्खा रिकॉर्ड',
      sectionF: 'F. दवा खुराक इतिहास',
      sectionG: 'G. डॉक्टर अपॉइंटमेंट',
      sectionH: 'H. स्वास्थ्य विशेषज्ञ के लिए प्रश्न',
      profileUnavailable:
        'गर्भावस्था प्रोफ़ाइल अभी उपलब्ध नहीं है। कोई प्रोफ़ाइल विवरण नहीं बनाया गया।',
      fullNameLabel: 'पूरा नाम',
      dobLabel: 'जन्म तिथि',
      bloodGroupLabel: 'रक्त समूह',
      emergencyContactLabel: 'आपातकालीन संपर्क',
      lmpDateLabel: 'अंतिम मासिक धर्म (LMP)',
      lmpEddLabel: 'LMP-अनुमानित प्रसव तिथि',
      clinicianEddLabel: 'चिकित्सक द्वारा दी गई प्रसव तिथि',
      activeDatingMethodLabel: 'सक्रिय गणना विधि',
      datingMethodLmp: 'LMP से अनुमानित (+280 दिन)',
      datingMethodClinician: 'चिकित्सक द्वारा दी गई प्रसव तिथि',
      notProvidedLabel: 'दर्ज नहीं किया गया',
      profileNotesLabel: 'प्रोफ़ाइल नोट्स',
      gestationalAgeLabel: 'वर्तमान गर्भावधि',
      weeksDaysFormat: '{weeks} सप्ताह {days} दिन',
      trimesterLabel: 'वर्तमान तिमाही',
      trimester1: 'पहली तिमाही (0–13 सप्ताह)',
      trimester2: 'दूसरी तिमाही (14–27 सप्ताह)',
      trimester3: 'तीसरी तिमाही (28+ सप्ताह)',
      activeEddLabel: 'सक्रिय अनुमानित प्रसव तिथि',
      daysRemainingLabel: 'अनुमानित शेष दिन',
      daysPastDueLabel: 'अनुमानित तिथि के बाद बीते दिन',
      calculationDisclaimer:
        'अनुमानित तिथियां और गर्भावधि ऊपर दिखाई गई सक्रिय गणना विधि पर आधारित केवल सूचनात्मक अनुमान हैं, चिकित्सा पुष्टि नहीं।',
      checkInsEmpty: 'इस रिपोर्टिंग अवधि में कोई साप्ताहिक जांच दर्ज नहीं है।',
      dateCol: 'तिथि',
      weekCol: 'दर्ज सप्ताह',
      moodCol: 'मनोस्थिति',
      energyCol: 'ऊर्जा',
      sleepCol: 'नींद',
      symptomsCol: 'लक्षण',
      notesCol: 'उपयोगकर्ता नोट्स',
      trendsEmpty:
        'इस रिपोर्टिंग अवधि में कोई जांच नहीं है, इसलिए लक्षण रुझान उपलब्ध नहीं हैं।',
      includedCheckInsLabel: 'शामिल जांचें',
      symptomFreqHeading: 'दर्ज लक्षण ("कोई नहीं" को छोड़कर)',
      moodDistHeading: 'मनोस्थिति वितरण',
      energyDistHeading: 'ऊर्जा स्तर वितरण',
      sleepDistHeading: 'नींद गुणवत्ता वितरण',
      medicinesEmpty:
        'इस रिपोर्टिंग अवधि के लिए कोई उपयोगकर्ता-दर्ज नुस्खा रिकॉर्ड नहीं मिला।',
      medicineCol: 'दवा',
      dosageCol: 'सटीक खुराक',
      frequencyCol: 'आवृत्ति',
      datesCol: 'प्रारंभ / अंत',
      statusCol: 'स्थिति',
      doseLogsEmpty: 'इस रिपोर्टिंग अवधि के लिए कोई दवा खुराक रिकॉर्ड नहीं मिला।',
      doseScheduledCol: 'निर्धारित समय',
      doseSnapshotCol: 'दर्ज स्नैपशॉट',
      doseActionCol: 'कार्रवाई',
      doseRecordedAtCol: 'दर्ज समय',
      appointmentsEmpty:
        'इस रिपोर्टिंग अवधि में कोई डॉक्टर अपॉइंटमेंट दर्ज नहीं है।',
      upcomingAppointmentsHeading: 'आगामी अपॉइंटमेंट',
      pastAppointmentsHeading: 'पिछले और पूर्ण अपॉइंटमेंट',
      clinicianClinicLabel: 'चिकित्सक और क्लिनिक',
      locationLabel: 'स्थान',
      consultationNotesHeading: 'परामर्श नोट्स',
      summaryFieldLabel: 'सारांश',
      observationsFieldLabel: 'चिकित्सक के अवलोकन (उपयोगकर्ता-दर्ज)',
      recommendationsFieldLabel: 'सुझाव (उपयोगकर्ता-दर्ज)',
      followUpFieldLabel: 'फॉलो-अप निर्देश',
      nextVisitFieldLabel: 'अगली अपॉइंटमेंट तिथि',
      questionsEmpty:
        'इस रिपोर्टिंग अवधि के लिए कोई प्रश्न दर्ज नहीं किया गया।',
      unansweredHeading: 'अउत्तरित / लंबित प्रश्न',
      discussedHeading: 'पहले से चर्चित चिह्नित प्रश्न',
      questionAppointmentLabel: 'अपॉइंटमेंट',
    },
    storageErrors: {
      quotaExceeded:
        'डिवाइस स्टोरेज भर गया है। कृपया कुछ स्थान खाली करें और फिर से सहेजने का प्रयास करें। आपका डेटा अभी स्क्रीन पर सुरक्षित है।',
      saveFailed:
        'स्थानीय स्टोरेज में परिवर्तन सहेजे नहीं जा सके। कृपया पुनः प्रयास करें।',
      loadFailed: 'डिवाइस स्टोरेज से सहेजे गए रिकॉर्ड लोड नहीं हो सके।',
      localFallbackActive:
        'इस ब्राउज़र सत्र में IndexedDB अनुपलब्ध है। localStorage फ़ॉलबैक का उपयोग किया जा रहा है।',
      dismiss: 'बंद करें',
    },
    security: {
      sectionTitle: 'गोपनीयता और सुरक्षा',
      sectionSubtitle:
        'वैकल्पिक स्थानीय AES-GCM-256 एन्क्रिप्शन, ऐप लॉक, एन्क्रिप्टेड बैकअप और पूर्ण डेटा मिटाने के विकल्प।',
      encryptionStatusLabel: 'स्थानीय एन्क्रिप्शन',
      statusEncrypted: 'एन्क्रिप्टेड (AES-GCM-256)',
      statusDisabled: 'सक्षम नहीं है (सादा स्टोरेज)',
      statusMigrating: 'माइग्रेशन अधूरा है (पुनः शुरू करें)',
      lockStatusLabel: 'लॉक स्थिति',
      statusLocked: 'लॉक है',
      statusUnlocked: 'अनलॉक है',
      statusNotApplicable: 'बंद (कोई पासफ़्रेज़ सेट नहीं)',
      lastBackupLabel: 'अंतिम एन्क्रिप्टेड बैकअप',
      neverBackedUp: 'अभी तक कोई एन्क्रिप्टेड बैकअप निर्यात नहीं हुआ',
      autoLockLabel: 'निष्क्रियता के बाद ऑटो-लॉक',
      autoLockOptions: {
        m1: '1 मिनट',
        m5: '5 मिनट',
        m10: '10 मिनट',
        m15: '15 मिनट',
        m30: '30 मिनट',
        never: 'बंद (केवल मैन्युअल लॉक)',
      },
      enableEncryptionCta: 'पासफ़्रेज़ एन्क्रिप्शन सेट करें',
      setupTitle: 'स्थानीय वॉल्ट पासफ़्रेज़ बनाएं',
      setupSubtitle:
        'Web Crypto PBKDF2 + AES-GCM-256 का उपयोग करके आपके डिवाइस पर सहेजी गई गर्भावस्था प्रोफ़ाइल, जांच, दवाइयाँ, अपॉइंटमेंट और स्वास्थ्य रिकॉर्ड एन्क्रिप्ट करता है।',
      createPassphraseLabel: 'नया पासफ़्रेज़ (कम से कम 8 अक्षर)',
      confirmPassphraseLabel: 'पासफ़्रेज़ की पुष्टि करें',
      passphrasePlaceholder: 'एक मजबूत पासफ़्रेज़ दर्ज करें जिसे आप याद रख सकें',
      passphraseHint:
        'आपका पासफ़्रेज़ कहीं भी सहेजा नहीं जाता। भूल जाने पर एन्क्रिप्टेड रिकॉर्ड पुनर्प्राप्त नहीं हो सकते।',
      submitEnableCta: 'मौजूदा रिकॉर्ड एन्क्रिप्ट करें',
      cancelCta: 'रद्द करें',
      migratingStatus: 'स्थानीय रिकॉर्ड एन्क्रिप्ट और सत्यापित किए जा रहे हैं...',
      migrationSuccess: 'स्थानीय स्वास्थ्य रिकॉर्ड अब AES-GCM-256 से एन्क्रिप्ट हैं।',
      migrationInterruptedTitle: 'अधूरा एन्क्रिप्शन माइग्रेशन मिला',
      migrationInterruptedBody:
        'पिछला एन्क्रिप्शन सेटअप पूरा होने से पहले रुक गया था। आपके मौजूदा रिकॉर्ड सुरक्षित हैं—सत्यापन पूरा करने के लिए पासफ़्रेज़ दर्ज करें।',
      retryMigrationCta: 'एन्क्रिप्शन माइग्रेशन पूरा करें',
      unlockTitle: 'सहेली ऑफ़लाइन लॉक है',
      unlockSubtitle:
        'मेमोरी में डिक्रिप्शन कुंजी बनाने के लिए अपना पासफ़्रेज़ दर्ज करें। कोई डेटा बाहर नहीं भेजा जाता।',
      unlockPassphraseLabel: 'वॉल्ट पासफ़्रेज़',
      unlockCta: 'स्थानीय रिकॉर्ड अनलॉक करें',
      unlockingStatus: 'कुंजी बनाई जा रही है और रिकॉर्ड सत्यापित हो रहे हैं...',
      lockNowCta: 'ऐप लॉक करें',
      lockedSidebarName: 'लॉक्ड वॉल्ट',
      lockedWelcomeNotice: 'अपने स्वास्थ्य मॉड्यूल खोलने के लिए ऐप अनलॉक करें।',
      privacyExplainTitle: 'स्थानीय एन्क्रिप्शन और गोपनीयता कैसे काम करते हैं',
      privacyExplainBody:
        'सक्षम होने पर संवेदनशील स्वास्थ्य रिकॉर्ड ब्राउज़र स्टोरेज में PBKDF2-SHA256 (310,000 राउंड) और प्रत्येक रिकॉर्ड के लिए अलग रैंडम IV से एन्क्रिप्ट रहते हैं। रिकॉर्ड ID, टाइमस्टैम्प और गैर-संवेदनशील लॉक सेटिंग्स पठनीय रहती हैं।',
      memoryCaveat:
        'नोट: अनलॉक रहने के दौरान डिक्रिप्टेड डेटा ब्राउज़र मेमोरी में रहता है और लॉक करने पर साफ़ किया जाता है, लेकिन सभी ब्राउज़र इंजनों में तुरंत मेमोरी मिटने की गारंटी नहीं होती।',
      backupTitle: 'एन्क्रिप्टेड बैकअप और रीस्टोर',
      backupSubtitle:
        'पासफ़्रेज़ से सुरक्षित एन्क्रिप्टेड बैकअप फ़ाइल बनाएं या पुराने बैकअप से ऑफ़लाइन रीस्टोर करें।',
      backupPassphraseLabel: 'बैकअप पासफ़्रेज़ (कम से कम 8 अक्षर)',
      backupPassphraseConfirmLabel: 'बैकअप पासफ़्रेज़ की पुष्टि करें',
      exportEncryptedCta: 'एन्क्रिप्टेड बैकअप निर्यात करें',
      exportPlaintextJsonCta: 'सादा JSON निर्यात करें (बिना एन्क्रिप्शन)',
      exportPlaintextWarning:
        'सादा JSON इस डिवाइस पर कोई भी पढ़ सकता है। संभव हो तो एन्क्रिप्टेड बैकअप चुनें।',
      exportBackupSuccess: 'एन्क्रिप्टेड बैकअप फ़ाइल स्थानीय रूप से डाउनलोड हो गई।',
      restoreTitle: 'एन्क्रिप्टेड बैकअप से रीस्टोर करें',
      restoreSubtitle:
        'मौजूदा रिकॉर्ड बदलने से पहले बैकअप को डिक्रिप्ट करके पूर्वावलोकन देखें।',
      backupFileLabel: 'एन्क्रिप्टेड बैकअप फ़ाइल चुनें (.json)',
      importPassphraseLabel: 'बैकअप फ़ाइल पासफ़्रेज़',
      decryptPreviewCta: 'डिक्रिप्ट करें और पूर्वावलोकन देखें',
      previewTitle: 'बैकअप पूर्वावलोकन तैयार — डेटा बदलने से पहले पुष्टि करें',
      previewExportedAt: 'निर्यात तिथि',
      previewProfile: 'गर्भावस्था प्रोफ़ाइल',
      previewNone: 'कोई नहीं',
      previewCheckIns: 'साप्ताहिक जांच',
      previewMedicines: 'दर्ज दवाइयाँ',
      previewDoseLogs: 'खुराक लॉग',
      previewAppointments: 'डॉक्टर अपॉइंटमेंट',
      previewQuestions: 'डॉक्टर से प्रश्न',
      previewRecords: 'स्वास्थ्य रिकॉर्ड',
      replaceWarning:
        'रीस्टोर करने पर स्थानीय स्टोरेज के सभी मौजूदा रिकॉर्ड ऊपर दिखाए गए बैकअप से बदल जाएंगे।',
      confirmReplaceLabel:
        'मैं समझती हूँ कि इससे मेरे मौजूदा स्थानीय रिकॉर्ड बदल जाएंगे।',
      confirmRestoreCta: 'पुष्टि करें और रीस्टोर करें',
      cancelRestoreCta: 'आयात रद्द करें',
      restoreSuccess: 'बैकअप सत्यापित होकर स्थानीय रूप से रीस्टोर हो गया।',
      clearAllTitle: 'सभी उपयोगकर्ता डेटा साफ़ करें',
      clearAllDesc:
        'ऑफ़लाइन PWA को इंस्टॉल रखते हुए इस डिवाइस से सभी उपयोगकर्ता स्वास्थ्य रिकॉर्ड, प्रोफ़ाइल, दवाइयाँ, अपॉइंटमेंट और एन्क्रिप्शन सेटिंग्स स्थायी रूप से हटाएं।',
      clearAllDetails:
        'हटाएगा: गर्भावस्था प्रोफ़ाइल, साप्ताहिक जांच, लक्षण, दवाइयाँ, खुराक लॉग, अपॉइंटमेंट, प्रश्न, स्वास्थ्य रिकॉर्ड, फ़ॉलबैक डेटा और एन्क्रिप्शन मेटाडेटा।',
      clearAllCta: 'सभी उपयोगकर्ता डेटा साफ़ करें',
      clearAllConfirmTitle: 'क्या सभी उपयोगकर्ता डेटा स्थायी रूप से हटाएं?',
      clearAllConfirmBody:
        'यह इस डिवाइस के IndexedDB और localStorage से सभी सहेजे गए स्वास्थ्य रिकॉर्ड और एन्क्रिप्शन मेटाडेटा हटा देता है। इंस्टॉल PWA सुरक्षित रहेगा।',
      clearAllConfirmCta: 'हाँ, सभी उपयोगकर्ता डेटा हटाएं',
      clearAllSuccess:
        'सभी उपयोगकर्ता स्वास्थ्य रिकॉर्ड और एन्क्रिप्शन मेटाडेटा साफ़ कर दिए गए।',
      clearAllFailed: 'स्थानीय डेटा पूरी तरह साफ़ नहीं हो सका। पुनः प्रयास करें।',
      errors: {
        passphraseMinLength: 'पासफ़्रेज़ कम से कम 8 अक्षरों का होना चाहिए।',
        passphraseMismatch: 'दोनों पासफ़्रेज़ मेल नहीं खाते।',
        wrongPassphrase: 'गलत पासफ़्रेज़। कृपया पुनः प्रयास करें।',
        cryptoUnsupported:
          'इस ब्राउज़र में Web Crypto API उपलब्ध नहीं है।',
        migrationFailed:
          'एन्क्रिप्शन माइग्रेशन पूरा नहीं हुआ। आपके मूल रिकॉर्ड सुरक्षित रखे गए हैं।',
        backupPassphraseRequired:
          'कम से कम 8 अक्षरों का बैकअप पासफ़्रेज़ दर्ज करें।',
        invalidBackupFile:
          'चयनित बैकअप फ़ाइल अमान्य, क्षतिग्रस्त या असंगत है।',
        wrongBackupPassphrase:
          'बैकअप डिक्रिप्ट नहीं हो सका। पासफ़्रेज़ और फ़ाइल की अखंडता जांचें।',
        confirmReplaceRequired:
          'मौजूदा रिकॉर्ड बदलने से पहले कृपया पुष्टि बॉक्स चुनें।',
        selectFileFirst: 'कृपया पहले एक बैकअप फ़ाइल चुनें।',
      },
    },
  },
  kn: {
    appName: 'ಸಹೇಲಿ ಆಫ್‌ಲೈನ್',
    tagline: 'ಖಾಸಗಿ ಮಹಿಳಾ ಆರೋಗ್ಯ ಸಂಗಾತಿ',
    nav: {
      welcome: 'ಸ್ವಾಗತ',
      dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      pregnancy: 'ಗರ್ಭಧಾರಣೆ',
      menstrual: 'ಋತುಚಕ್ರ',
      medicines: 'ಔಷಧಿಗಳು',
      appointments: 'ಭೇಟಿಗಳು',
      report: 'ವರದಿ',
      records: 'ದಾಖಲೆಗಳು',
      assistant: 'ಸಹಾಯಕ',
      settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    },
    accessibility: {
      desktopNavigation: 'ಡೆಸ್ಕ್‌ಟಾಪ್ ನ್ಯಾವಿಗೇಶನ್',
      mobileNavigation: 'ಮೊಬೈಲ್ ಕೆಳಭಾಗದ ನ್ಯಾವಿಗೇಶನ್',
      languageSelection: 'ಭಾಷೆ ಆಯ್ಕೆ',
      languageSwitcher: 'ಭಾಷೆ ಬದಲಾಯಿಸಿ',
      editQuestion: 'ಪ್ರಶ್ನೆಯ ಪಠ್ಯ ಸಂಪಾದಿಸಿ',
      sendMessage: 'ಸಂದೇಶ ಕಳುಹಿಸಿ',
      assistantInput: 'ಮಾಹಿತಿಗಾಗಿ ಪ್ರಶ್ನೆ ಕೇಳಿ',
      assistantPlaceholder: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್, ನೀರು ಸೇವನೆ ಅಥವಾ ಚಕ್ರ ಟ್ರ್ಯಾಕಿಂಗ್ ಕುರಿತು ಕೇಳಿ…',
      previousWeek: 'ಹಿಂದಿನ ವಾರ',
      nextWeek: 'ಮುಂದಿನ ವಾರ',
      decreaseWater: 'ನೀರಿನ ಗ್ಲಾಸ್‌ಗಳನ್ನು ಕಡಿಮೆ ಮಾಡಿ',
      increaseWater: 'ನೀರಿನ ಗ್ಲಾಸ್‌ಗಳನ್ನು ಹೆಚ್ಚಿಸಿ',
      pregnancyTimelineProgress: 'ಗರ್ಭಧಾರಣೆಯ ಕಾಲರೇಖೆಯ ಅಂದಾಜು ಪ್ರಗತಿ',
      timelineFilter: 'ತ್ರೈಮಾಸಿಕದ ಪ್ರಕಾರ ಕಾಲರೇಖೆ ಫಿಲ್ಟರ್ ಮಾಡಿ',
      pregnancyWeeks: 'ಗರ್ಭಧಾರಣೆಯ ವಾರಗಳು 1 ರಿಂದ 40',
      dateRangeFilter: 'ದಿನಾಂಕ ವ್ಯಾಪ್ತಿ ಫಿಲ್ಟರ್',
    },
    healthRecords: {
      title: 'ಸ್ಥಳೀಯ ಆರೋಗ್ಯ ದಾಖಲೆಗಳು',
      subtitle: 'ಮಾದರಿ ಆರೋಗ್ಯ ದಾಖಲೆಗಳನ್ನು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ. ಕಾಲ್ಪನಿಕ ಟಿಪ್ಪಣಿಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿ.',
      closeForm: 'ಫಾರ್ಮ್ ಮುಚ್ಚಿ',
      addSampleNote: 'ಮಾದರಿ ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ',
      newNoteTitle: 'ಹೊಸ ಆಫ್‌ಲೈನ್ ಆರೋಗ್ಯ ಟಿಪ್ಪಣಿ',
      newNoteSubtitle: 'ಈ ಸಾಧನದಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ (ಡೆಮೊ ಸಂಗ್ರಹಣೆ).',
      entryTitle: 'ದಾಖಲೆಯ ಶೀರ್ಷಿಕೆ',
      titlePlaceholder: 'ಉದಾ., ಬೆಳಗಿನ ನಡಿಗೆ ಮತ್ತು ವಿಶ್ರಾಂತಿ ಟಿಪ್ಪಣಿ',
      category: 'ವರ್ಗ',
      categoryAll: 'ಎಲ್ಲಾ',
      categoryCheckupNote: 'ಪರಿಶೀಲನೆ ಟಿಪ್ಪಣಿ',
      categoryPersonalLog: 'ವೈಯಕ್ತಿಕ ದಾಖಲೆ',
      categoryWellnessSummary: 'ಆರೋಗ್ಯ ಸಾರಾಂಶ',
      categoryMeasurement: 'ಅಳತೆ',
      localEntryTag: 'ಸ್ಥಳೀಯ ನಮೂದು',
      summaryLabel: 'ಸಾರಾಂಶ ಟಿಪ್ಪಣಿ',
      summaryWarning: 'ನಿಜವಾದ ರೋಗಿಯ ಗುರುತಿನ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸಬೇಡಿ.',
      summaryPlaceholder: 'ಸಂಕ್ಷಿಪ್ತ ವೈಯಕ್ತಿಕ ಅಥವಾ ಮಾದರಿ ಆರೋಗ್ಯ ದಾಖಲೆಯನ್ನು ಬರೆಯಿರಿ…',
      cancel: 'ರದ್ದುಮಾಡಿ',
      saveOffline: 'ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಉಳಿಸಿ',
      searchPlaceholder: 'ಸ್ಥಳೀಯ ದಾಖಲೆಗಳನ್ನು ಹುಡುಕಿ…',
      searchLabel: 'ಸ್ಥಳೀಯ ದಾಖಲೆಗಳನ್ನು ಹುಡುಕಿ',
      emptyState: 'ಹೊಂದಾಣಿಕೆಯ ಸ್ಥಳೀಯ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
    },
    menstrualTracker: {
      trackerTitle: 'ಋತುಚಕ್ರ ಆರೋಗ್ಯ ಟ್ರ್ಯಾಕರ್',
      cycleDay: 'ಚಕ್ರದ ದಿನ',
      phase: 'ಹಂತ',
      lastCycleStart: 'ಹಿಂದಿನ ಚಕ್ರದ ಆರಂಭ (ಡೆಮೊ)',
      estimatedNextStart: 'ಮುಂದಿನ ಆರಂಭದ ಅಂದಾಜು',
      averageCycleLength: 'ಸರಾಸರಿ ಚಕ್ರದ ಅವಧಿ',
      days: 'ದಿನಗಳು',
      period: 'ಋತುಸ್ರಾವ',
      calendarProgress: 'ಚಕ್ರ ಕ್ಯಾಲೆಂಡರ್ ಪ್ರಗತಿ',
      dayOf: 'ಒಟ್ಟು {total} ದಿನಗಳಲ್ಲಿ {day}ನೇ ದಿನ',
      flowTitle: 'ರಕ್ತಸ್ರಾವದ ತೀವ್ರತೆ ದಾಖಲೆ',
      flowSubtitle: 'ಇಂದಿನ ಸ್ಥಳೀಯ ದಾಖಲೆಯನ್ನು ಬದಲಾಯಿಸಲು ಟ್ಯಾಪ್ ಮಾಡಿ',
      flow: { None: 'ಇಲ್ಲ', Light: 'ಕಡಿಮೆ', Moderate: 'ಮಧ್ಯಮ', Heavy: 'ಹೆಚ್ಚು' },
      wellnessTitle: 'ವೈಯಕ್ತಿಕ ಆರೋಗ್ಯ ಟ್ಯಾಗ್‌ಗಳು',
      wellnessSubtitle: 'ಆಫ್‌ಲೈನ್ ದಾಖಲೆಗೆ ಟಿಪ್ಪಣಿಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      wellnessTags: {
        mildFatigue: 'ಸೌಮ್ಯ ಆಯಾಸ',
        hydrationFocus: 'ನೀರು ಸೇವನೆಗೆ ಗಮನ',
        lowerBackAche: 'ಕೆಳ ಬೆನ್ನಿನ ನೋವು',
        balancedEnergy: 'ಸಮತೋಲಿತ ಶಕ್ತಿ',
        restNeeded: 'ವಿಶ್ರಾಂತಿ ಅಗತ್ಯ',
        lightCramps: 'ಸೌಮ್ಯ ಸೆಳೆತ',
      },
      phaseReferenceTitle: 'ಚಕ್ರದ ಹಂತಗಳ ಮಾಹಿತಿ',
      phaseReferenceSubtitle: 'ಮಾಹಿತಿಗಾಗಿ ಕ್ಯಾಲೆಂಡರ್ ಮಾರ್ಗದರ್ಶಿ (ವೈದ್ಯಕೀಯ ಮೌಲ್ಯಮಾಪನವಲ್ಲ)',
      phases: {
        Menstrual: { label: 'ಋತುಸ್ರಾವ', range: 'ದಿನಗಳು 1–5', description: 'ಋತುಸ್ರಾವದ ದಿನಗಳು; ವಿಶ್ರಾಂತಿ, ಆರಾಮ ಮತ್ತು ವೈಯಕ್ತಿಕ ಹರಿವಿನ ಟಿಪ್ಪಣಿಗಳಿಗೆ ಗಮನ ಕೊಡಿ.' },
        Follicular: { label: 'ಫಾಲಿಕ್ಯುಲರ್', range: 'ದಿನಗಳು 6–13', description: 'ಋತುಸ್ರಾವದ ನಂತರದಿಂದ ಚಕ್ರದ ಮಧ್ಯದವರೆಗಿನ ಹಂತ.' },
        Ovulatory: { label: 'ಅಂಡೋತ್ಸರ್ಗ', range: 'ದಿನಗಳು 14–16', description: 'ಕ್ಯಾಲೆಂಡರ್ ಅರಿವಿಗಾಗಿ ಗಮನಿಸುವ ಚಕ್ರದ ಮಧ್ಯದ ಅವಧಿ.' },
        Luteal: { label: 'ಲ್ಯೂಟಿಯಲ್', range: 'ದಿನಗಳು 17–28', description: 'ಋತುಸ್ರಾವದ ಪೂರ್ವದ ಹಂತ; ಮನಸ್ಥಿತಿ, ನಿದ್ರೆ ಮತ್ತು ಶಕ್ತಿಯ ಮಾದರಿಗಳನ್ನು ದಾಖಲಿಸಿ.' },
      },
    },
    status: {
      loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ…',
      online: 'ಆನ್‌ಲೈನ್ • ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ',
      offline: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್ • ಸ್ಥಳೀಯವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿದೆ',
      compactOnline: 'ಆನ್‌ಲೈನ್',
      compactOffline: 'ಆಫ್‌ಲೈನ್',
      offlineReady: 'ಆಫ್‌ಲೈನ್ ಸಿದ್ಧವಾಗಿದೆ',
      localOnly: 'ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ',
      demoBadge: 'ಕಾಲ್ಪನಿಕ ಡೆಮೊ ಡೇಟಾ',
    },
    welcomePage: {
      badge: 'ಆಫ್‌ಲೈನ್-ಫಸ್ಟ್ PWA • ಹಂತ 1',
      heroTitle: 'ಗರ್ಭಧಾರಣೆ ಮತ್ತು ಋತುಚಕ್ರದ ಆರೈಕೆ — ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದಿದ್ದರೂ ಸಹ.',
      heroSubtitle:
        'ಸಹೇಲಿ ಆಫ್‌ಲೈನ್ ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಆರೋಗ್ಯ ಟಿಪ್ಪಣಿಗಳು, ಗರ್ಭಧಾರಣೆಯ ಹಂತಗಳು ಮತ್ತು ಋತುಚಕ್ರದ ಕ್ಯಾಲೆಂಡರ್ ಅನ್ನು ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಸುರಕ್ಷಿತವಾಗಿಡುತ್ತದೆ.',
      startButton: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೆರೆಯಿರಿ',
      explorePregnancy: 'ಗರ್ಭಧಾರಣೆ ಆರೈಕೆ',
      exploreMenstrual: 'ಋತುಚಕ್ರ ಆರೋಗ್ಯ',
      chooseLanguage: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      featureOfflineTitle: 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
      featureOfflineDesc:
        'ಸರ್ವಿಸ್ ವರ್ಕರ್ ಕ್ಯಾಶಿಂಗ್ ಮೂಲಕ ನೆಟ್‌ವರ್ಕ್ ಇಲ್ಲದಿದ್ದಾಗಲೂ ಪುಟಗಳು ತೆರೆಯುತ್ತವೆ.',
      featurePrivateTitle: 'ಸ್ಥಳೀಯ ಸಾಧನ ಸಂಗ್ರಹಣೆ',
      featurePrivateDesc:
        'ಡೆಮೊ ಮಾಹಿತಿ ಮತ್ತು ಟಿಪ್ಪಣಿಗಳು ನಿಮ್ಮ ಸಾಧನದ IndexedDB ನಲ್ಲಿ ಉಳಿಯುತ್ತವೆ.',
      featureBilingualTitle: 'ಬಹುಭಾಷಾ ಇಂಟರ್‌ಫೇಸ್',
      featureBilingualDesc:
        'ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಮತ್ತು ಕನ್ನಡ ನಡುವೆ ಸುಲಭವಾಗಿ ಬದಲಾಯಿಸಿ.',
    },
    dashboard: {
      greeting: 'ನಮಸ್ಕಾರ, ಆಶಾ',
      subtitle: 'ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಆಫ್‌ಲೈನ್ ಆರೋಗ್ಯ ಸಾರಾಂಶ (ಕಾಲ್ಪನಿಕ ಡೆಮೊ ಪ್ರೊಫೈಲ್)',
      pregnancyCardTitle: 'ಗರ್ಭಧಾರಣೆ ಮೋಡ್',
      menstrualCardTitle: 'ಋತುಚಕ್ರ ಆರೋಗ್ಯ',
      upcomingReminders: 'ಮುಂಬರುವ ಜ್ಞಾಪನೆಗಳು',
      healthSummary: 'ಆರೋಗ್ಯ ಸಾರಾಂಶ',
      quickActions: 'ತ್ವರಿತ ಕ್ರಿಯೆಗಳು',
      openModule: 'ಟ್ರ್ಯಾಕರ್ ತೆರೆಯಿರಿ',
      weekLabel: 'ವಾರ',
      trimesterLabel: 'ತ್ರೈಮಾಸಿಕ',
      cycleDayLabel: 'ಚಕ್ರದ ದಿನ',
      nextEstimated: 'ಅಂದಾಜು ಮುಂದಿನ ಚಕ್ರ',
      hydrationLabel: 'ದೈನಂದಿನ ನೀರು ಸೇವನೆ',
      savedRecordsLabel: 'ಸ್ಥಳೀಯ ದಾಖಲೆಗಳು',
      activeModeLabel: 'ಪ್ರಮುಖ ಆದ್ಯತೆ',
      snapshotSubtitle: 'ಸಾಧನದಲ್ಲಿನ ಸ್ಥಳೀಯ ಸಾರಾಂಶ (ಡೆಮೊ)',
      glassesToday: 'ಇಂದು ಗ್ಲಾಸ್‌ಗಳು',
      storedInIndexedDb: 'IndexedDB ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ',
      configurableInSettings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಬದಲಾಯಿಸಬಹುದು',
      reminderMarkComplete: 'ಪೂರ್ಣಗೊಳಿಸಲು ಜ್ಞಾಪನೆಯನ್ನು ಟ್ಯಾಪ್ ಮಾಡಿ',
      quickActionsSubtitle: 'ವೇಗದ ಆಫ್‌ಲೈನ್ ಶಾರ್ಟ್‌ಕಟ್‌ಗಳು',
      logWater: '1 ಗ್ಲಾಸ್ ನೀರು ದಾಖಲಿಸಿ',
      current: 'ಈಗ',
      glasses: 'ಗ್ಲಾಸ್‌ಗಳು',
      addSampleNote: 'ಮಾದರಿ ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ',
      openHealthRecords: 'ಆರೋಗ್ಯ ದಾಖಲೆಗಳನ್ನು ತೆರೆಯಿರಿ',
      updateCycleLog: 'ಚಕ್ರದ ದಾಖಲೆಯನ್ನು ನವೀಕರಿಸಿ',
      cycleDayValue: 'ದಿನ',
    },
    pregnancyTracker: {
      loading: 'ನಿಮ್ಮ ಸ್ಥಳೀಯ ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
      profileCreated:
        'ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್ ರಚಿಸಲಾಗಿದೆ ಮತ್ತು IndexedDB ನಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.',
      profileUpdated:
        'ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್ IndexedDB ನಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ.',
      greeting: 'ನಮಸ್ಕಾರ',
      week: 'ವಾರ',
      weekShort: 'ವಾರ',
      dayShort: 'ದಿನ',
      trimester: 'ತ್ರೈಮಾಸಿಕ',
      trimesterOf: '3 ರಲ್ಲಿ',
      datingMethod: 'ದಿನಾಂಕ ಲೆಕ್ಕಾಚಾರ ವಿಧಾನ',
      datingMethodClinician: 'ವೈದ್ಯರು ನೀಡಿದ ನಿರೀಕ್ಷಿತ ದಿನಾಂಕ',
      datingMethodLmp: 'LMP ಅಂದಾಜು (+280 ದಿನಗಳು)',
      gestationalAge: 'ಗರ್ಭಾವಸ್ಥೆಯ ವಯಸ್ಸು',
      clinicianEdd: 'ವೈದ್ಯರ EDD',
      lmp: 'LMP',
      weeks: 'ವಾರಗಳು',
      days: 'ದಿನಗಳು',
      updatedFor: 'ನವೀಕರಿಸಲಾಗಿದೆ',
      currentTrimester: 'ಪ್ರಸ್ತುತ ತ್ರೈಮಾಸಿಕ',
      trimesterRanges: {
        first: 'ವಾರ 1–13',
        second: 'ವಾರ 14–27',
        third: 'ವಾರ 28–40',
      },
      estimatedDueDate: 'ಅಂದಾಜು ನಿರೀಕ್ಷಿತ ದಿನಾಂಕ',
      clinicianProvided: 'ವೈದ್ಯರು ನೀಡಿದ್ದು',
      lmpEstimate: 'LMP ಅಂದಾಜು',
      lmp280Reference: 'LMP (+280 ದಿನ) ಉಲ್ಲೇಖ',
      daysPastDue: 'ನಿರೀಕ್ಷಿತ ದಿನಾಂಕದ ನಂತರದ ದಿನಗಳು',
      daysRemaining: 'ಅಂದಾಜು ಉಳಿದ ದಿನಗಳು',
      daysPastDueDate: 'ದಿನಗಳು ನಿರೀಕ್ಷಿತ ದಿನಾಂಕದ ನಂತರ',
      daysLeft: 'ದಿನಗಳು ಉಳಿದಿವೆ',
      source: 'ಮೂಲ',
      estimatedDays: 'ಅಂದಾಜು ದಿನಗಳು',
      timelinePercentage:
        'ಅಂದಾಜು ಸಮಯರೇಖೆ ಶೇಕಡಾವಾರು (ಕಳೆದ ದಿನಗಳು / 280)',
      editProfile: 'ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ',
      continueCheckIn: 'ಸಾಪ್ತಾಹಿಕ ತಪಾಸಣೆಗೆ ಮುಂದುವರಿಸಿ',
      symptomHistory: 'ಲಕ್ಷಣ ಇತಿಹಾಸ ಮತ್ತು ಪ್ರವೃತ್ತಿಗಳು',
      savedProfile: 'ಉಳಿಸಿದ ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್',
      dueDateSource: 'ಸಕ್ರಿಯ ನಿರೀಕ್ಷಿತ ದಿನಾಂಕದ ಮೂಲ',
      clinicianProvidedDate: 'ವೈದ್ಯರು ನೀಡಿದ ದಿನಾಂಕ',
      lmp280Estimate: 'LMP + 280 ದಿನಗಳ ಅಂದಾಜು',
      edit: 'ಸಂಪಾದಿಸಿ',
      fullName: 'ಪೂರ್ಣ ಹೆಸರು',
      dateOfBirth: 'ಹುಟ್ಟಿದ ದಿನಾಂಕ',
      lastMenstrualPeriod: 'ಕೊನೆಯ ಮಾಸಿಕ (LMP)',
      bloodGroup: 'ರಕ್ತ ಗುಂಪು',
      notSpecified: 'ನಮೂದಿಸಿಲ್ಲ',
      emergencyContact: 'ತುರ್ತು ಸಂಪರ್ಕ',
      lmpVsClinician: 'LMP ಅಂದಾಜು vs ವೈದ್ಯರ ದಿನಾಂಕ',
      clinician: 'ವೈದ್ಯರು',
      noClinicianDate: 'ವೈದ್ಯರ ದಿನಾಂಕ ನಮೂದಿಸಿಲ್ಲ',
      notes: 'ಟಿಪ್ಪಣಿಗಳು',
      informationalDisclaimer:
        'ಇಲ್ಲಿ ತೋರಿಸಿರುವ ಎಲ್ಲಾ ವಾರ, ತ್ರೈಮಾಸಿಕ ಮತ್ತು ನಿರೀಕ್ಷಿತ ದಿನಾಂಕದ ಲೆಕ್ಕಾಚಾರಗಳು ಮಾಹಿತಿಪೂರ್ಣ ಅಂದಾಜುಗಳು ಮಾತ್ರ (ವೈದ್ಯಕೀಯ ದೃಢೀಕರಣ ಅಥವಾ ರೋಗನಿರ್ಣಯವಲ್ಲ).',
      hydrationTitle: 'ದೈನಂದಿನ ನೀರಿನ ಸೇವನೆ ದಾಖಲೆ',
      savedLocallyIndexedDb:
        'IndexedDB ನಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ',
      glasses: 'ಗ್ಲಾಸ್‌ಗಳು',
      hydrationInstruction:
        'ಇಂದಿನ ನೀರಿನ ಸೇವನೆಯನ್ನು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ನವೀಕರಿಸಲು + ಅಥವಾ − ಒತ್ತಿರಿ.',
      moodTitle: 'ವೈಯಕ್ತಿಕ ಮನಸ್ಥಿತಿ ಮತ್ತು ಆರಾಮ ಟಿಪ್ಪಣಿ',
      privateReflection: 'ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಿದ ಖಾಸಗಿ ಟಿಪ್ಪಣಿ',
      moodLabel: 'ವೈಯಕ್ತಿಕ ಮನಸ್ಥಿತಿ ಟಿಪ್ಪಣಿ',
      moodPlaceholder: 'ಇಂದು ನೀವು ಹೇಗೆ ಅನಿಸುತ್ತಿದೆ?',
      savedLocally: 'ಸಾಧನದಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.',
      saveNote: 'ಟಿಪ್ಪಣಿ ಉಳಿಸಿ',
      feelingCalmToday: 'ಇಂದು ಶಾಂತವಾಗಿದೆ',
    },
    pregnancyProfile: {
      createWelcome: 'ಗರ್ಭಧಾರಣಾ ಮೋಡ್‌ಗೆ ಸ್ವಾಗತ',
      editWelcome: 'ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ',
      createTitle: 'ನಿಮ್ಮ ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್ ರಚಿಸಿ',
      editTitle: 'ನಿಮ್ಮ ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಿ',
      intro:
        'ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ LMP ಆಧಾರಿತ ಗರ್ಭಾವಸ್ಥೆಯ ವಾರ, ತ್ರೈಮಾಸಿಕ ಮತ್ತು ಅಂದಾಜು ನಿರೀಕ್ಷಿತ ದಿನಾಂಕವನ್ನು ಲೆಕ್ಕಹಾಕಲು ಕೆಳಗೆ ನಿಮ್ಮ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ. ದಯವಿಟ್ಟು ಕಾಲ್ಪನಿಕ ಡೆಮೊ ಮಾಹಿತಿಯನ್ನು ಮಾತ್ರ ಬಳಸಿ.',
      createDetailsTitle: 'ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್ ವಿವರಗಳು',
      editDetailsTitle: 'ಉಳಿಸಿದ ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಿ',
      detailsSubtitle:
        '* ಗುರುತಿಸಿದ ಕ್ಷೇತ್ರಗಳು ಕಡ್ಡಾಯ. ಎಲ್ಲವೂ IndexedDB ನಲ್ಲಿ ಆಫ್‌ಲೈನ್ ಆಗಿ ಇರುತ್ತದೆ.',
      fillDemo: 'ಡೆಮೊ ಡೇಟಾ ತುಂಬಿಸಿ',
      validationSummary:
        'ದಯವಿಟ್ಟು ಕೆಳಗೆ ಗುರುತಿಸಿದ ಕ್ಷೇತ್ರಗಳನ್ನು ಸರಿಪಡಿಸಿ:',
      fullName: 'ಪೂರ್ಣ ಹೆಸರು',
      fullNamePlaceholder: 'ಉದಾ., ಆಶಾ ದೇವಿ (ಡೆಮೊ)',
      dateOfBirth: 'ಹುಟ್ಟಿದ ದಿನಾಂಕ',
      lmp: 'ಕೊನೆಯ ಮಾಸಿಕ (LMP)',
      lmpHelp:
        'ನಿಮ್ಮ ಕೊನೆಯ ಮಾಸಿಕದ ಮೊದಲ ದಿನ (ಅಂದಾಜು +280 ದಿನಗಳಿಗೆ ಬಳಸಲಾಗುತ್ತದೆ).',
      bloodGroup: 'ರಕ್ತ ಗುಂಪು',
      optional: '(ಐಚ್ಛಿಕ)',
      bloodGroupUnknown: 'ಹೇಳಲು ಇಷ್ಟವಿಲ್ಲ / ತಿಳಿದಿಲ್ಲ',
      clinicianDueDate: 'ವೈದ್ಯರು ನೀಡಿದ ನಿರೀಕ್ಷಿತ ದಿನಾಂಕ',
      clinicianHelp:
        'ನಿಮ್ಮ ಕ್ಲಿನಿಕ್ ನೀಡಿದ್ದರೆ ಇದನ್ನು ನಿಮ್ಮ LMP ಅಂದಾಜಿನಿಂದ ಪ್ರತ್ಯೇಕವಾಗಿ ಉಳಿಸಲಾಗುತ್ತದೆ.',
      emergencyName: 'ತುರ್ತು ಸಂಪರ್ಕದ ಹೆಸರು',
      emergencyNamePlaceholder: 'ಉದಾ., ಕುಟುಂಬ ಸದಸ್ಯರು ಅಥವಾ ಸ್ನೇಹಿತರು',
      emergencyPhone: 'ತುರ್ತು ಸಂಪರ್ಕ ಫೋನ್',
      emergencyPhonePlaceholder: 'ಉದಾ., +91 9876543210',
      additionalNotes: 'ಹೆಚ್ಚುವರಿ ಗರ್ಭಧಾರಣಾ ಟಿಪ್ಪಣಿಗಳು',
      additionalNotesPlaceholder:
        'ಮುಂದಿನ ಭೇಟಿಗೆ ವೈಯಕ್ತಿಕ ಪ್ರಶ್ನೆಗಳು ಅಥವಾ ಆರಾಮ ಟಿಪ್ಪಣಿಗಳು...',
      demoNote: 'ಆಫ್‌ಲೈನ್ ಅನ್ವೇಷಣೆಗಾಗಿ ಕಾಲ್ಪನಿಕ ಡೆಮೊ ಪ್ರೊಫೈಲ್.',
      previewTitle:
        'ಮಾಹಿತಿಪೂರ್ಣ ಅಂದಾಜು ಪೂರ್ವವೀಕ್ಷಣೆ (ವೈದ್ಯಕೀಯ ದೃಢೀಕರಣವಲ್ಲ)',
      previewDatingMethod: 'ದಿನಾಂಕ ಲೆಕ್ಕಾಚಾರ ವಿಧಾನ',
      estimatedGestationalAge: 'ಅಂದಾಜು ಗರ್ಭಾವಸ್ಥೆಯ ವಯಸ್ಸು',
      weeksDays: '{weeks} ವಾರಗಳು, {days} ದಿನಗಳು',
      estimatedTrimester: 'ಅಂದಾಜು ತ್ರೈಮಾಸಿಕ',
      trimesterValue: 'ತ್ರೈಮಾಸಿಕ {trimester}',
      dueDateClinician: 'ನಿರೀಕ್ಷಿತ ದಿನಾಂಕ (ವೈದ್ಯರ ನಮೂದು)',
      dueDateLmp:
        'ಅಂದಾಜು ನಿರೀಕ್ಷಿತ ದಿನಾಂಕ (LMP + 280 ದಿನ)',
      disclaimer:
        'LMP (+280 ದಿನಗಳು) ಆಧರಿತ ಲೆಕ್ಕಾಚಾರಗಳು ಮಾಹಿತಿಪೂರ್ಣ ಅಂದಾಜುಗಳು ಮಾತ್ರ ಮತ್ತು ವೈದ್ಯಕೀಯ ದಿನಾಂಕ ನಿರ್ಣಯ ಅಥವಾ ವೃತ್ತಿಪರ ವೈದ್ಯಕೀಯ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಪರ್ಯಾಯವಲ್ಲ.',
      cancel: 'ರದ್ದುಮಾಡಿ',
      saveCta: 'ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ',
      updateCta: 'ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಿ',
      validation: {
        fullNameRequired: 'ಪೂರ್ಣ ಹೆಸರು ಅಗತ್ಯವಿದೆ.',
        fullNameMin:
          'ದಯವಿಟ್ಟು ಹೆಸರಿನಲ್ಲಿ ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ನಮೂದಿಸಿ.',
        dobRequired: 'ಹುಟ್ಟಿದ ದಿನಾಂಕ ಅಗತ್ಯವಿದೆ.',
        dobInvalid:
          'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಹುಟ್ಟಿದ ದಿನಾಂಕವನ್ನು ನಮೂದಿಸಿ.',
        dobFuture: 'ಹುಟ್ಟಿದ ದಿನಾಂಕ ಭವಿಷ್ಯದಲ್ಲಿರಬಾರದು.',
        lmpRequired: 'ಕೊನೆಯ ಮಾಸಿಕ (LMP) ದಿನಾಂಕ ಅಗತ್ಯವಿದೆ.',
        lmpInvalid:
          'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ LMP ದಿನಾಂಕವನ್ನು ನಮೂದಿಸಿ.',
        lmpFuture: 'LMP ದಿನಾಂಕ ಭವಿಷ್ಯದಲ್ಲಿರಬಾರದು.',
        lmpAfterDob:
          'LMP ದಿನಾಂಕ ಹುಟ್ಟಿದ ದಿನಾಂಕದ ನಂತರವಿರಬೇಕು.',
        bloodGroupInvalid:
          'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ರಕ್ತ ಗುಂಪನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        phoneInvalid:
          'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ (10 ರಿಂದ 15 ಅಂಕಿಗಳು, ಉದಾ. +91 9876543210).',
        dueDateInvalid:
          'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ನಿರೀಕ್ಷಿತ ದಿನಾಂಕವನ್ನು ನಮೂದಿಸಿ.',
        dueDateAfterLmp:
          'ವೈದ್ಯರು ನೀಡಿದ ನಿರೀಕ್ಷಿತ ದಿನಾಂಕ LMP ದಿನಾಂಕದ ನಂತರವಿರಬೇಕು.',
      },
    },
    weeklyInfo: {
      subtitle: 'ತ್ರೈಮಾಸಿಕ {trimester} • {status}',
      statusCurrent: 'ಪ್ರಸ್ತುತ ವಾರ',
      statusCompleted: 'ಪೂರ್ಣಗೊಂಡ ವಾರ',
      statusUpcoming: 'ಮುಂಬರುವ ವಾರ',
      placeholderBadge: 'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ವಿಷಯ',
      educationalOverview: 'ಶೈಕ್ಷಣಿಕ ಅವಲೋಕನ',
      bodyChanges: 'ಸಾಮಾನ್ಯ ದೇಹದ ಬದಲಾವಣೆಗಳು',
      pregnancyInfo: 'ಸಾಮಾನ್ಯ ಗರ್ಭಧಾರಣಾ ಮಾಹಿತಿ',
      questionsTitle: 'ಆರೋಗ್ಯ ತಜ್ಞರೊಂದಿಗೆ ಚರ್ಚಿಸಬೇಕಾದ ಪ್ರಶ್ನೆಗಳು',
      disclaimer:
        'ಸಾಮಾನ್ಯ ಉಲ್ಲೇಖಕ್ಕಾಗಿ ಮಾತ್ರ ಕಾಲ್ಪನಿಕ ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಶೈಕ್ಷಣಿಕ ಟಿಪ್ಪಣಿಗಳು. ಇದು ವೈದ್ಯಕೀಯ ರೋಗನಿರ್ಣಯ, ಔಷಧ ಚೀಟಿ ಅಥವಾ ವೈದ್ಯಕೀಯ ದೃಢೀಕರಣವಲ್ಲ.',
    },
    assistant: {
      title: 'ಆಫ್‌ಲೈನ್ ಆರೋಗ್ಯ ಸಹಾಯಕ',
      shortTitle: 'ಆಫ್‌ಲೈನ್ ಸಹಾಯಕ',
      subtitle:
        'ಸ್ಥಳೀಯ ಹಂತ 1 ಮಾಹಿತಿ ಸಹಾಯಕ • ಬಾಹ್ಯ AI API ಇಲ್ಲ',
      subtitleShort: 'ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಮಾಹಿತಿ',
      onDeviceBadge: '100% ಸಾಧನದಲ್ಲಿ',
      infoNotice:
        'ಸಾಮಾನ್ಯ ಮಾಹಿತಿಪೂರ್ಣ ಉತ್ತರಗಳು ಮಾತ್ರ. ಇದು ವೈದ್ಯಕೀಯ ರೋಗನಿರ್ಣಯ ನೀಡುವುದಿಲ್ಲ, ಔಷಧಿಗಳನ್ನು ಸೂಚಿಸುವುದಿಲ್ಲ ಅಥವಾ ಅರ್ಹ ವೈದ್ಯಕೀಯ ಆರೈಕೆಗೆ ಪರ್ಯಾಯವಲ್ಲ.',
      guideName: 'ಸಹೇಲಿ ಸ್ಥಳೀಯ ಮಾರ್ಗದರ್ಶಿ',
      welcome:
        'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಆಫ್‌ಲೈನ್ ಆರೋಗ್ಯ ಸಂಗಾತಿ ಪೂರ್ವವೀಕ್ಷಣೆ. SAHELI OFFLINE ಬಳಕೆ, ನೀರಿನ ಸೇವನೆ ಟ್ರ್ಯಾಕಿಂಗ್ ಅಥವಾ ಚಕ್ರ ಮತ್ತು ತಪಾಸಣೆ ಟಿಪ್ಪಣಿಗಳನ್ನು ವ್ಯವಸ್ಥಿತಗೊಳಿಸುವ ಬಗ್ಗೆ ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆ ಕೇಳಿ. (ಬಾಹ್ಯ AI API ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ; ನಾನು ವೈದ್ಯಕೀಯ ರೋಗನಿರ್ಣಯ ಅಥವಾ ಔಷಧ ಸಲಹೆ ನೀಡುವುದಿಲ್ಲ.)',
      fallback:
        'ನಾನು ಬಾಹ್ಯ AI API ಇಲ್ಲದೆ ಹಂತ 1 ಆಫ್‌ಲೈನ್ ಮೋಡ್‌ನಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿದ್ದೇನೆ. ನಾನು ಲಕ್ಷಣಗಳನ್ನು ನಿರ್ಣಯಿಸಲು ಅಥವಾ ಔಷಧಿಗಳನ್ನು ಸೂಚಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. ಆಫ್‌ಲೈನ್ ಸಂಗ್ರಹಣೆ, ನೀರಿನ ಸೇವನೆ ಟ್ರ್ಯಾಕಿಂಗ್, ಚಕ್ರ ಕ್ಯಾಲೆಂಡರ್ ಹಂತಗಳು ಅಥವಾ ಅರ್ಹ ಆರೋಗ್ಯ ತಜ್ಞರಿಗೆ ಪ್ರಶ್ನೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸುವ ಬಗ್ಗೆ ಕೇಳಬಹುದು.',
      topics: {
        offlineHow: {
          label: 'ಸಹೇಲಿ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?',
          response:
            'SAHELI OFFLINE Service Worker ಬಳಸಿ ಅಪ್ಲಿಕೇಶನ್ ಪುಟಗಳನ್ನು ಕ್ಯಾಶ್ ಮಾಡುತ್ತದೆ ಮತ್ತು ನಿಮ್ಮ ಡೆಮೊ ಪ್ರೊಫೈಲ್, ನೀರಿನ ಸೇವನೆ ದಾಖಲೆಗಳು, ಚಕ್ರ ನಮೂದುಗಳು ಮತ್ತು ಆರೋಗ್ಯ ಟಿಪ್ಪಣಿಗಳನ್ನು IndexedDB ನಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸುತ್ತದೆ. ಒಮ್ಮೆ ಲೋಡ್ ಆದ ನಂತರ, ಮುಖ್ಯ ಪುಟಗಳು ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವಿಲ್ಲದೆಯೂ ಲಭ್ಯವಿರುತ್ತವೆ.',
        },
        hydration: {
          label: 'ದೈನಂದಿನ ನೀರಿನ ಸೇವನೆಯ ಸಾಮಾನ್ಯ ಅಭ್ಯಾಸಗಳು',
          response:
            'ಹತ್ತಿರ ನೀರಿನ ಬಾಟಲಿ ಇಟ್ಟುಕೊಂಡು ದಿನವಿಡೀ ಗ್ಲಾಸ್‌ಗಳನ್ನು ದಾಖಲಿಸುವುದು ದೈನಂದಿನ ನೀರಿನ ಸೇವನೆಯ ಅಭ್ಯಾಸಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. ವೈಯಕ್ತಿಕ ದ್ರವ ಸೇವನೆಯ ಗುರಿಗಳಿಗಾಗಿ—ವಿಶೇಷವಾಗಿ ಗರ್ಭಧಾರಣೆಯ ಸಮಯದಲ್ಲಿ—ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸ್ಥಳೀಯ ಆರೋಗ್ಯ ಪೂರೈಕೆದಾರರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
        },
        cyclePhases: {
          label: 'ಮಾಸಿಕ ಚಕ್ರದ ಹಂತಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವುದು',
          response:
            'ಸಾಮಾನ್ಯ ಮಾಸಿಕ ಕ್ಯಾಲೆಂಡರ್ ಅನ್ನು ಸಾಮಾನ್ಯವಾಗಿ ನಾಲ್ಕು ಹಂತಗಳಲ್ಲಿ ವಿವರಿಸಲಾಗುತ್ತದೆ: ಮಾಸಿಕ (ರಕ್ತಸ್ರಾವದ ದಿನಗಳು), ಫಾಲಿಕ್ಯುಲರ್ (ಮಾಸಿಕ ಮತ್ತು ಮಧ್ಯ-ಚಕ್ರದ ನಡುವೆ), ಅಂಡೋತ್ಪತ್ತಿ (ಮಧ್ಯ-ಚಕ್ರದ ಅವಧಿ) ಮತ್ತು ಲೂಟಿಯಲ್ (ಮಾಸಿಕದ ಮೊದಲು ದಿನಗಳು). ದಿನಾಂಕಗಳನ್ನು ಸ್ಥಳೀಯವಾಗಿ ಟ್ರ್ಯಾಕ್ ಮಾಡುವುದು ನಿಮ್ಮ ಸ್ವಂತ ಮಾದರಿಗಳನ್ನು ಗಮನಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
        },
        clinicPrep: {
          label: 'ಕ್ಲಿನಿಕ್ ಭೇಟಿಗೆ ಪ್ರಶ್ನೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸುವುದು',
          response:
            'ನಿಯಮಿತ ತಪಾಸಣೆಗೆ ಮೊದಲು, ನಿಮ್ಮ ಕೊನೆಯ ಚಕ್ರದ ದಿನಾಂಕ ಅಥವಾ ಪ್ರಸ್ತುತ ಗರ್ಭಧಾರಣಾ ವಾರ, ನೀವು ದಾಖಲಿಸಿದ ಆರಾಮ ಟಿಪ್ಪಣಿಗಳು ಮತ್ತು ಅರ್ಹ ಆರೋಗ್ಯ ತಜ್ಞರೊಂದಿಗೆ ಚರ್ಚಿಸಲು ಬಯಸುವ 2–3 ಪ್ರಶ್ನೆಗಳನ್ನು ಬರೆದಿಟ್ಟುಕೊಳ್ಳುವುದು ಸಹಾಯಕವಾಗಬಹುದು.',
        },
      },
    },
    trimesterOverview: {
      title: 'ತ್ರೈಮಾಸಿಕ ಅವಲೋಕನ',
      subtitle:
        'ಪ್ರಸ್ತುತ ತ್ರೈಮಾಸಿಕವನ್ನು ಇದರ ಆಧಾರದಲ್ಲಿ ಹೈಲೈಟ್ ಮಾಡಲಾಗಿದೆ: {method}',
      currentBadge: 'ಪ್ರಸ್ತುತ',
      milestoneNote: 'ಪ್ರಸ್ತುತ ಮೈಲಿಗಲ್ಲು ಟಿಪ್ಪಣಿ',
      cards: {
        first: {
          title: 'ಮೊದಲ ತ್ರೈಮಾಸಿಕ',
          weeks: 'ವಾರ 1–13',
          summary:
            '14 ಪೂರ್ಣ ವಾರಗಳ ಮೊದಲು. LMP ಆಧಾರಿತ ಅಂದಾಜುಗಳು, ನಿಯಮಿತ ಪ್ರಸವಪೂರ್ವ ನೋಂದಣಿ ಮತ್ತು ದೈನಂದಿನ ವಿಶ್ರಾಂತಿಯ ಮೇಲೆ ಕೇಂದ್ರೀಕರಿಸುತ್ತದೆ.',
        },
        second: {
          title: 'ಎರಡನೇ ತ್ರೈಮಾಸಿಕ',
          weeks: 'ವಾರ 14–27',
          summary:
            '14 ವಾರಗಳಿಂದ 28 ವಾರಗಳ ಮೊದಲುವರೆಗೆ. ಸ್ಥಿರ ನೀರಿನ ಸೇವನೆ ಅಭ್ಯಾಸಗಳು, ಭಂಗಿ ಆರಾಮ ಮತ್ತು ನಿಗದಿತ ಕ್ಲಿನಿಕ್ ಭೇಟಿಗಳ ಮೇಲೆ ಕೇಂದ್ರೀಕರಿಸುತ್ತದೆ.',
        },
        third: {
          title: 'ಮೂರನೇ ತ್ರೈಮಾಸಿಕ',
          weeks: 'ವಾರ 28–40',
          summary:
            '28 ಪೂರ್ಣ ವಾರಗಳಿಂದ ಮುಂದೆ. ನಿಯಮಿತ ತಪಾಸಣೆ ಯೋಜನೆ, ತುರ್ತು ಸಂಪರ್ಕ ಸಿದ್ಧತೆ ಮತ್ತು ಆರಾಮ ವಿರಾಮಗಳ ಮೇಲೆ ಕೇಂದ್ರೀಕರಿಸುತ್ತದೆ.',
        },
      },
    },
    pregnancyTimeline: {
      title: 'ಗರ್ಭಧಾರಣಾ ಸಮಯರೇಖೆ (ವಾರ 1–40)',
      subtitle:
        'ಪ್ರಸ್ತುತ ವಾರ {week} ನಲ್ಲಿದ್ದೀರಿ • ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಟಿಪ್ಪಣಿಗಳನ್ನು ನೋಡಲು ಯಾವುದೇ ವಾರವನ್ನು ಟ್ಯಾಪ್ ಮಾಡಿ',
      currentWeekCta: 'ಪ್ರಸ್ತುತ ವಾರ ({week})',
      completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
      current: 'ಪ್ರಸ್ತುತ ವಾರ',
      upcoming: 'ಮುಂಬರುವ',
      filterAll: 'ಎಲ್ಲಾ (1–40)',
      filterT1: 'T1 (1–13)',
      filterT2: 'T2 (14–27)',
      filterT3: 'T3 (28–40)',
      weekShort: 'ವಾ{week}',
      now: 'ಈಗ',
      soon: 'ಶೀಘ್ರದಲ್ಲಿ',
      weekAria: 'ವಾರ {week}, {status}',
    },
    pregnancyOverview: {
      daysLeft: '{days} ದಿನಗಳು ಉಳಿದಿವೆ',
      daysLeftPastDue:
        '0 ದಿನಗಳು ಉಳಿದಿವೆ ({days} ದಿನ ತಡವಾಗಿದೆ)',
      weeksDays: '{days} ದಿನ / 40 ವಾರ',
      dueDateClinician: 'ನಿರೀಕ್ಷಿತ ದಿನಾಂಕ (ವೈದ್ಯರು)',
      dueDateLmp: 'ಅಂದಾಜು ನಿರೀಕ್ಷಿತ ದಿನಾಂಕ (LMP)',
      timelineProgress: 'ಅಂದಾಜು ಸಮಯರೇಖೆ ಪ್ರಗತಿ',
      glasses: 'ಗ್ಲಾಸ್‌ಗಳು',
      setUpProfile: 'ಪ್ರೊಫೈಲ್ ಸಿದ್ಧಪಡಿಸಿ',
    },
    disclaimer: {
      title: 'ಮಾಹಿತಿಪೂರ್ಣ ಡೆಮೊ ಸೂಚನೆ',
      body: 'ಈ ಹಂತ 1 ಪೂರ್ವವೀಕ್ಷಣೆಯು ಸ್ಪಷ್ಟವಾಗಿ ಗುರುತಿಸಲಾದ ಕಾಲ್ಪನಿಕ ಡೆಮೊ ಡೇಟಾವನ್ನು ಬಳಸುತ್ತದೆ. ಇದು ವೈದ್ಯಕೀಯ ರೋಗನಿರ್ಣಯ, ಔಷಧ ಸಲಹೆ ಅಥವಾ ವೈದ್ಯರಿಂದ ಅನುಮೋದಿತ ಸಲಹೆಯನ್ನು ನೀಡುವುದಿಲ್ಲ. ವೈದ್ಯಕೀಯ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ಯಾವಾಗಲೂ ಅರ್ಹ ಆರೋಗ್ಯ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    },
    settings: {
      title: 'ಆ್ಯಪ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
      subtitle: 'ಭಾಷೆ, ಮುಖ್ಯ ಮೋಡ್, ಆಫ್‌ಲೈನ್ ಸ್ಥಿತಿ ಮತ್ತು ಡೆಮೊ ಸಂಗ್ರಹಣೆಯನ್ನು ನಿರ್ವಹಿಸಿ.',
      languageTitle: 'ಆ್ಯಪ್ ಭಾಷೆ',
      languageDesc: 'ನಿಮ್ಮ ಇಷ್ಟದ ಇಂಟರ್‌ಫೇಸ್ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      modeTitle: 'ಪ್ರಮುಖ ಆರೋಗ್ಯ ಆದ್ಯತೆ',
      modeDesc: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಯಾವ ಟ್ರ್ಯಾಕರ್ ಮೊದಲು ಕಾಣಿಸಬೇಕು ಎಂಬುದನ್ನು ಆರಿಸಿ.',
      offlineTitle: 'ಆಫ್‌ಲೈನ್ ಮತ್ತು ಸಂಗ್ರಹಣೆ ಸ್ಥಿತಿ',
      resetDemo: 'ಕಾಲ್ಪನಿಕ ಡೆಮೊ ಡೇಟಾ ಮರುಹೊಂದಿಸಿ',
      resetDone: 'ಡೆಮೊ ಡೇಟಾವನ್ನು ಸ್ಥಳೀಯವಾಗಿ ಮರುಸ್ಥಾಪಿಸಲಾಗಿದೆ.',
      modePregnancyHint: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಗರ್ಭಧಾರಣೆಯ ಟ್ರ್ಯಾಕರ್‌ಗೆ ಆದ್ಯತೆ ನೀಡಿ.',
      modeMenstrualHint: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಮಾಸಿಕ ಚಕ್ರದ ಟ್ರ್ಯಾಕರ್‌ಗೆ ಆದ್ಯತೆ ನೀಡಿ.',
      offlineDiagnosticsSubtitle: 'PWA ಸರ್ವಿಸ್ ವರ್ಕರ್ ಮತ್ತು ಸ್ಥಳೀಯ ಸಂಗ್ರಹಣೆಯ ಸ್ಥಿತಿ.',
      connectivity: 'ಸಂಪರ್ಕ ಸ್ಥಿತಿ',
      localDatabase: 'ಸ್ಥಳೀಯ ಡೇಟಾಬೇಸ್',
      serviceWorker: 'ಸರ್ವಿಸ್ ವರ್ಕರ್',
      serviceWorkerCached: 'ಕ್ಯಾಶ್ ಮಾಡಲಾಗಿದೆ ಮತ್ತು ಸಿದ್ಧವಾಗಿದೆ',
      serviceWorkerSupported: 'ಬೆಂಬಲಿತ (ಕ್ಯಾಶ್ ಮಾಡಲು ಬಿಲ್ಡ್ ಮಾಡಿ)',
      serviceWorkerOffline: 'ಆಫ್‌ಲೈನ್',
      serviceWorkerUnsupported: 'ಬೆಂಬಲಿತವಲ್ಲ',
      storageNoteTitle: 'ಸಂಗ್ರಹಣೆ ಸೂಚನೆ:',
      storageEncryptedNote:
        'AES-GCM-256 ಎನ್‌ಕ್ರಿಪ್ಶನ್ IndexedDB ಅಥವಾ localStorage ಪರ್ಯಾಯದಲ್ಲಿನ ಆರೋಗ್ಯ ದಾಖಲೆಗಳನ್ನು ರಕ್ಷಿಸುತ್ತದೆ. ಆಫ್‌ಲೈನ್ ಬಳಕೆಗಾಗಿ ದಾಖಲೆ ಗುರುತುಗಳು, ಸಮಯಮುದ್ರೆಗಳು ಮತ್ತು ಲಾಕ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಓದಬಹುದಾಗಿರುತ್ತವೆ.',
      storagePlaintextNote:
        'ಎನ್‌ಕ್ರಿಪ್ಶನ್ ಆಫ್ ಆಗಿದೆ. ದಾಖಲೆಗಳನ್ನು ಬ್ರೌಸರ್ ಸಂಗ್ರಹಣೆಯಲ್ಲಿ ಎನ್‌ಕ್ರಿಪ್ಶನ್ ಇಲ್ಲದೆ ಉಳಿಸಲಾಗಿದೆ. ಸೂಕ್ಷ್ಮ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸುವ ಮೊದಲು ಪಾಸ್‌ಫ್ರೇಸ್ ಎನ್‌ಕ್ರಿಪ್ಶನ್ ಆನ್ ಮಾಡಿ.',
    },
    weeklyCheckIn: {
      pageTitle: 'ವಾರದ ಗರ್ಭಧಾರಣೆ ಚೆಕ್-ಇನ್',
      editTitle: 'ವಾರದ ಚೆಕ್-ಇನ್ ಸಂಪಾದಿಸಿ',
      pageSubtitle:
        'ನಿಮ್ಮ ಮನಸ್ಥಿತಿ, ಶಕ್ತಿ, ನಿದ್ರೆ ಮತ್ತು ವೈಯಕ್ತಿಕ ಟಿಪ್ಪಣಿಗಳನ್ನು ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಉಳಿಸಿ.',
      historyTitle: 'ವಾರದ ಚೆಕ್-ಇನ್ ಇತಿಹಾಸ',
      historySubtitle: 'ದಿನಾಂಕದ ಕ್ರಮದಲ್ಲಿ ದಾಖಲೆಗಳು (ಹೊಸದು ಮೊದಲು).',
      loadingHistory: 'ವಾರದ ಚೆಕ್-ಇನ್‌ಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
      latestCardTitle: 'ಇತ್ತೀಚಿನ ವಾರದ ಚೆಕ್-ಇನ್',
      latestCardSubtitle: 'IndexedDB ನಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ',
      noProfileTitle: 'ಮೊದಲು ಗರ್ಭಧಾರಣೆ ಪ್ರೊಫೈಲ್ ಅಗತ್ಯವಿದೆ',
      noProfileBody:
        'ವಾರದ ಚೆಕ್-ಇನ್‌ನಲ್ಲಿ ಅಂದಾಜು ಗರ್ಭಧಾರಣೆ ವಾರವನ್ನು ದಾಖಲಿಸಲು ದಯವಿಟ್ಟು ಮೊದಲು ನಿಮ್ಮ ಗರ್ಭಧಾರಣೆ ಪ್ರೊಫೈಲ್ ರಚಿಸಿ.',
      createProfileCta: 'ಗರ್ಭಧಾರಣೆ ಪ್ರೊಫೈಲ್ ರಚಿಸಿ',
      emptyHistoryTitle: 'ಇನ್ನೂ ವಾರದ ಚೆಕ್-ಇನ್‌ಗಳಿಲ್ಲ',
      emptyHistoryBody:
        'ನಿಮ್ಮ ವಾರದ ಮನಸ್ಥಿತಿ, ಶಕ್ತಿ, ನಿದ್ರೆಯ ಗುಣಮಟ್ಟ ಮತ್ತು ವೈಯಕ್ತಿಕ ಟಿಪ್ಪಣಿಗಳನ್ನು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ದಾಖಲಿಸಲು ಪ್ರಾರಂಭಿಸಿ.',
      logFirstCta: 'ಮೊದಲ ಚೆಕ್-ಇನ್ ದಾಖಲಿಸಿ',
      logNewCta: 'ಹೊಸ ಚೆಕ್-ಇನ್ ದಾಖಲಿಸಿ',
      viewHistoryCta: 'ಚೆಕ್-ಇನ್ ಇತಿಹಾಸ ನೋಡಿ',
      backToPregnancyCta: 'ಗರ್ಭಧಾರಣೆ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ',
      checkInDateLabel: 'ಚೆಕ್-ಇನ್ ದಿನಾಂಕ',
      pregnancyWeekLabel: 'ಲೆಕ್ಕಾಚಾರದ ಗರ್ಭಧಾರಣೆ ವಾರ',
      weekUnit: 'ವಾರ',
      moodLabel: 'ಮನಸ್ಥಿತಿ',
      energyLabel: 'ಶಕ್ತಿಯ ಮಟ್ಟ',
      sleepLabel: 'ನಿದ್ರೆಯ ಗುಣಮಟ್ಟ',
      symptomsLabel: 'ಲಕ್ಷಣಗಳು',
      symptomsHint:
        'ಅನ್ವಯಿಸುವ ಎಲ್ಲವನ್ನೂ ಆಯ್ಕೆಮಾಡಿ, ಅಥವಾ ಇತರ ಆಯ್ಕೆಗಳನ್ನು ತೆರವುಗೊಳಿಸಲು "ಯಾವುದೂ ಇಲ್ಲ" ಆಯ್ಕೆಮಾಡಿ.',
      symptomDescriptionLabel: 'ಲಕ್ಷಣಗಳ ವಿವರ (ಐಚ್ಛಿಕ)',
      symptomDescriptionPlaceholder: 'ಸಮಯ ಅಥವಾ ಆರಾಮದ ಟಿಪ್ಪಣಿಗಳನ್ನು ಬರೆಯಿರಿ...',
      notesLabel: 'ವೈಯಕ್ತಿಕ ಟಿಪ್ಪಣಿಗಳು (ಐಚ್ಛಿಕ)',
      notesPlaceholder: 'ಮುಂದಿನ ಭೇಟಿಗಾಗಿ ಪ್ರಶ್ನೆಗಳು ಅಥವಾ ವೈಯಕ್ತಿಕ ಟಿಪ್ಪಣಿಗಳು...',
      saveCta: 'ವಾರದ ಚೆಕ್-ಇನ್ ಉಳಿಸಿ',
      updateCta: 'ವಾರದ ಚೆಕ್-ಇನ್ ನವೀಕರಿಸಿ',
      cancelCta: 'ರದ್ದುಮಾಡಿ',
      editCta: 'ಸಂಪಾದಿಸಿ',
      deleteCta: 'ಅಳಿಸಿ',
      confirmDeleteTitle: 'ಈ ಚೆಕ್-ಇನ್ ದಾಖಲೆಯನ್ನು ಅಳಿಸುವುದೇ?',
      confirmDeleteCta: 'ಅಳಿಸುವುದನ್ನು ದೃಢೀಕರಿಸಿ',
      savedSuccess: 'ವಾರದ ಚೆಕ್-ಇನ್ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.',
      updatedSuccess: 'ವಾರದ ಚೆಕ್-ಇನ್ ಸ್ಥಳೀಯವಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ.',
      deletedSuccess: 'ವಾರದ ಚೆಕ್-ಇನ್ ಅಳಿಸಲಾಗಿದೆ.',
      lastCheckInDateLabel: 'ಕೊನೆಯ ಚೆಕ್-ಇನ್ ದಿನಾಂಕ',
      recordedWeekLabel: 'ದಾಖಲಾದ ವಾರ',
      disclaimer:
        'ಇದು ಕೇವಲ ವೈಯಕ್ತಿಕ ಆರೋಗ್ಯ ಟ್ರ್ಯಾಕಿಂಗ್ ಸಾಧನವಾಗಿದೆ — ಇದು ವೈದ್ಯಕೀಯ ರೋಗನಿರ್ಣಯ, ಕ್ಲಿನಿಕಲ್ ವ್ಯಾಖ್ಯಾನ ಅಥವಾ ಔಷಧಿ ಸಲಹೆಯನ್ನು ನೀಡುವುದಿಲ್ಲ.',
      validationSummary: 'ದಯವಿಟ್ಟು ಗುರುತಿಸಿದ ಕ್ಷೇತ್ರಗಳನ್ನು ಸರಿಪಡಿಸಿ:',
      errors: {
        invalidDate: 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಚೆಕ್-ಇನ್ ದಿನಾಂಕವನ್ನು ನಮೂದಿಸಿ.',
        futureDate: 'ಚೆಕ್-ಇನ್ ದಿನಾಂಕವು ಭವಿಷ್ಯದಲ್ಲಿರಲು ಸಾಧ್ಯವಿಲ್ಲ.',
        moodRequired: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಮನಸ್ಥಿತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        energyRequired: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಶಕ್ತಿಯ ಮಟ್ಟವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        sleepRequired: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ನಿದ್ರೆಯ ಗುಣಮಟ್ಟವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        symptomsRequired:
          'ದಯವಿಟ್ಟು ಕನಿಷ್ಠ ಒಂದು ಲಕ್ಷಣವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ "ಯಾವುದೂ ಇಲ್ಲ" ಆಯ್ಕೆಮಾಡಿ.',
        duplicateDate:
          'ಈ ದಿನಾಂಕಕ್ಕೆ ಈಗಾಗಲೇ ಚೆಕ್-ಇನ್ ಇದೆ. ದಯವಿಟ್ಟು ಇತಿಹಾಸದಿಂದ ಅಸ್ತಿತ್ವದಲ್ಲಿರುವ ದಾಖಲೆಯನ್ನು ಸಂಪಾದಿಸಿ.',
      },
      moods: {
        happy: 'ಸಂತೋಷ',
        calm: 'ಶಾಂತ',
        anxious: 'ಆತಂಕ',
        sad: 'ದುಃಖ',
        irritated: 'ಕಿರಿಕಿರಿ',
        other: 'ಇತರೆ',
      },
      energyLevels: {
        very_low: 'ತುಂಬಾ ಕಡಿಮೆ',
        low: 'ಕಡಿಮೆ',
        moderate: 'ಮಧ್ಯಮ',
        high: 'ಹೆಚ್ಚು',
      },
      sleepQualities: {
        poor: 'ಕಳಪೆ',
        fair: 'ಸಾಧಾರಣ',
        good: 'ಉತ್ತಮ',
        very_good: 'ಬಹಳ ಉತ್ತಮ',
      },
      symptoms: {
        nausea: 'ವಾಕರಿಕೆ',
        fatigue: 'ಆಯಾಸ',
        headache: 'ತಲೆನೋವು',
        back_discomfort: 'ಬೆನ್ನು ಅಸ್ವಸ್ಥತೆ',
        heartburn: 'ಎದೆಯುರಿ',
        swelling: 'ಊತ',
        other: 'ಇತರೆ',
        none: 'ಯಾವುದೂ ಇಲ್ಲ',
      },
    },
    symptomTrends: {
      pageTitle: 'ಲಕ್ಷಣಗಳ ಇತಿಹಾಸ ಮತ್ತು ಪ್ರವೃತ್ತಿಗಳು',
      pageSubtitle:
        'ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಿದ ವಾರದ ಚೆಕ್-ಇನ್‌ಗಳ ವೈಯಕ್ತಿಕ ಸಾರಾಂಶ.',
      linkLabel: 'ಲಕ್ಷಣಗಳ ಇತಿಹಾಸ ಮತ್ತು ಪ್ರವೃತ್ತಿಗಳು',
      filters: {
        all: 'ಎಲ್ಲಾ ದಾಖಲೆಗಳು',
        w4: 'ಕಳೆದ 4 ವಾರಗಳು',
        w8: 'ಕಳೆದ 8 ವಾರಗಳು',
        w12: 'ಕಳೆದ 12 ವಾರಗಳು',
      },
      includedCountLabel: 'ಒಳಗೊಂಡ ಚೆಕ್-ಇನ್‌ಗಳು',
      safetyTitle: 'ವೈಯಕ್ತಿಕ ಇತಿಹಾಸ ದೃಶ್ಯೀಕರಣ ಮಾತ್ರ',
      safetyBody:
        'ದಾಖಲಾದ ಮಾದರಿಗಳು ವೈಯಕ್ತಿಕ ಟಿಪ್ಪಣಿಗಳಾಗಿದ್ದು, ಇವು ವೈದ್ಯಕೀಯ ನಿರ್ಣಯ, ರೋಗನಿರ್ಣಯ, ಗರ್ಭಧಾರಣೆಯ ಫಲಿತಾಂಶದ ಭವಿಷ್ಯವಾಣಿ ಅಥವಾ ಔಷಧ ಸಲಹೆಯಲ್ಲ. ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳಿಗೆ ಅರ್ಹ ಆರೋಗ್ಯ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
      emptyTitle: 'ಇನ್ನೂ ಯಾವುದೇ ವಾರದ ಚೆಕ್-ಇನ್ ದಾಖಲಾಗಿಲ್ಲ',
      emptyBody:
        'ನೀವು ವಾರದ ಚೆಕ್-ಇನ್‌ಗಳನ್ನು ಉಳಿಸಿದ ನಂತರ ನಿಮ್ಮ ನೈಜ ದಾಖಲೆಗಳ ಆಧಾರದಲ್ಲಿ ಇಲ್ಲಿ ವಿವರಗಳು ಕಾಣಿಸುತ್ತವೆ.',
      emptyHowTo:
        'ಕೆಳಗಿನ "ಮೊದಲ ಚೆಕ್-ಇನ್ ದಾಖಲಿಸಿ" ಒತ್ತಿ, ದಿನಾಂಕ, ಮನಸ್ಥಿತಿ, ಶಕ್ತಿ, ನಿದ್ರೆ ಮತ್ತು ಲಕ್ಷಣಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ ಉಳಿಸಿ.',
      filteredEmptyTitle: 'ಆಯ್ದ ಅವಧಿಯಲ್ಲಿ ಚೆಕ್-ಇನ್‌ಗಳಿಲ್ಲ',
      filteredEmptyBody:
        'ಈ ಫಿಲ್ಟರ್ ಅವಧಿಯಲ್ಲಿ ಯಾವುದೇ ಚೆಕ್-ಇನ್ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ವಿಶಾಲ ಅವಧಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      showAllCta: 'ಎಲ್ಲಾ ದಾಖಲೆಗಳನ್ನು ತೋರಿಸಿ',
      insufficientTitle: 'ಬಹು-ದಿನಾಂಕದ ಪ್ರವೃತ್ತಿಗೆ ಸಾಕಷ್ಟು ದಾಖಲೆಗಳಿಲ್ಲ',
      insufficientBody:
        'ಈ ಅವಧಿಯಲ್ಲಿ ಕೇವಲ 1 ಚೆಕ್-ಇನ್ ಲಭ್ಯವಿದೆ. ಲಭ್ಯವಿರುವ ಮಾಹಿತಿಯನ್ನು ಕೆಳಗೆ ತೋರಿಸಲಾಗಿದೆ—ಸಮಯದೊಂದಿಗೆ ಬದಲಾವಣೆಗಳನ್ನು ನೋಡಲು ಬೇರೆ ದಿನಾಂಕಗಳಲ್ಲಿ ಕನಿಷ್ಠ 2 ಚೆಕ್-ಇನ್‌ಗಳನ್ನು ದಾಖಲಿಸಿ.',
      symptomFreqTitle: 'ಲಕ್ಷಣಗಳ ಆವರ್ತನ',
      symptomFreqSubtitle:
        'ಒಳಗೊಂಡ ಚೆಕ್-ಇನ್‌ಗಳ ಸಂಖ್ಯೆ ಮತ್ತು ಶೇಕಡಾವಾರು ("ಯಾವುದೂ ಇಲ್ಲ" ಹೊರತುಪಡಿಸಿ)',
      mostFrequentLabel: 'ಹೆಚ್ಚಾಗಿ ದಾಖಲಾದ ಲಕ್ಷಣಗಳು',
      noSymptomsRecorded:
        'ಒಳಗೊಂಡ ಚೆಕ್-ಇನ್‌ಗಳಲ್ಲಿ ಯಾವುದೇ ಲಕ್ಷಣಗಳು ದಾಖಲಾಗಿಲ್ಲ ("ಯಾವುದೂ ಇಲ್ಲ" ಆಯ್ಕೆಯಾಗಿದೆ).',
      moodTrendsTitle: 'ಮನಸ್ಥಿತಿ ಹಂಚಿಕೆ ಮತ್ತು ಬದಲಾವಣೆಗಳು',
      moodTrendsSubtitle:
        'ಮನಸ್ಥಿತಿ ಎಣಿಕೆಗಳು ಮತ್ತು ಚೆಕ್-ಇನ್ ದಿನಾಂಕಗಳ ನಡುವಿನ ಬದಲಾವಣೆ',
      moodTimelineLabel: 'ಚೆಕ್-ಇನ್ ದಿನಾಂಕಗಳಲ್ಲಿ ಮನಸ್ಥಿತಿ',
      energyTrendsTitle: 'ಶಕ್ತಿ ಮಟ್ಟದ ಪ್ರವೃತ್ತಿಗಳು',
      energyTrendsSubtitle:
        'ಶಕ್ತಿ ಮಟ್ಟದ ಹಂಚಿಕೆ ಮತ್ತು ಸಮಯದೊಂದಿಗೆ ಬದಲಾವಣೆಗಳು',
      energyTimelineLabel: 'ಚೆಕ್-ಇನ್ ದಿನಾಂಕಗಳಲ್ಲಿ ಶಕ್ತಿ',
      sleepHistoryTitle: 'ನಿದ್ರೆಯ ಗುಣಮಟ್ಟದ ಇತಿಹಾಸ',
      sleepHistorySubtitle:
        'ನಿದ್ರೆಯ ಗುಣಮಟ್ಟದ ಹಂಚಿಕೆ ಮತ್ತು ದಿನಾಂಕ-ಕ್ರಮದ ದಾಖಲೆ',
      sleepTimelineLabel: 'ದಿನಾಂಕ-ಕ್ರಮದ ನಿದ್ರೆ ದಾಖಲೆ',
      checkInsUnit: 'ಚೆಕ್-ಇನ್‌ಗಳು',
    },
    medicines: {
      pageTitle: 'ನಿಗದಿತ ಔಷಧಿ ಟ್ರ್ಯಾಕರ್',
      pageSubtitle:
        'ಆರೋಗ್ಯ ತಜ್ಞರ ಅಸ್ತಿತ್ವದಲ್ಲಿರುವ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಪ್ರಕಾರ ನಿಮ್ಮ ಔಷಧಿಗಳ ವಿವರಗಳನ್ನು ದಾಖಲಿಸಿ.',
      addTitle: 'ನಿಗದಿತ ಔಷಧಿ ಸೇರಿಸಿ',
      editTitle: 'ಔಷಧಿ ದಾಖಲೆ ಸಂಪಾದಿಸಿ',
      addCta: 'ಔಷಧಿ ಸೇರಿಸಿ',
      saveCta: 'ಔಷಧಿ ಉಳಿಸಿ',
      updateCta: 'ಔಷಧಿ ನವೀಕರಿಸಿ',
      cancelCta: 'ರದ್ದುಮಾಡಿ',
      editCta: 'ಸಂಪಾದಿಸಿ',
      discontinueCta: 'ನಿಲ್ಲಿಸಿ',
      confirmDiscontinueTitle: 'ಈ ಔಷಧಿಯನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸುವುದೇ?',
      confirmDiscontinueBody:
        'ಇದು ಔಷಧಿಯನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸುತ್ತದೆ, ಆದರೆ ಔಷಧಿ ದಾಖಲೆ ಮತ್ತು ಹಿಂದಿನ ಡೋಸ್ ದಾಖಲೆಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸುತ್ತದೆ.',
      confirmDiscontinueCta: 'ನಿಲ್ಲಿಸುವುದನ್ನು ದೃಢೀಕರಿಸಿ',
      safetyTitle: 'ಬಳಕೆದಾರರು ದಾಖಲಿಸಿದ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಮಾಹಿತಿ ಮಾತ್ರ',
      safetyBody:
        'ಸಹೇಲಿ ಎಂದಿಗೂ ಔಷಧಿಗಳನ್ನು ಸೂಚಿಸುವುದಿಲ್ಲ, ಡೋಸ್ ಸಲಹೆ ನೀಡುವುದಿಲ್ಲ ಅಥವಾ ಡೋಸ್ ಲೆಕ್ಕಾಚಾರ ಮಾಡುವುದಿಲ್ಲ. ನಿಮ್ಮ ಆರೋಗ್ಯ ತಜ್ಞರ ಅಸ್ತಿತ್ವದಲ್ಲಿರುವ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ನಿಂದ ಮಾತ್ರ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ. ಯಾವುದೇ ಡೋಸ್ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ತೆಗೆದುಕೊಂಡಂತೆ ಗುರುತಿಸಲಾಗುವುದಿಲ್ಲ.',
      userRecordedBadge: 'ಬಳಕೆದಾರ-ದಾಖಲಿತ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್',
      notificationTitle: 'ಆಫ್‌ಲೈನ್ ಜ್ಞಾಪನೆಗಳು ಮತ್ತು ಬ್ರೌಸರ್ ಸೂಚನೆಗಳು',
      notificationLimitation:
        'ಜ್ಞಾಪನೆಗಳು ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತವೆ. ಬ್ರೌಸರ್ ಬೆಂಬಲಿಸಿದರೆ ಮತ್ತು ಆ್ಯಪ್/ಬ್ರೌಸರ್ ತೆರೆದಿದ್ದರೆ ಮಾತ್ರ ಬ್ರೌಸರ್ ಸೂಚನೆಗಳು ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತವೆ — ಆ್ಯಪ್ ಮುಚ್ಚಿದಾಗ ವಿತರಣೆ ಖಾತರಿಯಲ್ಲ.',
      notificationEnableCta: 'ಇನ್-ಬ್ರೌಸರ್ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ',
      notificationGranted:
        'ಇನ್-ಬ್ರೌಸರ್ ಎಚ್ಚರಿಕೆಗಳು ಸಕ್ರಿಯವಾಗಿವೆ (ಆ್ಯಪ್ ತೆರೆದಿರುವಾಗ)',
      notificationDenied:
        'ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಸೂಚನೆಗಳನ್ನು ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ; ಆ್ಯಪ್ ಒಳಗಿನ ಪಟ್ಟಿ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.',
      notificationUnsupported:
        'ಇಲ್ಲಿ ಬ್ರೌಸರ್ ಸೂಚನೆ API ಲಭ್ಯವಿಲ್ಲ; ಆ್ಯಪ್ ಒಳಗಿನ ಜ್ಞಾಪನೆ ಪಟ್ಟಿ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.',
      notificationDefault: 'ಇನ್-ಬ್ರೌಸರ್ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಇನ್ನೂ ಸಕ್ರಿಯಗೊಳಿಸಲಾಗಿಲ್ಲ.',
      upcomingTitle: 'ಮುಂಬರುವ ಮತ್ತು ಬಾಕಿ ಇರುವ ಔಷಧಿ ಜ್ಞಾಪನೆಗಳು',
      upcomingSubtitle:
        'ನಿಮ್ಮ ಉಳಿಸಿದ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ವೇಳಾಪಟ್ಟಿ (ಇಂದು ಮತ್ತು ನಾಳೆ)',
      upcomingEmpty:
        'ಇಂದು ಅಥವಾ ನಾಳೆಗಾಗಿ ಯಾವುದೇ ನಿಗದಿತ ಜ್ಞಾಪನೆಗಳಿಲ್ಲ. ಡೋಸ್‌ಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಲು ಜ್ಞಾಪನೆ ಸಮಯದೊಂದಿಗೆ ಔಷಧಿ ಸೇರಿಸಿ.',
      dashboardCardTitle: 'ನಿಗದಿತ ಔಷಧಿ ಜ್ಞಾಪನೆಗಳು',
      dashboardCardSubtitle: 'ಬಳಕೆದಾರ-ದಾಖಲಿತ ವೇಳಾಪಟ್ಟಿ (ಆಫ್‌ಲೈನ್)',
      openMedicinesCta: 'ಔಷಧಿಗಳನ್ನು ನಿರ್ವಹಿಸಿ',
      activeTab: 'ಸಕ್ರಿಯ',
      discontinuedTab: 'ನಿಲ್ಲಿಸಲಾದ',
      activeEmpty: 'ಯಾವುದೇ ಸಕ್ರಿಯ ನಿಗದಿತ ಔಷಧಿಗಳು ದಾಖಲಾಗಿಲ್ಲ.',
      discontinuedEmpty: 'ಯಾವುದೇ ನಿಲ್ಲಿಸಲಾದ ಔಷಧಿಗಳಿಲ್ಲ.',
      doseHistoryTitle: 'ಡೋಸ್ ಇತಿಹಾಸ (ದಿನಾಂಕ-ಕ್ರಮದಲ್ಲಿ)',
      doseHistorySubtitle:
        'ತೆಗೆದುಕೊಂಡ, ಬಿಟ್ಟ ಮತ್ತು ತಪ್ಪಿದ ಡೋಸ್‌ಗಳ ಸಂರಕ್ಷಿತ ದಾಖಲೆ',
      doseHistoryEmpty: 'ಇನ್ನೂ ಯಾವುದೇ ಡೋಸ್ ಕ್ರಿಯೆಗಳು ದಾಖಲಾಗಿಲ್ಲ.',
      nameLabel: 'ಔಷಧಿಯ ಹೆಸರು (ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ನಿಂದ)',
      namePlaceholder: 'ನಿಮ್ಮ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ನಲ್ಲಿರುವ ನಿಖರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ',
      dosageLabel: 'ಡೋಸ್ ಸೂಚನೆಗಳು (ಬರೆದಂತೆ ನಿಖರವಾಗಿ)',
      dosagePlaceholder: 'ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ನಿಂದ ನಿಖರ ಡೋಸ್ ಪಠ್ಯವನ್ನು ನಮೂದಿಸಿ',
      frequencyLabel: 'ನಿಗದಿತ ಆವರ್ತನ',
      reminderTimesLabel: 'ದೈನಂದಿನ ಜ್ಞಾಪನೆ ಸಮಯಗಳು',
      addTimeCta: 'ಸಮಯ ಸೇರಿಸಿ',
      removeTimeAria: 'ಜ್ಞಾಪನೆ ಸಮಯ ತೆಗೆದುಹಾಕಿ',
      startDateLabel: 'ಪ್ರಾರಂಭ ದಿನಾಂಕ',
      endDateLabel: 'ಮುಕ್ತಾಯ ದಿನಾಂಕ (ಐಚ್ಛಿಕ)',
      clinicianLabel: 'ಪ್ರಿಸ್ಕ್ರೈಬ್ ಮಾಡಿದ ಆರೋಗ್ಯ ತಜ್ಞರು (ಐಚ್ಛಿಕ)',
      clinicianPlaceholder: 'ಉದಾ., ಕ್ಲಿನಿಕ್ ಅಥವಾ ವೈದ್ಯರ ಹೆಸರು',
      notesLabel: 'ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಟಿಪ್ಪಣಿಗಳು (ಐಚ್ಛಿಕ)',
      notesPlaceholder: 'ನಿಮ್ಮ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ನ ಹೆಚ್ಚುವರಿ ಸೂಚನೆಗಳು...',
      statusActive: 'ಸಕ್ರಿಯ',
      statusDiscontinued: 'ನಿಲ್ಲಿಸಲಾಗಿದೆ',
      dueUnloggedBadge: 'ಬಾಕಿ • ದಾಖಲಾಗಿಲ್ಲ',
      upcomingBadge: 'ಮುಂಬರುವ',
      todayLabel: 'ಇಂದು',
      tomorrowLabel: 'ನಾಳೆ',
      recordedAtLabel: 'ದಾಖಲಾದ ಸಮಯ',
      logPrnDoseCta: 'ಅಗತ್ಯವಿರುವ ಡೋಸ್ ದಾಖಲಿಸಿ',
      validationSummary: 'ಉಳಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಕೆಳಗಿನವುಗಳನ್ನು ಸರಿಪಡಿಸಿ:',
      errors: {
        nameRequired: 'ನಿಮ್ಮ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ನಿಂದ ಔಷಧಿಯ ಹೆಸರು ಅಗತ್ಯವಿದೆ.',
        dosageRequired:
          'ಡೋಸ್ ಸೂಚನೆಗಳು (ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ನಲ್ಲಿ ಬರೆದಂತೆ) ಅಗತ್ಯವಿದೆ.',
        frequencyRequired: 'ದಯವಿಟ್ಟು ನಿಗದಿತ ಆವರ್ತನವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        reminderTimeRequired:
          'ನಿಗದಿತ ಔಷಧಿಗೆ ಕನಿಷ್ಠ ಒಂದು ಜ್ಞಾಪನೆ ಸಮಯವನ್ನು ಸೇರಿಸಿ.',
        reminderTimeInvalid:
          'ಜ್ಞಾಪನೆ ಸಮಯಗಳು ಮಾನ್ಯ 24-ಗಂಟೆ HH:MM ಸ್ವರೂಪದಲ್ಲಿರಬೇಕು.',
        startDateInvalid: 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಪ್ರಾರಂಭ ದಿನಾಂಕವನ್ನು ನಮೂದಿಸಿ.',
        endDateInvalid: 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಮುಕ್ತಾಯ ದಿನಾಂಕವನ್ನು ನಮೂದಿಸಿ.',
        endDateBeforeStart:
          'ಮುಕ್ತಾಯ ದಿನಾಂಕವು ಪ್ರಾರಂಭ ದಿನಾಂಕಕ್ಕಿಂತ ಮುಂಚಿತವಾಗಿರಲು ಸಾಧ್ಯವಿಲ್ಲ.',
        duplicateActiveMedicine:
          'ಅದೇ ಹೆಸರು, ಡೋಸ್ ಮತ್ತು ಪ್ರಾರಂಭ ದಿನಾಂಕದೊಂದಿಗೆ ಸಕ್ರಿಯ ಔಷಧಿ ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ.',
      },
      frequencies: {
        once_daily: 'ದಿನಕ್ಕೆ ಒಂದು ಬಾರಿ',
        twice_daily: 'ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ',
        three_times_daily: 'ದಿನಕ್ಕೆ ಮೂರು ಬಾರಿ',
        as_needed: 'ಅಗತ್ಯವಿದ್ದಾಗ (PRN)',
        custom: 'ಕಸ್ಟಮ್ ವೇಳಾಪಟ್ಟಿ',
      },
      doseActions: {
        taken: 'ತೆಗೆದುಕೊಂಡಿದೆ',
        skipped: 'ಬಿಟ್ಟಿದೆ',
        missed: 'ತಪ್ಪಿದೆ',
      },
    },
    appointments: {
      pageTitle: 'ವೈದ್ಯರ ಭೇಟಿ ಮತ್ತು ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು',
      pageSubtitle:
        'ಮುಂಬರುವ ಭೇಟಿಗಳು, ಕೇಳಬೇಕಾದ ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಸಲಹಾ ಟಿಪ್ಪಣಿಗಳನ್ನು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಉಳಿಸಿ.',
      addTitle: 'ಹೊಸ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಸೇರಿಸಿ',
      editTitle: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಸಂಪಾದಿಸಿ',
      addCta: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಸೇರಿಸಿ',
      saveCta: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಉಳಿಸಿ',
      updateCta: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ನವೀಕರಿಸಿ',
      cancelCta: 'ರದ್ದುಮಾಡಿ',
      editCta: 'ಸಂಪಾದಿಸಿ',
      markCompletedCta: 'ಪೂರ್ಣಗೊಂಡಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      cancelAppointmentCta: 'ಭೇಟಿ ರದ್ದುಮಾಡಿ',
      confirmCancelTitle: 'ಈ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ರದ್ದುಮಾಡುವುದೇ?',
      confirmCancelBody:
        'ಇದು ಭೇಟಿಯನ್ನು ರದ್ದುಗೊಂಡಿದೆ ಎಂದು ಗುರುತಿಸಿ ಹಿಂದಿನ ಭೇಟಿಗಳಿಗೆ ಸ್ಥಳಾಂತರಿಸುತ್ತದೆ ಮತ್ತು ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಳು ಹಾಗೂ ಟಿಪ್ಪಣಿಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸುತ್ತದೆ.',
      confirmCancelCta: 'ರದ್ದುಮಾಡುವಿಕೆಯನ್ನು ದೃಢೀಕರಿಸಿ',
      safetyTitle: 'ಬಳಕೆದಾರರು ದಾಖಲಿಸಿದ ಭೇಟಿ ಟಿಪ್ಪಣಿಗಳು ಮಾತ್ರ',
      safetyBody:
        'ಎಲ್ಲಾ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ವಿವರಗಳು, ಅವಲೋಕನಗಳು ಮತ್ತು ಫಾಲೋ-ಅಪ್ ಟಿಪ್ಪಣಿಗಳು ವೈಯಕ್ತಿಕ ಸಂಘಟನೆಗಾಗಿ ನೀವು ದಾಖಲಿಸಿದವು — ಇವು ಪರಿಶೀಲಿಸಿದ ವೈದ್ಯಕೀಯ ದಾಖಲೆ, ರೋಗನಿರ್ಣಯ ಅಥವಾ ಚಿಕಿತ್ಸಾ ಸಲಹೆಯಲ್ಲ. ಯಾವುದೇ ಭೇಟಿಯನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಪೂರ್ಣಗೊಂಡಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗುವುದಿಲ್ಲ.',
      userEnteredBadge: 'ಬಳಕೆದಾರ-ದಾಖಲಿತ ದಾಖಲೆ',
      upcomingTitle: 'ಮುಂಬರುವ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು',
      upcomingSubtitle: 'ದಿನಾಂಕ ಮತ್ತು ಸಮಯದ ಕ್ರಮದಲ್ಲಿ (ಹತ್ತಿರದ ಭೇಟಿ ಮೊದಲು)',
      upcomingEmpty: 'ಯಾವುದೇ ಮುಂಬರುವ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು ನಿಗದಿಯಾಗಿಲ್ಲ.',
      pastTitle: 'ಹಿಂದಿನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು',
      pastSubtitle: 'ಪೂರ್ಣಗೊಂಡ ಮತ್ತು ರದ್ದುಗೊಂಡ ಭೇಟಿಗಳು (ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ)',
      pastEmpty: 'ಇನ್ನೂ ಯಾವುದೇ ಹಿಂದಿನ ಅಥವಾ ರದ್ದುಗೊಂಡ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳಿಲ್ಲ.',
      datePassedStillUpcoming: 'ದಿನಾಂಕ ಕಳೆದಿದೆ • ಇನ್ನೂ ಮುಂಬರುವ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ',
      dashboardCardTitle: 'ಮುಂದಿನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಸಾರಾಂಶ',
      dashboardCardSubtitle: 'ಮುಂಬರುವ ಭೇಟಿ ಜ್ಞಾಪನೆ ಮತ್ತು ಇತಿಹಾಸ',
      dashboardEmpty: 'ಇನ್ನೂ ಯಾವುದೇ ಮುಂಬರುವ ವೈದ್ಯರ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ನಿಗದಿಯಾಗಿಲ್ಲ.',
      openAppointmentsCta: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಇತಿಹಾಸ',
      reminderToday: 'ಇಂದು',
      reminderTomorrow: 'ನಾಳೆ',
      reminderInDays: 'ದಿನಗಳು ಬಾಕಿ',
      reminderPastDue: 'ದಿನಾಂಕ ಕಳೆದಿದೆ (ಸ್ಥಿತಿ ನವೀಕರಿಸಿ)',
      titleLabel: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಶೀರ್ಷಿಕೆ',
      titlePlaceholder: 'ಉದಾ., ನಿಯಮಿತ ತಪಾಸಣೆ ಭೇಟಿ (ಡೆಮೊ)',
      clinicianLabel: 'ವೈದ್ಯರ ಹೆಸರು',
      clinicianPlaceholder: 'ಉದಾ., ಡಾ. ಕವಿತಾ (ಡೆಮೊ)',
      clinicLabel: 'ಆಸ್ಪತ್ರೆ ಅಥವಾ ಕ್ಲಿನಿಕ್ ಹೆಸರು',
      clinicPlaceholder: 'ಉದಾ., ಸಮುದಾಯ ಆರೋಗ್ಯ ಕ್ಲಿನಿಕ್ (ಡೆಮೊ)',
      dateLabel: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ದಿನಾಂಕ',
      timeLabel: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಸಮಯ',
      locationLabel: 'ಸ್ಥಳ',
      locationPlaceholder: 'ಉದಾ., ಕೊಠಡಿ 204 / ನೆಲ ಮಹಡಿ',
      typeLabel: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಪ್ರಕಾರ',
      contactLabel: 'ಸಂಪರ್ಕ ಮಾಹಿತಿ (ಐಚ್ಛಿಕ)',
      contactPlaceholder: 'ಉದಾ., ಕ್ಲಿನಿಕ್ ದೂರವಾಣಿ',
      notesLabel: 'ವೈಯಕ್ತಿಕ ಟಿಪ್ಪಣಿಗಳು (ಐಚ್ಛಿಕ)',
      notesPlaceholder: 'ಜೊತೆಯಲ್ಲಿ ತೆಗೆದುಕೊಂಡು ಹೋಗಬೇಕಾದ ವರದಿಗಳು...',
      questionsTitle: 'ವೈದ್ಯರಿಗಾಗಿ ಪ್ರಶ್ನೆಗಳು',
      questionsToggleCta: 'ಪ್ರಶ್ನೆಗಳು',
      questionPlaceholder: 'ನೀವು ಕೇಳಲು ಬಯಸುವ ಪ್ರಶ್ನೆಯನ್ನು ಬರೆಯಿರಿ...',
      addQuestionCta: 'ಪ್ರಶ್ನೆ ಸೇರಿಸಿ',
      saveQuestionCta: 'ಉಳಿಸಿ',
      discussedBadge: 'ಚರ್ಚಿಸಲಾಗಿದೆ',
      unansweredBadge: 'ಉತ್ತರಿಸಲಾಗಿಲ್ಲ',
      markDiscussedCta: 'ಚರ್ಚಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      markUnansweredCta: 'ಉತ್ತರಿಸಲಾಗಿಲ್ಲ ಎಂದು ಇರಿಸಿ',
      unansweredPreservedLabel: 'ಉತ್ತರಿಸದ ಪ್ರಶ್ನೆಗಳು ಉಳಿದಿವೆ',
      questionsEmpty: 'ಈ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗೆ ಇನ್ನೂ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳನ್ನು ಸೇರಿಸಲಾಗಿಲ್ಲ.',
      consultationTitle: 'ಸಲಹಾ ಟಿಪ್ಪಣಿಗಳು',
      consultationToggleCta: 'ಸಲಹಾ ಟಿಪ್ಪಣಿಗಳು',
      consultationNotice:
        'ಬಳಕೆದಾರರು ದಾಖಲಿಸಿದ ಭೇಟಿ ಸಾರಾಂಶ ಮಾತ್ರ — ಪರಿಶೀಲಿಸಿದ ವೈದ್ಯಕೀಯ ದಾಖಲೆಯಲ್ಲ.',
      summaryLabel: 'ಸಲಹಾ ಸಾರಾಂಶ',
      summaryPlaceholder: 'ಭೇಟಿಯಲ್ಲಿ ಚರ್ಚಿಸಿದ ವಿಷಯಗಳ ಸಂಕ್ಷಿಪ್ತ ಸಾರಾಂಶ...',
      observationsLabel: 'ವೈದ್ಯರು ಹಂಚಿಕೊಂಡ ಅವಲೋಕನಗಳು (ಬಳಕೆದಾರ-ದಾಖಲಿತ)',
      observationsPlaceholder: 'ಭೇಟಿಯ ಸಮಯದಲ್ಲಿ ನಿಮಗೆ ತಿಳಿಸಿದ ಅಂಶಗಳು...',
      recommendationsLabel: 'ಬಳಕೆದಾರರು ದಾಖಲಿಸಿದ ಸಲಹೆಗಳು',
      recommendationsPlaceholder: 'ನೀವು ಬರೆದಿಟ್ಟುಕೊಂಡ ಸಾಮಾನ್ಯ ಸಲಹೆ ಅಥವಾ ಮುಂದಿನ ಹಂತಗಳು...',
      followUpLabel: 'ಫಾಲೋ-ಅಪ್ ಸೂಚನೆಗಳು',
      followUpPlaceholder: 'ಮುಂದಿನ ಭೇಟಿಗಾಗಿ ಟಿಪ್ಪಣಿಗಳು...',
      nextDateLabel: 'ಮುಂದಿನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ದಿನಾಂಕ (ಐಚ್ಛಿಕ)',
      saveConsultationCta: 'ಸಲಹಾ ಟಿಪ್ಪಣಿಗಳನ್ನು ಉಳಿಸಿ',
      consultationSaved: 'ಸಲಹಾ ಟಿಪ್ಪಣಿಗಳನ್ನು ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.',
      validationSummary: 'ಉಳಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಕೆಳಗಿನವುಗಳನ್ನು ಸರಿಪಡಿಸಿ:',
      errors: {
        titleRequired: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಶೀರ್ಷಿಕೆ ಅಗತ್ಯವಿದೆ.',
        clinicianRequired: 'ವೈದ್ಯರ ಹೆಸರು ಅಗತ್ಯವಿದೆ.',
        clinicRequired: 'ಆಸ್ಪತ್ರೆ ಅಥವಾ ಕ್ಲಿನಿಕ್ ಹೆಸರು ಅಗತ್ಯವಿದೆ.',
        dateInvalid: 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ದಿನಾಂಕವನ್ನು ನಮೂದಿಸಿ.',
        timeInvalid: 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಸಮಯ (HH:MM) ನಮೂದಿಸಿ.',
        locationRequired: 'ಸ್ಥಳ ಅಗತ್ಯವಿದೆ.',
        typeInvalid: 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        duplicateAppointment:
          'ಈ ಶೀರ್ಷಿಕೆ, ದಿನಾಂಕ ಮತ್ತು ಸಮಯದೊಂದಿಗೆ ಸಕ್ರಿಯ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಈಗಾಗಲೇ ಅಸ್ತಿತ್ವದಲ್ಲಿದೆ.',
        nextDateInvalid: 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಮುಂದಿನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ದಿನಾಂಕವನ್ನು ನಮೂದಿಸಿ.',
        nextDateBeforeVisit:
          'ಮುಂದಿನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ದಿನಾಂಕವು ಪ್ರಸ್ತುತ ಭೇಟಿ ದಿನಾಂಕಕ್ಕಿಂತ ಮುಂಚಿತವಾಗಿರಲು ಸಾಧ್ಯವಿಲ್ಲ.',
        notesEmpty: 'ಉಳಿಸುವ ಮೊದಲು ಕನಿಷ್ಠ ಒಂದು ಸಲಹಾ ಟಿಪ್ಪಣಿ ಕ್ಷೇತ್ರವನ್ನು ಭರ್ತಿ ಮಾಡಿ.',
        questionRequired: 'ದಯವಿಟ್ಟು ಪ್ರಶ್ನೆಯನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳು).',
      },
      types: {
        routine_anc: 'ನಿಯಮಿತ ANC ತಪಾಸಣೆ',
        ultrasound_scan: 'ಸ್ಕ್ಯಾನ್ / ಅಲ್ಟ್ರಾಸೌಂಡ್ ಭೇಟಿ',
        lab_visit: 'ಲ್ಯಾಬ್ / ಸ್ಕ್ರೀನಿಂಗ್ ಭೇಟಿ',
        consultation: 'ಸಾಮಾನ್ಯ ಸಮಾಲೋಚನೆ',
        follow_up: 'ಫಾಲೋ-ಅಪ್ ಭೇಟಿ',
        other: 'ಇತರೆ',
      },
      statuses: {
        upcoming: 'ಮುಂಬರುವ',
        completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
        cancelled: 'ರದ್ದುಗೊಂಡಿದೆ',
      },
    },
    healthReport: {
      pageTitle: 'ಗರ್ಭಧಾರಣೆ ಆರೋಗ್ಯ ವರದಿ',
      pageSubtitle:
        'ನೀವು ಉಳಿಸಿದ ದಾಖಲೆಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿಕೊಂಡು ಆಫ್‌ಲೈನ್ ಮುದ್ರಣ ಸಾರಾಂಶ ಮತ್ತು ಸ್ಥಳೀಯ JSON ಬ್ಯಾಕಪ್ ರಚಿಸಿ.',
      navCta: 'ಆರೋಗ್ಯ ವರದಿ',
      backToPregnancyCta: 'ಗರ್ಭಧಾರಣೆಗೆ ಹಿಂತಿರುಗಿ',
      reportDocumentTitle: 'ಸಹೇಲಿ ಆಫ್‌ಲೈನ್ — ಗರ್ಭಧಾರಣೆ ಆರೋಗ್ಯ ಸಾರಾಂಶ',
      generatedDateLabel: 'ವರದಿ ರಚಿಸಿದ ದಿನಾಂಕ',
      reportingPeriodLabel: 'ವರದಿ ಅವಧಿ',
      allRecordsPeriod: 'ಲಭ್ಯವಿರುವ ಎಲ್ಲಾ ದಾಖಲೆಗಳು',
      customPeriodRange: '{start} ರಿಂದ {end}',
      refreshCta: 'ಇತ್ತೀಚಿನ ಡೇಟಾ ರಿಫ್ರೆಶ್ ಮಾಡಿ',
      printPdfCta: 'ಮುದ್ರಿಸಿ / PDF ಉಳಿಸಿ',
      exportJsonCta: 'JSON ಬ್ಯಾಕಪ್ ರಫ್ತು ಮಾಡಿ',
      plainExportWarning:
        'ಈ ವರದಿ ಅಥವಾ JSON ಫೈಲ್‌ನಲ್ಲಿ ಸೂಕ್ಷ್ಮ ಆರೋಗ್ಯ ಮಾಹಿತಿ ಇರಬಹುದು ಮತ್ತು ಸಹೇಲಿ ಆಫ್‌ಲೈನ್ ಅದನ್ನು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡುವುದಿಲ್ಲ. ಫೈಲ್ ಉಳಿಸುವ ಸ್ಥಳದ ಮೇಲೆ ನಿಮಗೆ ನಂಬಿಕೆ ಇದ್ದರೆ ಮಾತ್ರ ಮುಂದುವರಿಯಿರಿ.',
      exportSuccess: 'ಸ್ಥಳೀಯ JSON ಬ್ಯಾಕಪ್ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ.',
      printHint:
        'ಸಲಹೆ: ಆಫ್‌ಲೈನ್ PDF ಪ್ರತಿಯನ್ನು ಉಳಿಸಲು ಬ್ರೌಸರ್ ಪ್ರಿಂಟ್ ಡೈಲಾಗ್‌ನಲ್ಲಿ "Save as PDF" ಆಯ್ಕೆಮಾಡಿ.',
      localPrivacyNote:
        'ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಸಂಪೂರ್ಣವಾಗಿ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ರಚಿಸಲಾಗಿದೆ. ಯಾವುದೇ ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲಾಗುವುದಿಲ್ಲ.',
      nonDiagnosticTitle: 'ವೈಯಕ್ತಿಕ ದಾಖಲೆ ಸಾರಾಂಶ — ವೈದ್ಯಕೀಯ ರೋಗನಿರ್ಣಯವಲ್ಲ',
      nonDiagnosticBody:
        'ಈ ವರದಿಯು ಸಹೇಲಿ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾದ ಬಳಕೆದಾರ-ನಮೂದಿತ ದಾಖಲೆಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ. ಇದು ರೋಗನಿರ್ಣಯ ಮಾಡುವುದಿಲ್ಲ, ಗರ್ಭಧಾರಣೆಯ ಫಲಿತಾಂಶವನ್ನು ಊಹಿಸುವುದಿಲ್ಲ ಅಥವಾ ಚಿಕಿತ್ಸೆ/ಔಷಧಿಗಳನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ. ಲಭ್ಯವಿಲ್ಲದ ವಿಭಾಗಗಳನ್ನು ನಕಾರಾತ್ಮಕ ಫಲಿತಾಂಶವೆಂದು ಪರಿಗಣಿಸಲಾಗುವುದಿಲ್ಲ.',
      userEnteredLabel: 'ಬಳಕೆದಾರರು ನಮೂದಿಸಿದ ಮಾಹಿತಿ',
      userEnteredPrescriptionBadge: 'ಬಳಕೆದಾರರು ನಮೂದಿಸಿದ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಮಾಹಿತಿ',
      userEnteredConsultationBadge:
        'ಬಳಕೆದಾರರು ದಾಖಲಿಸಿದ ಭೇಟಿ ಟಿಪ್ಪಣಿಗಳು (ವೈದ್ಯಕೀಯವಾಗಿ ಪರಿಶೀಲಿಸಲ್ಪಟ್ಟಿಲ್ಲ)',
      filterTitle: 'ದಿನಾಂಕ-ಶ್ರೇಣಿ ಫಿಲ್ಟರ್',
      presets: {
        all: 'ಲಭ್ಯವಿರುವ ಎಲ್ಲಾ ದಾಖಲೆಗಳು',
        w4: 'ಕಳೆದ 4 ವಾರಗಳು',
        w8: 'ಕಳೆದ 8 ವಾರಗಳು',
        w12: 'ಕಳೆದ 12 ವಾರಗಳು',
        custom: 'ಕಸ್ಟಮ್ ದಿನಾಂಕ ಶ್ರೇಣಿ',
      },
      fromDateLabel: 'ಪ್ರಾರಂಭ ದಿನಾಂಕ',
      toDateLabel: 'ಅಂತಿಮ ದಿನಾಂಕ',
      errors: {
        invalidCustomDates: 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಪ್ರಾರಂಭ ಮತ್ತು ಅಂತಿಮ ದಿನಾಂಕಗಳನ್ನು ನಮೂದಿಸಿ.',
        customEndBeforeStart:
          'ಅಂತಿಮ ದಿನಾಂಕವು ಪ್ರಾರಂಭ ದಿನಾಂಕಕ್ಕಿಂತ ಮುಂಚಿತವಾಗಿರಲು ಸಾಧ್ಯವಿಲ್ಲ.',
      },
      emptyAllTitle: 'ಯಾವುದೇ ಗರ್ಭಧಾರಣೆ ಅಥವಾ ಭೇಟಿ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ',
      emptyAllBody:
        'ಮೊದಲು ಗರ್ಭಧಾರಣೆಯ ಪ್ರೊಫೈಲ್ ರಚಿಸಿ, ಸಾಪ್ತಾಹಿಕ ತಪಾಸಣೆ ದಾಖಲಿಸಿ, ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್‌ಗಳನ್ನು ಸೇರಿಸಿ ಅಥವಾ ವೈದ್ಯರ ಭೇಟಿಯನ್ನು ಉಳಿಸಿ. ಈ ವರದಿಯು ಕಾಲ್ಪನಿಕ ಆರೋಗ್ಯ ದಾಖಲೆಗಳನ್ನು ರಚಿಸುವುದಿಲ್ಲ.',
      sectionA: 'A. ಗರ್ಭಧಾರಣೆ ಪ್ರೊಫೈಲ್',
      sectionB: 'B. ಗರ್ಭಧಾರಣೆ ಪ್ರಗತಿ',
      sectionC: 'C. ಸಾಪ್ತಾಹಿಕ ತಪಾಸಣೆ ಇತಿಹಾಸ',
      sectionD: 'D. ಲಕ್ಷಣಗಳ ಪ್ರವೃತ್ತಿಗಳು',
      sectionE: 'E. ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ದಾಖಲೆಗಳು',
      sectionF: 'F. ಔಷಧಿ ಡೋಸ್ ಇತಿಹಾಸ',
      sectionG: 'G. ವೈದ್ಯರ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು',
      sectionH: 'H. ಆರೋಗ್ಯ ತಜ್ಞರಿಗಾಗಿ ಪ್ರಶ್ನೆಗಳು',
      profileUnavailable:
        'ಗರ್ಭಧಾರಣೆಯ ಪ್ರೊಫೈಲ್ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ. ಯಾವುದೇ ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ರಚಿಸಲಾಗಿಲ್ಲ.',
      fullNameLabel: 'ಪೂರ್ಣ ಹೆಸರು',
      dobLabel: 'ಜನ್ಮ ದಿನಾಂಕ',
      bloodGroupLabel: 'ರಕ್ತದ ಗುಂಪು',
      emergencyContactLabel: 'ತುರ್ತು ಸಂಪರ್ಕ',
      lmpDateLabel: 'ಕೊನೆಯ ಮುಟ್ಟಿನ ದಿನಾಂಕ (LMP)',
      lmpEddLabel: 'LMP-ಅಂದಾಜು ಪ್ರಸವ ದಿನಾಂಕ',
      clinicianEddLabel: 'ವೈದ್ಯರು ನೀಡಿದ ಪ್ರಸವ ದಿನಾಂಕ',
      activeDatingMethodLabel: 'ಸಕ್ರಿಯ ಲೆಕ್ಕಾಚಾರ ವಿಧಾನ',
      datingMethodLmp: 'LMP ಯಿಂದ ಅಂದಾಜು (+280 ದಿನಗಳು)',
      datingMethodClinician: 'ವೈದ್ಯರು ನೀಡಿದ ಪ್ರಸವ ದಿನಾಂಕ',
      notProvidedLabel: 'ನಮೂದಿಸಲಾಗಿಲ್ಲ',
      profileNotesLabel: 'ಪ್ರೊಫೈಲ್ ಟಿಪ್ಪಣಿಗಳು',
      gestationalAgeLabel: 'ಪ್ರಸ್ತುತ ಗರ್ಭಾವಸ್ಥೆಯ ಅವಧಿ',
      weeksDaysFormat: '{weeks}ವಾ {days}ದಿ',
      trimesterLabel: 'ಪ್ರಸ್ತುತ ತ್ರೈಮಾಸಿಕ',
      trimester1: 'ಮೊದಲ ತ್ರೈಮಾಸಿಕ (0–13 ವಾರಗಳು)',
      trimester2: 'ಎರಡನೇ ತ್ರೈಮಾಸಿಕ (14–27 ವಾರಗಳು)',
      trimester3: 'ಮೂರನೇ ತ್ರೈಮಾಸಿಕ (28+ ವಾರಗಳು)',
      activeEddLabel: 'ಸಕ್ರಿಯ ಅಂದಾಜು ಪ್ರಸವ ದಿನಾಂಕ',
      daysRemainingLabel: 'ಅಂದಾಜು ಉಳಿದ ದಿನಗಳು',
      daysPastDueLabel: 'ಅಂದಾಜು ದಿನಾಂಕದ ನಂತರ ಕಳೆದ ದಿನಗಳು',
      calculationDisclaimer:
        'ಅಂದಾಜು ದಿನಾಂಕಗಳು ಮತ್ತು ಗರ್ಭಾವಸ್ಥೆಯ ಅವಧಿಯು ಮೇಲೆ ತೋರಿಸಿರುವ ಸಕ್ರಿಯ ಲೆಕ್ಕಾಚಾರ ವಿಧಾನವನ್ನು ಆಧರಿಸಿದ ಮಾಹಿತಿಯುಕ್ತ ಅಂದಾಜುಗಳಾಗಿವೆ, ವೈದ್ಯಕೀಯ ದೃಢೀಕರಣವಲ್ಲ.',
      checkInsEmpty: 'ಈ ವರದಿ ಅವಧಿಯಲ್ಲಿ ಯಾವುದೇ ಸಾಪ್ತಾಹಿಕ ತಪಾಸಣೆ ದಾಖಲಾಗಿಲ್ಲ.',
      dateCol: 'ದಿನಾಂಕ',
      weekCol: 'ದಾಖಲಿಸಿದ ವಾರ',
      moodCol: 'ಮನಸ್ಥಿತಿ',
      energyCol: 'ಶಕ್ತಿ',
      sleepCol: 'ನಿದ್ರೆ',
      symptomsCol: 'ಲಕ್ಷಣಗಳು',
      notesCol: 'ಬಳಕೆದಾರರ ಟಿಪ್ಪಣಿಗಳು',
      trendsEmpty:
        'ಈ ವರದಿ ಅವಧಿಯಲ್ಲಿ ಯಾವುದೇ ತಪಾಸಣೆ ಇಲ್ಲ, ಆದ್ದರಿಂದ ಲಕ್ಷಣಗಳ ಪ್ರವೃತ್ತಿಗಳು ಲಭ್ಯವಿಲ್ಲ.',
      includedCheckInsLabel: 'ಒಳಗೊಂಡಿರುವ ತಪಾಸಣೆಗಳು',
      symptomFreqHeading: 'ದಾಖಲಾದ ಲಕ್ಷಣಗಳು ("ಯಾವುದೂ ಇಲ್ಲ" ಹೊರತುಪಡಿಸಿ)',
      moodDistHeading: 'ಮನಸ್ಥಿತಿ ವಿತರಣೆ',
      energyDistHeading: 'ಶಕ್ತಿ ಮಟ್ಟದ ವಿತರಣೆ',
      sleepDistHeading: 'ನಿದ್ರೆಯ ಗುಣಮಟ್ಟದ ವಿತರಣೆ',
      medicinesEmpty:
        'ಈ ವರದಿ ಅವಧಿಯಲ್ಲಿ ಬಳಕೆದಾರರು ದಾಖಲಿಸಿದ ಯಾವುದೇ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ದಾಖಲೆಗಳಿಲ್ಲ.',
      medicineCol: 'ಔಷಧಿ',
      dosageCol: 'ನಿಖರ ಡೋಸೇಜ್',
      frequencyCol: 'ಆವರ್ತನ',
      datesCol: 'ಪ್ರಾರಂಭ / ಅಂತಿಮ',
      statusCol: 'ಸ್ಥಿತಿ',
      doseLogsEmpty: 'ಈ ವರದಿ ಅವಧಿಯಲ್ಲಿ ಯಾವುದೇ ಔಷಧಿ ಡೋಸ್ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
      doseScheduledCol: 'ನಿಗದಿತ ಸಮಯ',
      doseSnapshotCol: 'ದಾಖಲಿಸಿದ ಸ್ನ್ಯಾಪ್‌ಶಾಟ್',
      doseActionCol: 'ಕ್ರಿಯೆ',
      doseRecordedAtCol: 'ದಾಖಲಿಸಿದ ಸಮಯ',
      appointmentsEmpty:
        'ಈ ವರದಿ ಅವಧಿಯಲ್ಲಿ ಯಾವುದೇ ವೈದ್ಯರ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು ದಾಖಲಾಗಿಲ್ಲ.',
      upcomingAppointmentsHeading: 'ಮುಂಬರುವ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು',
      pastAppointmentsHeading: 'ಹಿಂದಿನ ಮತ್ತು ಪೂರ್ಣಗೊಂಡ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು',
      clinicianClinicLabel: 'ವೈದ್ಯರು ಮತ್ತು ಕ್ಲಿನಿಕ್',
      locationLabel: 'ಸ್ಥಳ',
      consultationNotesHeading: 'ಸಲಹಾ ಟಿಪ್ಪಣಿಗಳು',
      summaryFieldLabel: 'ಸಾರಾಂಶ',
      observationsFieldLabel: 'ವೈದ್ಯರ ಅವಲೋಕನಗಳು (ಬಳಕೆದಾರ-ದಾಖಲಿತ)',
      recommendationsFieldLabel: 'ಸಲಹೆಗಳು (ಬಳಕೆದಾರ-ದಾಖಲಿತ)',
      followUpFieldLabel: 'ಫಾಲೋ-ಅಪ್ ಸೂಚನೆಗಳು',
      nextVisitFieldLabel: 'ಮುಂದಿನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ದಿನಾಂಕ',
      questionsEmpty:
        'ಈ ವರದಿ ಅವಧಿಯಲ್ಲಿ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳು ದಾಖಲಾಗಿಲ್ಲ.',
      unansweredHeading: 'ಉತ್ತರಿಸದ / ಬಾಕಿ ಪ್ರಶ್ನೆಗಳು',
      discussedHeading: 'ಚರ್ಚಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲಾದ ಪ್ರಶ್ನೆಗಳು',
      questionAppointmentLabel: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್',
    },
    storageErrors: {
      quotaExceeded:
        'ಸಾಧನದ ಸಂಗ್ರಹಣೆ ತುಂಬಿದೆ. ದಯವಿಟ್ಟು ಜಾಗವನ್ನು ತೆರವುಗೊಳಿಸಿ ಮತ್ತು ಮತ್ತೆ ಉಳಿಸಲು ಪ್ರಯತ್ನಿಸಿ. ನಿಮ್ಮ ನಮೂದುಗಳು ಇನ್ನೂ ಪರದೆಯ ಮೇಲೆ ಇವೆ.',
      saveFailed:
        'ಸ್ಥಳೀಯ ಸಂಗ್ರಹಣೆಯಲ್ಲಿ ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      loadFailed: 'ಸಾಧನದ ಸಂಗ್ರಹಣೆಯಿಂದ ಉಳಿಸಿದ ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
      localFallbackActive:
        'ಈ ಬ್ರೌಸರ್ ಸೆಷನ್‌ನಲ್ಲಿ IndexedDB ಲಭ್ಯವಿಲ್ಲ. localStorage ಫಾಲ್‌ಬ್ಯಾಕ್ ಬಳಸಲಾಗುತ್ತಿದೆ.',
      dismiss: 'ಮುಚ್ಚಿರಿ',
    },
    security: {
      sectionTitle: 'ಗೌಪ್ಯತೆ ಮತ್ತು ಸುರಕ್ಷತೆ',
      sectionSubtitle:
        'ಐಚ್ಛಿಕ ಸ್ಥಳೀಯ AES-GCM-256 ಎನ್‌ಕ್ರಿಪ್ಷನ್, ಆಪ್ ಲಾಕ್, ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಿದ ಬ್ಯಾಕಪ್‌ಗಳು ಮತ್ತು ಸಂಪೂರ್ಣ ಡೇಟಾ ಅಳಿಸುವಿಕೆ.',
      encryptionStatusLabel: 'ಸ್ಥಳೀಯ ಎನ್‌ಕ್ರಿಪ್ಷನ್',
      statusEncrypted: 'ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆಗಿದೆ (AES-GCM-256)',
      statusDisabled: 'ಸಕ್ರಿಯವಾಗಿಲ್ಲ (ಸರಳ ಸಂಗ್ರಹಣೆ)',
      statusMigrating: 'ಮೈಗ್ರೇಷನ್ ಅಪೂರ್ಣವಾಗಿದೆ (ಪುನಃ ಪ್ರಾರಂಭಿಸಿ)',
      lockStatusLabel: 'ಲಾಕ್ ಸ್ಥಿತಿ',
      statusLocked: 'ಲಾಕ್ ಆಗಿದೆ',
      statusUnlocked: 'ಅನ್‌ಲಾಕ್ ಆಗಿದೆ',
      statusNotApplicable: 'ಆಫ್ (ಪಾಸ್‌ಫ್ರೇಸ್ ಹೊಂದಿಸಿಲ್ಲ)',
      lastBackupLabel: 'ಕೊನೆಯ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಿದ ಬ್ಯಾಕಪ್',
      neverBackedUp: 'ಇನ್ನೂ ಯಾವುದೇ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಬ್ಯಾಕಪ್ ರಫ್ತು ಮಾಡಿಲ್ಲ',
      autoLockLabel: 'ನಿಷ್ಕ್ರಿಯತೆಯ ನಂತರ ಆಟೋ-ಲಾಕ್',
      autoLockOptions: {
        m1: '1 ನಿಮಿಷ',
        m5: '5 ನಿಮಿಷಗಳು',
        m10: '10 ನಿಮಿಷಗಳು',
        m15: '15 ನಿಮಿಷಗಳು',
        m30: '30 ನಿಮಿಷಗಳು',
        never: 'ಆಫ್ (ಮ್ಯಾನುಯಲ್ ಲಾಕ್ ಮಾತ್ರ)',
      },
      enableEncryptionCta: 'ಪಾಸ್‌ಫ್ರೇಸ್ ಎನ್‌ಕ್ರಿಪ್ಷನ್ ಹೊಂದಿಸಿ',
      setupTitle: 'ಸ್ಥಳೀಯ ವಾಲ್ಟ್ ಪಾಸ್‌ಫ್ರೇಸ್ ರಚಿಸಿ',
      setupSubtitle:
        'Web Crypto PBKDF2 + AES-GCM-256 ಬಳಸಿ ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಿದ ಗರ್ಭಧಾರಣೆ ಪ್ರೊಫೈಲ್, ತಪಾಸಣೆ, ಔಷಧಿಗಳು, ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಮತ್ತು ಆರೋಗ್ಯ ದಾಖಲೆಗಳನ್ನು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡುತ್ತದೆ.',
      createPassphraseLabel: 'ಹೊಸ ಪಾಸ್‌ಫ್ರೇಸ್ (ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು)',
      confirmPassphraseLabel: 'ಪಾಸ್‌ಫ್ರೇಸ್ ದೃಢೀಕರಿಸಿ',
      passphrasePlaceholder: 'ನೀವು ನೆನಪಿನಲ್ಲಿಟ್ಟುಕೊಳ್ಳಬಲ್ಲ ಬಲವಾದ ಪಾಸ್‌ಫ್ರೇಸ್ ನಮೂದಿಸಿ',
      passphraseHint:
        'ನಿಮ್ಮ ಪಾಸ್‌ಫ್ರೇಸ್ ಅನ್ನು ಎಲ್ಲಿಯೂ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ. ಮರೆತರೆ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಿದ ದಾಖಲೆಗಳನ್ನು ಮರಳಿ ಪಡೆಯಲು ಸಾಧ್ಯವಿಲ್ಲ.',
      submitEnableCta: 'ಪ್ರಸ್ತುತ ದಾಖಲೆಗಳನ್ನು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಿ',
      cancelCta: 'ರದ್ದುಮಾಡಿ',
      migratingStatus: 'ಸ್ಥಳೀಯ ದಾಖಲೆಗಳನ್ನು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಿ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
      migrationSuccess: 'ಸ್ಥಳೀಯ ಆರೋಗ್ಯ ದಾಖಲೆಗಳು ಈಗ AES-GCM-256 ನೊಂದಿಗೆ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆಗಿವೆ.',
      migrationInterruptedTitle: 'ಅಪೂರ್ಣ ಎನ್‌ಕ್ರಿಪ್ಷನ್ ಮೈಗ್ರೇಷನ್ ಕಂಡುಬಂದಿದೆ',
      migrationInterruptedBody:
        'ಹಿಂದಿನ ಎನ್‌ಕ್ರಿಪ್ಷನ್ ಸೆಟಪ್ ಪೂರ್ಣಗೊಳ್ಳುವ ಮೊದಲು ನಿಂತಿತ್ತು. ನಿಮ್ಮ ದಾಖಲೆಗಳು ಸುರಕ್ಷಿತವಾಗಿವೆ—ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳಿಸಲು ಪಾಸ್‌ಫ್ರೇಸ್ ನಮೂದಿಸಿ.',
      retryMigrationCta: 'ಎನ್‌ಕ್ರಿಪ್ಷನ್ ಮೈಗ್ರೇಷನ್ ಮುಂದುವರಿಸಿ',
      unlockTitle: 'ಸಹೇಲಿ ಆಫ್‌ಲೈನ್ ಲಾಕ್ ಆಗಿದೆ',
      unlockSubtitle:
        'ಮೆಮೊರಿಯಲ್ಲಿ ಡಿಕ್ರಿಪ್ಷನ್ ಕೀ ಪಡೆಯಲು ನಿಮ್ಮ ಪಾಸ್‌ಫ್ರೇಸ್ ನಮೂದಿಸಿ. ಯಾವುದೇ ಡೇಟಾವನ್ನು ಹೊರಗೆ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ.',
      unlockPassphraseLabel: 'ವಾಲ್ಟ್ ಪಾಸ್‌ಫ್ರೇಸ್',
      unlockCta: 'ಸ್ಥಳೀಯ ದಾಖಲೆಗಳನ್ನು ಅನ್‌ಲಾಕ್ ಮಾಡಿ',
      unlockingStatus: 'ಕೀ ಪಡೆಯಲಾಗುತ್ತಿದೆ ಮತ್ತು ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
      lockNowCta: 'ಆಪ್ ಲಾಕ್ ಮಾಡಿ',
      lockedSidebarName: 'ಲಾಕ್ ಮಾಡಿದ ವಾಲ್ಟ್',
      lockedWelcomeNotice: 'ನಿಮ್ಮ ಆರೋಗ್ಯ ವಿಭಾಗಗಳನ್ನು ತೆರೆಯಲು ಆಪ್ ಅನ್‌ಲಾಕ್ ಮಾಡಿ.',
      privacyExplainTitle: 'ಸ್ಥಳೀಯ ಎನ್‌ಕ್ರಿಪ್ಷನ್ ಮತ್ತು ಗೌಪ್ಯತೆ ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ',
      privacyExplainBody:
        'ಸಕ್ರಿಯಗೊಳಿಸಿದಾಗ, ಸಂವೇದನಾಶೀಲ ಆರೋಗ್ಯ ದಾಖಲೆಗಳು PBKDF2-SHA256 (310,000 ಸುತ್ತುಗಳು) ಮತ್ತು ಪ್ರತಿ ದಾಖಲೆಗೆ ಪ್ರತ್ಯೇಕ ರ‍್ಯಾಂಡಮ್ IV ಮೂಲಕ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆಗುತ್ತವೆ. ದಾಖಲೆ ID ಗಳು, ಸಮಯಮುದ್ರೆಗಳು ಮತ್ತು ಲಾಕ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಓದಬಹುದಾಗಿರುತ್ತವೆ.',
      memoryCaveat:
        'ಗಮನಿಸಿ: ಅನ್‌ಲಾಕ್ ಆಗಿರುವಾಗ ಡಿಕ್ರಿಪ್ಟ್ ಮಾಡಿದ ಡೇಟಾ ಬ್ರೌಸರ್ ಮೆಮೊರಿಯಲ್ಲಿರುತ್ತದೆ ಮತ್ತು ಲಾಕ್ ಮಾಡಿದಾಗ ತೆರವುಗೊಳಿಸಲಾಗುತ್ತದೆ; ಆದರೆ ಎಲ್ಲಾ ಬ್ರೌಸರ್ ಎಂಜಿನ್‌ಗಳಲ್ಲಿ ತಕ್ಷಣದ ಮೆಮೊರಿ ಅಳಿಸುವಿಕೆಗೆ ಖಾತರಿ ನೀಡಲಾಗುವುದಿಲ್ಲ.',
      backupTitle: 'ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಿದ ಬ್ಯಾಕಪ್ ಮತ್ತು ಮರುಸ್ಥಾಪನೆ',
      backupSubtitle:
        'ಪಾಸ್‌ಫ್ರೇಸ್‌ನಿಂದ ರಕ್ಷಿಸಿದ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಬ್ಯಾಕಪ್ ಫೈಲ್ ರಚಿಸಿ ಅಥವಾ ಹಳೆಯ ಬ್ಯಾಕಪ್‌ನಿಂದ ಆಫ್‌ಲೈನ್ ಮರುಸ್ಥಾಪಿಸಿ.',
      backupPassphraseLabel: 'ಬ್ಯಾಕಪ್ ಪಾಸ್‌ಫ್ರೇಸ್ (ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು)',
      backupPassphraseConfirmLabel: 'ಬ್ಯಾಕಪ್ ಪಾಸ್‌ಫ್ರೇಸ್ ದೃಢೀಕರಿಸಿ',
      exportEncryptedCta: 'ಎನ್‌ಕ್ರಿಪ್ಟ್ ಬ್ಯಾಕಪ್ ರಫ್ತು ಮಾಡಿ',
      exportPlaintextJsonCta: 'ಸರಳ JSON ರಫ್ತು (ಎನ್‌ಕ್ರಿಪ್ಟ್ ರಹಿತ)',
      exportPlaintextWarning:
        'ಸರಳ JSON ಅನ್ನು ಈ ಸಾಧನದಲ್ಲಿರುವ ಯಾರಾದರೂ ಓದಬಹುದು. ಸಾಧ್ಯವಾದಾಗ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಬ್ಯಾಕಪ್ ಬಳಸಿ.',
      exportBackupSuccess: 'ಎನ್‌ಕ್ರಿಪ್ಟ್ ಬ್ಯಾಕಪ್ ಫೈಲ್ ಸ್ಥಳೀಯವಾಗಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ.',
      restoreTitle: 'ಎನ್‌ಕ್ರಿಪ್ಟ್ ಬ್ಯಾಕಪ್‌ನಿಂದ ಮರುಸ್ಥಾಪಿಸಿ',
      restoreSubtitle:
        'ಪ್ರಸ್ತುತ ದಾಖಲೆಗಳನ್ನು ಬದಲಾಯಿಸುವ ಮೊದಲು ಬ್ಯಾಕಪ್ ಅನ್ನು ಡಿಕ್ರಿಪ್ಟ್ ಮಾಡಿ ಮುನ್ನೋಟ ನೋಡಿ.',
      backupFileLabel: 'ಎನ್‌ಕ್ರಿಪ್ಟ್ ಬ್ಯಾಕಪ್ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ (.json)',
      importPassphraseLabel: 'ಬ್ಯಾಕಪ್ ಫೈಲ್ ಪಾಸ್‌ಫ್ರೇಸ್',
      decryptPreviewCta: 'ಡಿಕ್ರಿಪ್ಟ್ ಮಾಡಿ ಮತ್ತು ಮುನ್ನೋಟ ನೋಡಿ',
      previewTitle: 'ಬ್ಯಾಕಪ್ ಮುನ್ನೋಟ ಸಿದ್ಧವಾಗಿದೆ — ಡೇಟಾ ಬದಲಾಯಿಸುವ ಮೊದಲು ದೃಢೀಕರಿಸಿ',
      previewExportedAt: 'ರಫ್ತು ಮಾಡಿದ ದಿನಾಂಕ',
      previewProfile: 'ಗರ್ಭಧಾರಣೆ ಪ್ರೊಫೈಲ್',
      previewNone: 'ಯಾವುದೂ ಇಲ್ಲ',
      previewCheckIns: 'ಸಾಪ್ತಾಹಿಕ ತಪಾಸಣೆಗಳು',
      previewMedicines: 'ದಾಖಲಿಸಿದ ಔಷಧಿಗಳು',
      previewDoseLogs: 'ಡೋಸ್ ಲಾಗ್‌ಗಳು',
      previewAppointments: 'ವೈದ್ಯರ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು',
      previewQuestions: 'ವೈದ್ಯರಿಗಾಗಿ ಪ್ರಶ್ನೆಗಳು',
      previewRecords: 'ಆರೋಗ್ಯ ದಾಖಲೆಗಳು',
      replaceWarning:
        'ಮರುಸ್ಥಾಪಿಸುವುದರಿಂದ ಸ್ಥಳೀಯ ಸಂಗ್ರಹಣೆಯಲ್ಲಿರುವ ಎಲ್ಲಾ ಪ್ರಸ್ತುತ ದಾಖಲೆಗಳು ಮೇಲಿನ ಬ್ಯಾಕಪ್ ದಾಖಲೆಗಳಿಂದ ಬದಲಾಗುತ್ತವೆ.',
      confirmReplaceLabel:
        'ಇದು ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳೀಯ ದಾಖಲೆಗಳನ್ನು ಬದಲಾಯಿಸುತ್ತದೆ ಎಂದು ನಾನು ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೇನೆ.',
      confirmRestoreCta: 'ದೃಢೀಕರಿಸಿ ಮತ್ತು ಮರುಸ್ಥಾಪಿಸಿ',
      cancelRestoreCta: 'ಆಮದು ರದ್ದುಮಾಡಿ',
      restoreSuccess: 'ಬ್ಯಾಕಪ್ ಪರಿಶೀಲಿಸಿ ಸ್ಥಳೀಯವಾಗಿ ಮರುಸ್ಥಾಪಿಸಲಾಗಿದೆ.',
      clearAllTitle: 'ಎಲ್ಲಾ ಬಳಕೆದಾರರ ಡೇಟಾವನ್ನು ತೆರವುಗೊಳಿಸಿ',
      clearAllDesc:
        'ಆಫ್‌ಲೈನ್ PWA ಅನ್ನು ಇರಿಸಿಕೊಂಡು ಈ ಸಾಧನದಿಂದ ಎಲ್ಲಾ ಬಳಕೆದಾರರ ಆರೋಗ್ಯ ದಾಖಲೆಗಳು, ಪ್ರೊಫೈಲ್‌ಗಳು, ಔಷಧಿಗಳು, ಭೇಟಿಗಳು ಮತ್ತು ಎನ್‌ಕ್ರಿಪ್ಷನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿ.',
      clearAllDetails:
        'ಅಳಿಸುತ್ತದೆ: ಗರ್ಭಧಾರಣೆ ಪ್ರೊಫೈಲ್, ಸಾಪ್ತಾಹಿಕ ತಪಾಸಣೆಗಳು, ಲಕ್ಷಣಗಳು, ಔಷಧಿಗಳು, ಡೋಸ್ ಲಾಗ್‌ಗಳು, ಭೇಟಿಗಳು, ಪ್ರಶ್ನೆಗಳು, ಆರೋಗ್ಯ ದಾಖಲೆಗಳು, ಫಾಲ್‌ಬ್ಯಾಕ್ ಡೇಟಾ ಮತ್ತು ಎನ್‌ಕ್ರಿಪ್ಷನ್ ಮೆಟಾಡೇಟಾ.',
      clearAllCta: 'ಎಲ್ಲಾ ಬಳಕೆದಾರರ ಡೇಟಾವನ್ನು ತೆರವುಗೊಳಿಸಿ',
      clearAllConfirmTitle: 'ಎಲ್ಲಾ ಬಳಕೆದಾರರ ಡೇಟಾವನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಬೇಕೇ?',
      clearAllConfirmBody:
        'ಇದು ಈ ಸಾಧನದ IndexedDB ಮತ್ತು localStorage ನಿಂದ ಉಳಿಸಲಾದ ಎಲ್ಲಾ ಆರೋಗ್ಯ ದಾಖಲೆಗಳು ಮತ್ತು ಎನ್‌ಕ್ರಿಪ್ಷನ್ ಮೆಟಾಡೇಟಾವನ್ನು ತೆಗೆದುಹಾಕುತ್ತದೆ. PWA ಅಪ್ಲಿಕೇಶನ್ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತದೆ.',
      clearAllConfirmCta: 'ಹೌದು, ಎಲ್ಲಾ ಬಳಕೆದಾರರ ಡೇಟಾವನ್ನು ಅಳಿಸಿ',
      clearAllSuccess:
        'ಎಲ್ಲಾ ಬಳಕೆದಾರರ ಆರೋಗ್ಯ ದಾಖಲೆಗಳು ಮತ್ತು ಎನ್‌ಕ್ರಿಪ್ಷನ್ ಮೆಟಾಡೇಟಾವನ್ನು ಅಳಿಸಲಾಗಿದೆ.',
      clearAllFailed:
        'ಸ್ಥಳೀಯ ಡೇಟಾವನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ತೆರವುಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      errors: {
        passphraseMinLength: 'ಪಾಸ್‌ಫ್ರೇಸ್ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಿರಬೇಕು.',
        passphraseMismatch: 'ಪಾಸ್‌ಫ್ರೇಸ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.',
        wrongPassphrase: 'ತಪ್ಪಾದ ಪಾಸ್‌ಫ್ರೇಸ್. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
        cryptoUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ Web Crypto API ಲಭ್ಯವಿಲ್ಲ.',
        migrationFailed:
          'ಎನ್‌ಕ್ರಿಪ್ಷನ್ ಮೈಗ್ರೇಷನ್ ಪೂರ್ಣಗೊಳ್ಳಲಿಲ್ಲ. ನಿಮ್ಮ ಮೂಲ ದಾಖಲೆಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.',
        backupPassphraseRequired:
          'ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳ ಬ್ಯಾಕಪ್ ಪಾಸ್‌ಫ್ರೇಸ್ ನಮೂದಿಸಿ.',
        invalidBackupFile:
          'ಬ್ಯಾಕಪ್ ಫೈಲ್ ಅಮಾನ್ಯವಾಗಿದೆ, ಹಾನಿಗೊಳಗಾಗಿದೆ ಅಥವಾ ಹೊಂದಿಕೆಯಾಗುವುದಿಲ್ಲ.',
        wrongBackupPassphrase:
          'ಬ್ಯಾಕಪ್ ಡಿಕ್ರಿಪ್ಟ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಪಾಸ್‌ಫ್ರೇಸ್ ಮತ್ತು ಫೈಲ್ ಪರಿಶೀಲಿಸಿ.',
        confirmReplaceRequired:
          'ದಾಖಲೆಗಳನ್ನು ಬದಲಾಯಿಸುವ ಮೊದಲು ದೃಢೀಕರಣ ಪೆಟ್ಟಿಗೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        selectFileFirst: 'ದಯವಿಟ್ಟು ಮೊದಲು ಬ್ಯಾಕಪ್ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ.',
      },
    },
  },
};

